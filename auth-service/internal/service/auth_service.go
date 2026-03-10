package service

import (
	"errors"
	"log"
	"time"

	"github.com/cog-rental/auth-service/internal/models"
	"github.com/cog-rental/auth-service/internal/repository"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

// AuthService handles authentication business logic
// This service is the core of the authentication microservice
type AuthService struct {
	userRepo  repository.UserRepository
	jwtSecret string
}

// NewAuthService creates a new authentication service
func NewAuthService(userRepo repository.UserRepository, jwtSecret string) *AuthService {
	return &AuthService{
		userRepo:  userRepo,
		jwtSecret: jwtSecret,
	}
}

// Login authenticates a user and returns a JWT token
func (s *AuthService) Login(email, password string) (*models.LoginResponse, error) {
	log.Printf("🔐 Login attempt for email: %s", email)

	// Find user by email
	user, err := s.userRepo.FindByEmail(email)
	if err != nil {
		log.Printf("❌ User not found: %s", email)
		return nil, errors.New("invalid credentials")
	}

	log.Printf("✅ User found: %s (role: %s)", user.Email, user.Role)
	log.Printf("🔑 Comparing password (received: %d chars)", len(password))

	// Verify password
	err = bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(password))
	if err != nil {
		log.Printf("❌ Password mismatch for user: %s, error: %v", email, err)
		return nil, errors.New("invalid credentials")
	}

	log.Printf("✅ Password verified for user: %s", email)

	// Generate JWT token
	token, err := s.generateToken(user)
	if err != nil {
		log.Printf("❌ Token generation failed: %v", err)
		return nil, errors.New("failed to generate token")
	}

	log.Printf("✅ Token generated successfully for user: %s", email)

	// Return response without password
	userResponse := *user
	userResponse.Password = ""

	return &models.LoginResponse{
		Token: token,
		User:  userResponse,
	}, nil
}

// ValidateToken validates a JWT token and returns the user information
func (s *AuthService) ValidateToken(tokenString string) (*models.User, error) {
	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
		// Verify signing method
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, errors.New("invalid token signing method")
		}
		return []byte(s.jwtSecret), nil
	})

	if err != nil || !token.Valid {
		return nil, errors.New("invalid token")
	}

	claims, ok := token.Claims.(jwt.MapClaims)
	if !ok {
		return nil, errors.New("invalid token claims")
	}

	userID, ok := claims["user_id"].(string)
	if !ok {
		return nil, errors.New("invalid user ID in token")
	}

	// Fetch user from repository
	user, err := s.userRepo.FindByID(userID)
	if err != nil {
		return nil, errors.New("user not found")
	}

	return user, nil
}

// RefreshToken generates a new token for a valid existing token
func (s *AuthService) RefreshToken(tokenString string) (*models.RefreshTokenResponse, error) {
	// Validate existing token
	user, err := s.ValidateToken(tokenString)
	if err != nil {
		return nil, err
	}

	// Generate new token
	newToken, err := s.generateToken(user)
	if err != nil {
		return nil, errors.New("failed to generate new token")
	}

	// Return response without password
	userResponse := *user
	userResponse.Password = ""

	return &models.RefreshTokenResponse{
		Token: newToken,
		User:  userResponse,
	}, nil
}

// generateToken creates a JWT token for the given user
func (s *AuthService) generateToken(user *models.User) (string, error) {
	claims := jwt.MapClaims{
		"user_id": user.ID,
		"email":   user.Email,
		"role":    user.Role,
		"exp":     time.Now().Add(time.Hour * 24 * 7).Unix(), // 7 days expiry
		"iat":     time.Now().Unix(),
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString([]byte(s.jwtSecret))
}

// GetUserByID retrieves user information by ID
func (s *AuthService) GetUserByID(userID string) (*models.User, error) {
	user, err := s.userRepo.FindByID(userID)
	if err != nil {
		return nil, err
	}

	// Remove password before returning
	user.Password = ""
	return user, nil
}
