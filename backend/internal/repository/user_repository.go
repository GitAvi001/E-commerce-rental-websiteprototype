package repository

import (
	"errors"
	"sync"

	"github.com/cog-rental/backend/internal/models"
	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"
)

// Repository Pattern - Abstracts data access logic
// This allows us to switch between different data sources (mock, database, API)
// without changing business logic

// UserRepository defines the interface for user data operations
type UserRepository interface {
	FindByEmail(email string) (*models.User, error)
	FindByID(id string) (*models.User, error)
	Create(user *models.User) error
	Update(user *models.User) error
}

// InMemoryUserRepository implements UserRepository using in-memory storage
type InMemoryUserRepository struct {
	users map[string]*models.User // email -> user
	mu    sync.RWMutex
}

// NewInMemoryUserRepository creates a new in-memory user repository with mock data
func NewInMemoryUserRepository() *InMemoryUserRepository {
	repo := &InMemoryUserRepository{
		users: make(map[string]*models.User),
	}
	repo.seedMockData()
	return repo
}

func (r *InMemoryUserRepository) seedMockData() {
	// Hash password for demo users
	customerPass, _ := bcrypt.GenerateFromPassword([]byte("changeMe!123"), bcrypt.DefaultCost)
	partnerPass, _ := bcrypt.GenerateFromPassword([]byte("changeMe!123"), bcrypt.DefaultCost)
	adminPass, _ := bcrypt.GenerateFromPassword([]byte("changeMe!123"), bcrypt.DefaultCost)

	mockUsers := []*models.User{
		{
			ID:       "customer-001", // Fixed ID for testing
			Name:     "Customer User",
			Email:    "customer@example.test",
			Password: string(customerPass),
			Address:  "123 Main St",
			City:     "Orlando",
			Role:     "customer",
		},
		{
			ID:       "partner-001", // Fixed ID to match items
			Name:     "Partner User",
			Email:    "partner@example.test",
			Password: string(partnerPass),
			Address:  "456 Business Ave",
			City:     "Miami",
			Role:     "partner",
		},
		{
			ID:       "admin-001", // Fixed ID for admin
			Name:     "Admin User",
			Email:    "admin@example.test",
			Password: string(adminPass),
			Address:  "789 Admin Plaza",
			City:     "Tampa",
			Role:     "admin",
		},
	}

	for _, user := range mockUsers {
		r.users[user.Email] = user
	}
}

func (r *InMemoryUserRepository) FindByEmail(email string) (*models.User, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	user, exists := r.users[email]
	if !exists {
		return nil, errors.New("user not found")
	}
	return user, nil
}

func (r *InMemoryUserRepository) FindByID(id string) (*models.User, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	for _, user := range r.users {
		if user.ID == id {
			return user, nil
		}
	}
	return nil, errors.New("user not found")
}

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

func (r *InMemoryUserRepository) Update(user *models.User) error {
	r.mu.Lock()
	defer r.mu.Unlock()

	if _, exists := r.users[user.Email]; !exists {
		return errors.New("user not found")
	}

	r.users[user.Email] = user
	return nil
}
