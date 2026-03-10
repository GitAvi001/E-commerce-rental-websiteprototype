package main

import (
	"log"
	"os"

	"github.com/cog-rental/backend/internal/controller"
	"github.com/cog-rental/backend/internal/middleware"
	"github.com/cog-rental/backend/internal/repository"
	"github.com/cog-rental/backend/internal/service"
	"github.com/gin-gonic/gin"
)

// Application demonstrates Layered Architecture and Dependency Injection
// Layers: Presentation (Controllers) -> Business Logic (Services) -> Data Access (Repositories)

func main() {
	// Load configuration
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	jwtSecret := os.Getenv("JWT_SECRET")
	if jwtSecret == "" {
		jwtSecret = "your-secret-key-change-in-production"
	}

	// Initialize repositories (Data Access Layer)
	userRepo := repository.NewInMemoryUserRepository()
	itemRepo := repository.NewInMemoryItemRepository()
	orderRepo := repository.NewInMemoryOrderRepository()

	// Initialize services (Business Logic Layer) with Dependency Injection
	emailService := service.NewEmailService()
	authService := service.NewAuthService(userRepo, jwtSecret)
	itemService := service.NewItemService(itemRepo)
	orderService := service.NewOrderService(orderRepo, itemRepo, userRepo, emailService)

	// Initialize controllers (Presentation Layer) with Dependency Injection
	authController := controller.NewAuthController(authService)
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
		// Public routes (no authentication required)
		auth := v1.Group("/auth")
		{
			auth.POST("/login", authController.Login)
			auth.POST("/logout", authController.Logout)
		}

		// Protected routes (authentication required)
		protected := v1.Group("")
		protected.Use(middleware.AuthMiddleware(authService))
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
				orders.PUT("/:id/cancel", orderController.CustomerCancelOrder) // PUT /api/v1/orders/:id/cancel
			}

			// Partner routes
			partner := protected.Group("/partner")
			{
				// Partner order management
				partnerOrders := partner.Group("/orders")
				{
					partnerOrders.GET("", orderController.GetPartnerOrders)              // GET /api/v1/partner/orders?status=pending
					partnerOrders.GET("/:id", orderController.GetPartnerOrderByID)       // GET /api/v1/partner/orders/:id
					partnerOrders.PUT("/:id/accept", orderController.AcceptOrder)        // PUT /api/v1/partner/orders/:id/accept
					partnerOrders.PUT("/:id/cancel", orderController.CancelOrder)        // PUT /api/v1/partner/orders/:id/cancel
					partnerOrders.POST("/process-return", orderController.ProcessReturn) // POST /api/v1/partner/orders/process-return
				}

				// Partner item management
				partnerItems := partner.Group("/items")
				{
					partnerItems.GET("", itemController.GetPartnerItems)       // GET /api/v1/partner/items
					partnerItems.POST("", itemController.CreatePartnerItem)    // POST /api/v1/partner/items
					partnerItems.PUT("/:id", itemController.UpdatePartnerItem) // PUT /api/v1/partner/items/:id
				}
			}

			// Admin routes
			admin := protected.Group("/admin")
			{
				admin.GET("/orders", adminController.GetAllOrders)               // GET /api/v1/admin/orders
				admin.GET("/items", adminController.GetAllItems)                 // GET /api/v1/admin/items
				admin.POST("/items", adminController.CreateItem)                 // POST /api/v1/admin/items
				admin.PUT("/items/:id", adminController.UpdateItem)              // PUT /api/v1/admin/items/:id
				admin.DELETE("/items/:id", adminController.DeleteItem)           // DELETE /api/v1/admin/items/:id
				admin.PUT("/orders/:id/notes", adminController.UpdateOrderNotes) // PUT /api/v1/admin/orders/:id/notes
			}
		}
	}

	// Health check endpoint
	router.GET("/health", func(ctx *gin.Context) {
		ctx.JSON(200, gin.H{
			"status":  "ok",
			"service": "COG Rental Backend",
		})
	})

	log.Printf("Server starting on port %s...", port)
	log.Printf("Frontend should be running on http://localhost:3000")
	log.Printf("API available at http://localhost:%s/api/v1", port)

	if err := router.Run(":" + port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
