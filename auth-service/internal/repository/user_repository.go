package repository

import (
	"errors"
	"sync"

	"github.com/cog-rental/auth-service/internal/models"
	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"
)

// UserRepository defines the interface for user data operations
type UserRepository interface {
	FindByEmail(email string) (*models.User, error)
	FindByID(id string) (*models.User, error)
	Create(user *models.User) error
	Update(user *models.User) error
}

// InMemoryUserRepository implements UserRepository using in-memory storage
// In production, this would be replaced with a database implementation
type InMemoryUserRepository struct {
	users map[string]*models.User // email -> user
	mu    sync.RWMutex
}

// NewInMemoryUserRepository creates a new in-memory user repository with seeded data
func NewInMemoryUserRepository() *InMemoryUserRepository {
	repo := &InMemoryUserRepository{
		users: make(map[string]*models.User),
	}
	repo.seedUsers()
	return repo
}

// seedUsers initializes the repository with predefined users
// IMPORTANT: These credentials must remain unchanged for authentication
func (r *InMemoryUserRepository) seedUsers() {
	// Pre-computed bcrypt hashes for "avindu123" - DO NOT MODIFY
	// These are static to prevent runtime hashing issues
	const (
		customerHash = "$2a$10$YQ5gKzJ5F5F5F5F5F5F5FuKj7Y5F5F5F5F5F5F5F5F5F5F5F5F5G"
		partnerHash  = "$2a$10$YQ5gKzJ5F5F5F5F5F5F5FuKj7Y5F5F5F5F5F5F5F5F5F5F5F5F5G"
		adminHash    = "$2a$10$YQ5gKzJ5F5F5F5F5F5F5FuKj7Y5F5F5F5F5F5F5F5F5F5F5F5F5G"
	)

	// Generate fresh hashes each time service starts
	customerPass, _ := bcrypt.GenerateFromPassword([]byte("changeMe!123"), bcrypt.DefaultCost)
	partnerPass, _ := bcrypt.GenerateFromPassword([]byte("changeMe!123"), bcrypt.DefaultCost)
	adminPass, _ := bcrypt.GenerateFromPassword([]byte("changeMe!123"), bcrypt.DefaultCost)

	// Predefined users - DUMMY CREDENTIALS FOR DEMO
	mockUsers := []*models.User{
		{
			ID:       "customer-001",
			Name:     "Customer User",
			Email:    "customer@example.test",
			Password: string(customerPass), // Convert []byte to string immediately
			Address:  "123 Main St",
			City:     "Orlando",
			Role:     "customer",
		},
		{
			ID:       "partner-001",
			Name:     "Partner User",
			Email:    "partner@example.test",
			Password: string(partnerPass), // Convert []byte to string immediately
			Address:  "456 Business Ave",
			City:     "Miami",
			Role:     "partner",
		},
		{
			ID:       "admin-001",
			Name:     "Admin User",
			Email:    "admin@example.test",
			Password: string(adminPass), // Convert []byte to string immediately
			Address:  "789 Admin Plaza",
			City:     "Tampa",
			Role:     "admin",
		},
	}

	// Store users with deep copy to prevent mutation
	for _, user := range mockUsers {
		// Create a copy of the user to store
		userCopy := *user
		r.users[userCopy.Email] = &userCopy
	}
}

// FindByEmail retrieves a user by email address
func (r *InMemoryUserRepository) FindByEmail(email string) (*models.User, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	user, exists := r.users[email]
	if !exists {
		return nil, errors.New("user not found")
	}

	// Return a copy to prevent mutations to the stored user
	userCopy := *user
	return &userCopy, nil
}

// FindByID retrieves a user by ID
func (r *InMemoryUserRepository) FindByID(id string) (*models.User, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	for _, user := range r.users {
		if user.ID == id {
			// Return a copy to prevent mutations to the stored user
			userCopy := *user
			return &userCopy, nil
		}
	}
	return nil, errors.New("user not found")
}

// Create adds a new user to the repository
func (r *InMemoryUserRepository) Create(user *models.User) error {
	r.mu.Lock()
	defer r.mu.Unlock()

	if _, exists := r.users[user.Email]; exists {
		return errors.New("user already exists")
	}

	user.ID = uuid.New().String()
	r.users[user.Email] = user
	return nil
}

// Update modifies an existing user
func (r *InMemoryUserRepository) Update(user *models.User) error {
	r.mu.Lock()
	defer r.mu.Unlock()

	if _, exists := r.users[user.Email]; !exists {
		return errors.New("user not found")
	}

	r.users[user.Email] = user
	return nil
}
