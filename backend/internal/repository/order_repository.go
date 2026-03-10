package repository

import (
	"errors"
	"fmt"
	"sync"
	"time"

	"github.com/cog-rental/backend/internal/models"
)

// OrderRepository defines the interface for order data operations
type OrderRepository interface {
	FindAll() ([]*models.Order, error)
	FindByID(id string) (*models.Order, error)
	FindByCustomerID(customerID string) ([]*models.Order, error)
	FindByPartnerID(partnerID string) ([]*models.Order, error)
	FindByPartnerIDAndStatus(partnerID string, status string) ([]*models.Order, error)
	Create(order *models.Order) error
	Update(order *models.Order) error
}

// InMemoryOrderRepository implements OrderRepository using in-memory storage
type InMemoryOrderRepository struct {
	orders map[string]*models.Order
	mu     sync.RWMutex
}

// NewInMemoryOrderRepository creates a new in-memory order repository
func NewInMemoryOrderRepository() *InMemoryOrderRepository {
	repo := &InMemoryOrderRepository{
		orders: make(map[string]*models.Order),
	}
	repo.seedMockData()
	return repo
}

func (r *InMemoryOrderRepository) seedMockData() {
	// Mock orders with different statuses (pending, confirmed, cancelled)
	// Orders from various users: customers, partners, and admins
	mockOrders := []*models.Order{
		// PENDING ORDERS
		{
			ID:       "ORD-10011",
			ItemID:   "1001", // 4-Wheel Mobility Scooter
			Quantity: 1,
			DateRange: models.DateRange{
				StartDate: "2026-02-15",
				EndDate:   "2026-02-18",
			},
			CustomerID:     "customer-001",
			PartnerID:      "partner-001",
			Status:         "pending",
			TotalPrice:     75.00, // 25 * 3 days
			PickupAddress:  "123 Main St, Orlando, FL",
			DropoffAddress: "123 Main St, Orlando, FL",
			CreatedAt:      time.Now().Format(time.RFC3339),
		},
		{
			ID:       "ORD-10012",
			ItemID:   "1002", // Lightweight Transport Wheelchair
			Quantity: 2,
			DateRange: models.DateRange{
				StartDate: "2026-02-16",
				EndDate:   "2026-02-20",
			},
			CustomerID:     "customer-001",
			PartnerID:      "partner-001",
			Status:         "pending",
			TotalPrice:     144.00, // 18 * 4 days * 2 quantity
			PickupAddress:  "123 Main St, Orlando, FL",
			DropoffAddress: "456 Park Ave, Orlando, FL",
			CreatedAt:      time.Now().Add(-2 * time.Hour).Format(time.RFC3339),
		},
		{
			ID:       "ORD-10013",
			ItemID:   "1003", // Premium Baby Stroller
			Quantity: 1,
			DateRange: models.DateRange{
				StartDate: "2026-02-17",
				EndDate:   "2026-02-22",
			},
			CustomerID:     "customer-001",
			PartnerID:      "partner-001",
			Status:         "pending",
			TotalPrice:     75.00, // 15 * 5 days
			PickupAddress:  "789 Beach Rd, Orlando, FL",
			DropoffAddress: "789 Beach Rd, Orlando, FL",
			CreatedAt:      time.Now().Add(-1 * time.Hour).Format(time.RFC3339),
		},
		// CONFIRMED ORDERS
		{
			ID:       "ORD-10014",
			ItemID:   "1001", // 4-Wheel Mobility Scooter
			Quantity: 1,
			DateRange: models.DateRange{
				StartDate: "2026-02-18",
				EndDate:   "2026-02-19",
			},
			CustomerID:     "customer-001",
			PartnerID:      "partner-001",
			Status:         "confirmed",
			TotalPrice:     225.10,
			PickupAddress:  "123 Main St, Orlando, FL",
			DropoffAddress: "123 Main St, Orlando, FL",
			CreatedAt:      time.Now().Add(-5 * time.Hour).Format(time.RFC3339),
			AdminNotes:     "Customer confirmed warehouse pickup",
		},
		{
			ID:       "ORD-10015",
			ItemID:   "1004", // Family Camping Tent
			Quantity: 1,
			DateRange: models.DateRange{
				StartDate: "2026-02-18",
				EndDate:   "2026-02-19",
			},
			CustomerID:          "customer-001",
			PartnerID:           "partner-001",
			Status:              "confirmed",
			TotalPrice:          197.75,
			PickupAddress:       "789 Ocean Dr, Miami, FL, USA",
			DropoffAddress:      "789 Ocean Dr, Miami, FL, USA",
			CreatedAt:           time.Now().Add(-1 * 24 * time.Hour).Format(time.RFC3339),
			DamageWaiverApplied: false,
			AdminNotes:          "Partner confirmed - Item ready for pickup",
		},
		{
			ID:       "ORD-10016",
			ItemID:   "1005", // Admin User
			Quantity: 1,
			DateRange: models.DateRange{
				StartDate: "2026-02-17",
				EndDate:   "2026-02-22",
			},
			CustomerID:          "admin-001", // Admin placing order
			PartnerID:           "partner-001",
			Status:              "confirmed",
			TotalPrice:          597.75,
			PickupAddress:       "789 Beach Rd, Orlando, FL",
			DropoffAddress:      "789 Beach Rd, Orlando, FL",
			CreatedAt:           time.Now().Add(-3 * 24 * time.Hour).Format(time.RFC3339),
			DamageWaiverApplied: true,
			AdminNotes:          "Admin order - Verified and confirmed",
		},
		// CANCELLED ORDERS
		{
			ID:       "ORD-10017",
			ItemID:   "1001", // 4-Wheel Mobility Scooter
			Quantity: 1,
			DateRange: models.DateRange{
				StartDate: "2026-02-15",
				EndDate:   "2026-02-18",
			},
			CustomerID:     "customer-001",
			PartnerID:      "partner-001",
			Status:         "cancelled",
			TotalPrice:     75.00,
			PickupAddress:  "123 Main St, Orlando, FL",
			DropoffAddress: "456 Park Ave, Orlando, FL",
			CreatedAt:      time.Now().Add(-4 * 24 * time.Hour).Format(time.RFC3339),
			AdminNotes:     "Cancelled by customer - Change of plans",
		},
		{
			ID:       "ORD-10018",
			ItemID:   "1002", // Lightweight Transport Wheelchair
			Quantity: 1,
			DateRange: models.DateRange{
				StartDate: "2026-02-16",
				EndDate:   "2026-02-20",
			},
			CustomerID:     "customer-001",
			PartnerID:      "partner-001",
			Status:         "cancelled",
			TotalPrice:     72.00,
			PickupAddress:  "789 Beach Rd, Orlando, FL",
			DropoffAddress: "789 Beach Rd, Orlando, FL",
			CreatedAt:      time.Now().Add(-2 * 24 * time.Hour).Format(time.RFC3339),
			AdminNotes:     "Cancelled by partner - Item unavailable at warehouse",
		},
		{
			ID:       "ORD-10019",
			ItemID:   "1003", // Premium Baby Stroller
			Quantity: 2,
			DateRange: models.DateRange{
				StartDate: "2026-02-22",
				EndDate:   "2026-02-25",
			},
			CustomerID:     "partner-001", // Partner placing order as customer
			PartnerID:      "partner-001",
			Status:         "cancelled",
			TotalPrice:     90.00,
			PickupAddress:  "123 Main St, Orlando, FL",
			DropoffAddress: "123 Main St, Orlando, FL",
			CreatedAt:      time.Now().Add(-6 * 24 * time.Hour).Format(time.RFC3339),
			AdminNotes:     "Partner self-order cancelled - Inventory reallocation",
		},
		// COMPLETED ORDERS (Ready for return processing)
		{
			ID:       "ORD-10020",
			ItemID:   "1004", // Family Camping Tent
			Quantity: 3,
			DateRange: models.DateRange{
				StartDate: "2026-02-10",
				EndDate:   "2026-02-15",
			},
			CustomerID:     "customer-001",
			PartnerID:      "partner-001",
			Status:         "completed",
			TotalPrice:     450.00,
			PickupAddress:  "123 Main St, Orlando, FL",
			DropoffAddress: "123 Main St, Orlando, FL",
			CreatedAt:      time.Now().Add(-9 * 24 * time.Hour).Format(time.RFC3339),
			AdminNotes:     "Rental period completed - Ready for return inspection",
		},
		{
			ID:       "ORD-10021",
			ItemID:   "1001", // 4-Wheel Mobility Scooter
			Quantity: 2,
			DateRange: models.DateRange{
				StartDate: "2026-02-08",
				EndDate:   "2026-02-14",
			},
			CustomerID:     "customer-001",
			PartnerID:      "partner-001",
			Status:         "completed",
			TotalPrice:     300.00,
			PickupAddress:  "456 Park Ave, Orlando, FL",
			DropoffAddress: "456 Park Ave, Orlando, FL",
			CreatedAt:      time.Now().Add(-11 * 24 * time.Hour).Format(time.RFC3339),
			AdminNotes:     "Customer returned items - Awaiting condition check",
		},
		{
			ID:       "ORD-10022",
			ItemID:   "1006", // Mountain Bike
			Quantity: 5,
			DateRange: models.DateRange{
				StartDate: "2026-02-05",
				EndDate:   "2026-02-12",
			},
			CustomerID:     "customer-001",
			PartnerID:      "partner-001",
			Status:         "completed",
			TotalPrice:     875.00,
			PickupAddress:  "789 Beach Rd, Orlando, FL",
			DropoffAddress: "789 Beach Rd, Orlando, FL",
			CreatedAt:      time.Now().Add(-14 * 24 * time.Hour).Format(time.RFC3339),
			AdminNotes:     "Bulk rental completed - Multiple items returned",
		},
		{
			ID:       "ORD-10023",
			ItemID:   "1007", // Golf Cart
			Quantity: 1,
			DateRange: models.DateRange{
				StartDate: "2026-02-01",
				EndDate:   "2026-02-10",
			},
			CustomerID:     "customer-001",
			PartnerID:      "partner-001",
			Status:         "completed",
			TotalPrice:     180.00,
			PickupAddress:  "321 Golf Dr, Orlando, FL",
			DropoffAddress: "321 Golf Dr, Orlando, FL",
			CreatedAt:      time.Now().Add(-18 * 24 * time.Hour).Format(time.RFC3339),
			AdminNotes:     "Extended rental completed - Needs inspection",
		},
	}

	for _, order := range mockOrders {
		r.orders[order.ID] = order
	}
}

func (r *InMemoryOrderRepository) FindAll() ([]*models.Order, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	orders := make([]*models.Order, 0, len(r.orders))
	for _, order := range r.orders {
		orders = append(orders, order)
	}
	return orders, nil
}

func (r *InMemoryOrderRepository) FindByID(id string) (*models.Order, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	order, exists := r.orders[id]
	if !exists {
		return nil, errors.New("order not found")
	}
	return order, nil
}

func (r *InMemoryOrderRepository) FindByCustomerID(customerID string) ([]*models.Order, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	orders := make([]*models.Order, 0)
	for _, order := range r.orders {
		if order.CustomerID == customerID {
			orders = append(orders, order)
		}
	}
	return orders, nil
}

func (r *InMemoryOrderRepository) FindByPartnerID(partnerID string) ([]*models.Order, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	orders := make([]*models.Order, 0)
	for _, order := range r.orders {
		if order.PartnerID == partnerID {
			orders = append(orders, order)
		}
	}
	return orders, nil
}

func (r *InMemoryOrderRepository) FindByPartnerIDAndStatus(partnerID string, status string) ([]*models.Order, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	orders := make([]*models.Order, 0)
	for _, order := range r.orders {
		if order.PartnerID == partnerID && order.Status == status {
			orders = append(orders, order)
		}
	}
	return orders, nil
}

func (r *InMemoryOrderRepository) Create(order *models.Order) error {
	r.mu.Lock()
	defer r.mu.Unlock()

	// Generate ORD-XXXXX format ID (sequential based on current count)
	orderNum := len(r.orders) + 10014 // Start from 10014 since mock data has 10011-10013
	order.ID = fmt.Sprintf("ORD-%d", orderNum)
	order.Status = "pending"
	r.orders[order.ID] = order
	return nil
}

func (r *InMemoryOrderRepository) Update(order *models.Order) error {
	r.mu.Lock()
	defer r.mu.Unlock()

	if _, exists := r.orders[order.ID]; !exists {
		return errors.New("order not found")
	}

	r.orders[order.ID] = order
	return nil
}
