package main

import (
	"log"
	"os"

	"github.com/cog-rental/auth-service/internal/handler"
	"github.com/cog-rental/auth-service/internal/repository"
	"github.com/cog-rental/auth-service/internal/service"
	"github.com/gin-gonic/gin"
)

// Authentication Microservice
// This service handles all authentication-related operations
// following the Microservices Architecture Pattern

func main() {
	// Load configuration from environment
	port := os.Getenv("AUTH_PORT")
	if port == "" {
		port = "8081" // Default port for auth service
	}

	jwtSecret := os.Getenv("JWT_SECRET")
	if jwtSecret == "" {
		jwtSecret = "your-secret-key-change-in-production"
		log.Println("WARNING: Using default JWT secret. Set JWT_SECRET environment variable in production.")
	}

	// Initialize layers following Clean Architecture
	// Data Access Layer
	userRepo := repository.NewInMemoryUserRepository()

	// Business Logic Layer
	authService := service.NewAuthService(userRepo, jwtSecret)

	// Presentation Layer
	authHandler := handler.NewAuthHandler(authService)

	// Setup HTTP server with Gin
	router := gin.Default()

	// Apply CORS middleware
	router.Use(corsMiddleware())

	// API routes
	api := router.Group("/api/auth")
	{
		api.POST("/login", authHandler.Login)
		api.POST("/logout", authHandler.Logout)
		api.POST("/validate", authHandler.ValidateToken)
		api.POST("/refresh", authHandler.RefreshToken)
	}

	// Health check endpoint
	router.GET("/health", authHandler.HealthCheck)

	// Start server
	log.Printf("🔐 Authentication Service starting on port %s", port)
	log.Printf("📍 API endpoints available at http://localhost:%s/api/auth", port)
	log.Printf("💓 Health check: http://localhost:%s/health", port)
	log.Println("📝 Predefined users:")
	log.Println("   - Customer: customer@example.test / changeMe!123")
	log.Println("   - Partner: partner@example.test / changeMe!123")
	log.Println("   - Admin: admin@example.test / changeMe!123")

	if err := router.Run(":" + port); err != nil {
		log.Fatalf("Failed to start authentication service: %v", err)
	}
}

// corsMiddleware handles CORS headers
func corsMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE, PATCH")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	}
}
