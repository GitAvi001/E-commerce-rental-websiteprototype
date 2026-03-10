package controller

import (
	"net/http"

	"github.com/cog-rental/backend/internal/models"
	"github.com/cog-rental/backend/internal/service"
	"github.com/gin-gonic/gin"
)

// MVC Pattern - Controller Layer
// Handles HTTP requests and responses, delegates to service layer

// AuthController handles authentication endpoints
type AuthController struct {
	authService *service.AuthService
}

// NewAuthController creates a new auth controller (Dependency Injection)
func NewAuthController(authService *service.AuthService) *AuthController {
	return &AuthController{
		authService: authService,
	}
}

// Login handles POST /api/v1/auth/login
func (c *AuthController) Login(ctx *gin.Context) {
	var req models.LoginRequest

	if err := ctx.ShouldBindJSON(&req); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{
			"error":   "Invalid request format",
			"message": err.Error(),
		})
		return
	}

	response, err := c.authService.Login(req.Email, req.Password)
	if err != nil {
		ctx.JSON(http.StatusUnauthorized, gin.H{
			"error":   "Authentication failed",
			"message": err.Error(),
		})
		return
	}

	ctx.JSON(http.StatusOK, response)
}

// Logout handles POST /api/v1/auth/logout
func (c *AuthController) Logout(ctx *gin.Context) {
	// In a real system, you would invalidate the token
	// For this prototype, client-side token removal is sufficient
	ctx.JSON(http.StatusOK, gin.H{
		"message": "Logged out successfully",
	})
}
