package main

import (
	"bytes"
	"encoding/json"
	"io"
	"log"
	"net/http"
	"os"

	authclient "github.com/cog-rental/auth-service/pkg/client"
	"github.com/cog-rental/backend/internal/controller"
	"github.com/cog-rental/backend/internal/middleware"
	"github.com/cog-rental/backend/internal/repository"
	"github.com/cog-rental/backend/internal/service"
	"github.com/gin-gonic/gin"
)

// Application demonstrates Microservices Architecture with Authentication Service
// The authentication logic is now delegated to a separate microservice

func main() {
	// Load configuration
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	authServiceURL := os.Getenv("AUTH_SERVICE_URL")
	if authServiceURL == "" {
		authServiceURL = "http://localhost:8081" // Default auth service URL
	}

	// Initialize Authentication Service Client
	authClient := authclient.NewAuthClient(authServiceURL)

	// Verify auth service is available
	if err := authClient.HealthCheck(); err != nil {
		log.Printf("WARNING: Authentication service not available: %v", err)
		log.Println("Make sure the auth service is running on", authServiceURL)
	} else {
		log.Println("✅ Connected to Authentication Service at", authServiceURL)
	}

	// Initialize repositories (Data Access Layer)
	itemRepo := repository.NewInMemoryItemRepository()
	orderRepo := repository.NewInMemoryOrderRepository()
	userRepo := repository.NewInMemoryUserRepository() // Still needed for user data lookups

	// Initialize services (Business Logic Layer)
	emailService := service.NewEmailService()
	itemService := service.NewItemService(itemRepo)
	orderService := service.NewOrderService(orderRepo, itemRepo, userRepo, emailService)

	// Initialize controllers (Presentation Layer)
	itemController := controller.NewItemController(itemService)
	orderController := controller.NewOrderController(orderService)
	adminController := controller.NewAdminController(*orderService, *itemService, userRepo)

	// Setup Gin router
	router := gin.Default()

	// Apply global middleware
	router.Use(middleware.CORSMiddleware())

	// API v1 routes
	v1 := router.Group("/api/v1")
	{
		// Auth proxy routes - forward to authentication service
		auth := v1.Group("/auth")
		{
			auth.POST("/login", func(c *gin.Context) {
				var loginReq map[string]interface{}
				if err := c.ShouldBindJSON(&loginReq); err != nil {
					log.Printf("❌ Login proxy: Invalid request: %v", err)
					c.JSON(400, gin.H{"error": "Invalid request"})
					return
				}

				log.Printf("🔐 Login proxy: Forwarding login request for %v", loginReq["email"])

				// Forward to auth service
				jsonData, _ := json.Marshal(loginReq)
				req, err := http.NewRequest("POST", authServiceURL+"/api/auth/login", bytes.NewBuffer(jsonData))
				if err != nil {
					log.Printf("❌ Login proxy: Failed to create request: %v", err)
					c.JSON(500, gin.H{"error": "Failed to forward request"})
					return
				}
				req.Header.Set("Content-Type", "application/json")

				client := &http.Client{}
				resp, err := client.Do(req)
				if err != nil {
					log.Printf("❌ Login proxy: Auth service unavailable: %v", err)
					c.JSON(500, gin.H{"error": "Auth service unavailable"})
					return
				}
				defer resp.Body.Close()

				body, _ := io.ReadAll(resp.Body)
				var response map[string]interface{}
				json.Unmarshal(body, &response)

				log.Printf("✅ Login proxy: Got response with status %d", resp.StatusCode)

				c.JSON(resp.StatusCode, response)
			})

			auth.POST("/logout", func(c *gin.Context) {
				c.JSON(200, gin.H{"message": "Logged out successfully"})
			})
		}

		// Protected routes (authentication via microservice)
		protected := v1.Group("")
		protected.Use(middleware.AuthMiddlewareWithClient(authClient))
		{
			// Item routes
			items := protected.Group("/items")
			{
				items.GET("", itemController.GetAllItems)
				items.GET("/:id", itemController.GetItemByID)
				items.GET("/category/:category", itemController.GetItemsByCategory)
				items.GET("/search", itemController.SearchItems)
			}

			// Order routes
			orders := protected.Group("/orders")
			{
				orders.POST("", orderController.CreateOrder)
				orders.GET("/me", orderController.GetMyOrders)
				orders.GET("/:id", orderController.GetOrderByID)
				orders.PUT("/:id/cancel", orderController.CustomerCancelOrder)
			}

			// Partner routes
			partner := protected.Group("/partner")
			{
				partnerOrders := partner.Group("/orders")
				{
					partnerOrders.GET("", orderController.GetPartnerOrders)
					partnerOrders.GET("/:id", orderController.GetPartnerOrderByID)
					partnerOrders.PUT("/:id/accept", orderController.AcceptOrder)
					partnerOrders.PUT("/:id/cancel", orderController.CancelOrder)
				}

				partnerItems := partner.Group("/items")
				{
					partnerItems.GET("", itemController.GetPartnerItems)
					partnerItems.POST("", itemController.CreatePartnerItem)
					partnerItems.PUT("/:id", itemController.UpdatePartnerItem)
				}
			}

			// Admin routes
			admin := protected.Group("/admin")
			{
				admin.GET("/orders", adminController.GetAllOrders)
				admin.GET("/items", adminController.GetAllItems)
				admin.POST("/items", adminController.CreateItem)
				admin.PUT("/items/:id", adminController.UpdateItem)
				admin.DELETE("/items/:id", adminController.DeleteItem)
				admin.PUT("/orders/:id/notes", adminController.UpdateOrderNotes)
			}
		}
	}

	// Health check endpoint
	router.GET("/health", func(ctx *gin.Context) {
		ctx.JSON(200, gin.H{
			"status":         "ok",
			"service":        "COG Rental Backend (Microservices)",
			"authServiceURL": authServiceURL,
		})
	})

	log.Printf("Server starting on port %s (Microservices Mode)...", port)
	log.Printf("Frontend should be running on http://localhost:3000")
	log.Printf("API available at http://localhost:%s/api/v1", port)
	log.Printf("Authentication service at %s", authServiceURL)
	log.Println("")
	log.Println("🔐 Authentication endpoints:")
	log.Printf("   - Login: %s/api/auth/login", authServiceURL)
	log.Printf("   - Validate: %s/api/auth/validate", authServiceURL)
	log.Printf("   - Refresh: %s/api/auth/refresh", authServiceURL)

	if err := router.Run(":" + port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
