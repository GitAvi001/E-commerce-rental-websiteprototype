package middleware

import (
	"log"
	"net/http"
	"strings"

	authclient "github.com/cog-rental/auth-service/pkg/client"
	"github.com/gin-gonic/gin"
)

// AuthMiddlewareWithClient validates JWT token using the Authentication microservice
// This replaces the old middleware that validated tokens locally
func AuthMiddlewareWithClient(authClient *authclient.AuthClient) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		authHeader := ctx.GetHeader("Authorization")
		if authHeader == "" {
			log.Println("❌ Auth middleware: No authorization header")
			ctx.JSON(http.StatusUnauthorized, gin.H{
				"error": "Authorization header required",
			})
			ctx.Abort()
			return
		}

		// Extract token from "Bearer <token>"
		parts := strings.Split(authHeader, " ")
		if len(parts) != 2 || parts[0] != "Bearer" {
			log.Printf("❌ Auth middleware: Invalid authorization format: %s", authHeader)
			ctx.JSON(http.StatusUnauthorized, gin.H{
				"error": "Invalid authorization format",
			})
			ctx.Abort()
			return
		}

		token := parts[1]
		log.Printf("🔐 Validating token: %s...", token[:min(20, len(token))])

		// Validate token using auth service
		user, err := authClient.ValidateToken(token)
		if err != nil {
			log.Printf("❌ Token validation failed: %v", err)
			ctx.JSON(http.StatusUnauthorized, gin.H{
				"error":   "Invalid or expired token",
				"message": err.Error(),
			})
			ctx.Abort()
			return
		}

		log.Printf("✅ Token valid for user: %s (%s)", user.Email, user.Role)

		// Set user info in context for controllers to use
		ctx.Set("user_id", user.ID)
		ctx.Set("user_email", user.Email)
		ctx.Set("user_role", user.Role)
		ctx.Next()
	}
}

func min(a, b int) int {
	if a < b {
		return a
	}
	return b
}
