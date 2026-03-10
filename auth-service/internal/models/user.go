package models

// User represents an authenticated user in the system
type User struct {
	ID       string `json:"id"`
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"-"` // Never expose password in JSON
	Address  string `json:"address,omitempty"`
	City     string `json:"city,omitempty"`
	Role     string `json:"role"` // "customer", "partner", or "admin"
}

// LoginRequest represents login credentials
type LoginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

// LoginResponse represents authentication response
type LoginResponse struct {
	Token string `json:"token"`
	User  User   `json:"user"`
}

// ValidateTokenRequest represents token validation request
type ValidateTokenRequest struct {
	Token string `json:"token" binding:"required"`
}

// ValidateTokenResponse represents token validation response
type ValidateTokenResponse struct {
	Valid bool   `json:"valid"`
	User  *User  `json:"user,omitempty"`
	Error string `json:"error,omitempty"`
}

// RefreshTokenRequest represents token refresh request
type RefreshTokenRequest struct {
	Token string `json:"token" binding:"required"`
}

// RefreshTokenResponse represents token refresh response
type RefreshTokenResponse struct {
	Token string `json:"token"`
	User  User   `json:"user"`
}
