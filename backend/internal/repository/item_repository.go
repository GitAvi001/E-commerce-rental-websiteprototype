package repository

import (
	"errors"
	"strconv"
	"sync"

	"github.com/cog-rental/backend/internal/models"
)

// ItemRepository defines the interface for item data operations
type ItemRepository interface {
	FindAll() ([]*models.Item, error)
	FindByID(id string) (*models.Item, error)
	FindByCategory(category string) ([]*models.Item, error)
	FindByPartnerID(partnerID string) ([]*models.Item, error)
	Search(query string) ([]*models.Item, error)
	Create(item *models.Item) error
	Update(item *models.Item) error
	Delete(id string) error
}

// InMemoryItemRepository implements ItemRepository using in-memory storage
type InMemoryItemRepository struct {
	items      map[string]*models.Item
	mu         sync.RWMutex
	nextItemID int
}

// NewInMemoryItemRepository creates a new in-memory item repository with mock data
func NewInMemoryItemRepository() *InMemoryItemRepository {
	repo := &InMemoryItemRepository{
		items:      make(map[string]*models.Item),
		nextItemID: 1013, // Start from 1013 (after seeded items 1001-1012)
	}
	repo.seedMockData()
	return repo
}

func (r *InMemoryItemRepository) seedMockData() {
	// Hardcoded partner ID (should match the partner user from user_repository)
	// In production, this would be fetched from the database
	partnerID := "partner-001" // This will be the partner user's ID

	mockItems := []*models.Item{
		{
			ID:                  "1001",
			Title:               "4-Wheel Mobility Scooter - Heavy Duty",
			Description:         "Perfect for outdoor use, 300 lbs capacity, 20 miles range",
			Quantity:            15,
			AvailableQuantity:   15,
			Ratings:             4.8,
			Category:            "scooters",
			PricePerDay:         35.00,
			PricePerHour:        8.50,
			PurchasePrice:       1200.00,
			Image:               "https://via.placeholder.com/150",
			Location:            "Orlando, FL",
			PartnerID:           partnerID,
			TotalOrders:         45,
			SKU:                 "SCT-4WD-001",
			DamageWaiverApplied: true,
			DamageWaiverFees:    15.00,
		},
		{
			ID:                  "1002",
			Title:               "Lightweight Transport Wheelchair",
			Description:         "Easy to fold and transport, 19-inch seat, comfortable cushioning",
			Quantity:            20,
			AvailableQuantity:   20,
			Ratings:             4.7,
			Category:            "wheelchairs",
			PricePerDay:         28.00,
			PricePerHour:        7.00,
			PurchasePrice:       350.00,
			Image:               "https://via.placeholder.com/150",
			Location:            "Orlando, FL",
			PartnerID:           partnerID,
			TotalOrders:         78,
			SKU:                 "WCH-LTW-002",
			DamageWaiverApplied: false,
			DamageWaiverFees:    0,
		},
		{
			ID:                  "1003",
			Title:               "Premium Baby Stroller - All Terrain",
			Description:         "Suitable for all terrains, adjustable handlebar, large storage basket",
			Quantity:            12,
			AvailableQuantity:   12,
			Ratings:             4.9,
			Category:            "baby-kids",
			PricePerDay:         22.00,
			PricePerHour:        6.00,
			PurchasePrice:       280.00,
			Image:               "https://via.placeholder.com/150",
			Location:            "Orlando, FL",
			PartnerID:           partnerID,
			TotalOrders:         92,
			SKU:                 "STR-PRM-003",
			DamageWaiverApplied: true,
			DamageWaiverFees:    8.00,
		},
		{
			ID:                  "1004",
			Title:               "Hospital Bed - Electric Adjustable",
			Description:         "Full electric with remote, side rails included, comfortable mattress",
			Quantity:            8,
			AvailableQuantity:   8,
			Ratings:             4.6,
			Category:            "medical",
			PricePerDay:         48.00,
			PricePerHour:        10.00,
			PurchasePrice:       2500.00,
			Image:               "https://via.placeholder.com/150",
			Location:            "Orlando, FL",
			PartnerID:           partnerID,
			TotalOrders:         34,
			SKU:                 "MED-BED-004",
			DamageWaiverApplied: true,
			DamageWaiverFees:    25.00,
		},
		{
			ID:                  "1005",
			Title:               "Party Tent 20x20 - White Canopy",
			Description:         "Perfect for outdoor events, weather resistant, includes stakes",
			Quantity:            10,
			AvailableQuantity:   10,
			Ratings:             4.5,
			Category:            "party",
			PricePerDay:         50.00,
			PricePerHour:        9.50,
			PurchasePrice:       950.00,
			Image:               "https://via.placeholder.com/150",
			Location:            "Orlando, FL",
			PartnerID:           partnerID,
			TotalOrders:         56,
			SKU:                 "PRT-TNT-005",
			DamageWaiverApplied: false,
			DamageWaiverFees:    0,
		},
		{
			ID:                  "1006",
			Title:               "Mountain Bike - Full Suspension",
			Description:         "21-speed gear system, front and rear suspension, disc brakes",
			Quantity:            25,
			AvailableQuantity:   25,
			Ratings:             4.7,
			Category:            "bikes",
			PricePerDay:         32.00,
			PricePerHour:        7.50,
			PurchasePrice:       800.00,
			Image:               "https://via.placeholder.com/150",
			Location:            "Orlando, FL",
			PartnerID:           partnerID,
			TotalOrders:         123,
			SKU:                 "BIK-MTN-006",
			DamageWaiverApplied: true,
			DamageWaiverFees:    12.00,
		},
		{
			ID:                  "1007",
			Title:               "Golf Cart - 4 Passenger",
			Description:         "Electric, perfect for golf courses or neighborhoods, includes charger",
			Quantity:            6,
			AvailableQuantity:   6,
			Ratings:             4.8,
			Category:            "golf-carts",
			PricePerDay:         45.00,
			PricePerHour:        9.00,
			PurchasePrice:       6500.00,
			Image:               "https://via.placeholder.com/150",
			Location:            "Orlando, FL",
			PartnerID:           partnerID,
			TotalOrders:         67,
			SKU:                 "GLF-CRT-007",
			DamageWaiverApplied: true,
			DamageWaiverFees:    35.00,
		},
		{
			ID:                  "1008",
			Title:               "ATV Quad - 250cc Sport",
			Description:         "Automatic transmission, perfect for trails, safety gear included",
			Quantity:            5,
			AvailableQuantity:   5,
			Ratings:             4.6,
			Category:            "atvs",
			PricePerDay:         50.00,
			PricePerHour:        10.00,
			PurchasePrice:       4200.00,
			Image:               "https://via.placeholder.com/150",
			Location:            "Orlando, FL",
			PartnerID:           partnerID,
			TotalOrders:         41,
			SKU:                 "ATV-QUD-008",
			DamageWaiverApplied: false,
			DamageWaiverFees:    0,
		},
		{
			ID:                  "1009",
			Title:               "Family Camping Tent - 6 Person",
			Description:         "Easy setup, waterproof, includes carry bag and stakes",
			Quantity:            18,
			AvailableQuantity:   18,
			Ratings:             4.7,
			Category:            "camping",
			PricePerDay:         38.00,
			PricePerHour:        8.00,
			PurchasePrice:       320.00,
			Image:               "https://via.placeholder.com/150",
			Location:            "Orlando, FL",
			PartnerID:           partnerID,
			TotalOrders:         88,
			SKU:                 "CMP-TNT-009",
			DamageWaiverApplied: true,
			DamageWaiverFees:    10.00,
		},
		{
			ID:                  "1010",
			Title:               "Electric Scooter - City Commuter",
			Description:         "20 mph max speed, 25 mile range, foldable design",
			Quantity:            30,
			AvailableQuantity:   30,
			Ratings:             4.9,
			Category:            "scooters",
			PricePerDay:         25.00,
			PricePerHour:        6.50,
			PurchasePrice:       450.00,
			Image:               "https://via.placeholder.com/150",
			Location:            "Orlando, FL",
			PartnerID:           partnerID,
			TotalOrders:         156,
			SKU:                 "SCT-ELC-010",
			DamageWaiverApplied: false,
			DamageWaiverFees:    0,
		},
		{
			ID:                  "1011",
			Title:               "Power Wheelchair - Joystick Control",
			Description:         "Indoor/outdoor use, 300 lbs capacity, includes charger",
			Quantity:            7,
			AvailableQuantity:   7,
			Ratings:             4.8,
			Category:            "wheelchairs",
			PricePerDay:         42.00,
			PricePerHour:        9.00,
			PurchasePrice:       2800.00,
			Image:               "https://via.placeholder.com/150",
			Location:            "Orlando, FL",
			PartnerID:           partnerID,
			TotalOrders:         29,
			SKU:                 "WCH-PWR-011",
			DamageWaiverApplied: true,
			DamageWaiverFees:    20.00,
		},
		{
			ID:                  "1012",
			Title:               "Baby Gear Bundle - Travel Set",
			Description:         "Includes stroller, car seat, and portable crib",
			Quantity:            10,
			AvailableQuantity:   10,
			Ratings:             4.9,
			Category:            "baby-kids",
			PricePerDay:         40.00,
			PricePerHour:        8.50,
			PurchasePrice:       620.00,
			Image:               "https://via.placeholder.com/150",
			Location:            "Orlando, FL",
			PartnerID:           partnerID,
			TotalOrders:         73,
			SKU:                 "BBY-BDL-012",
			DamageWaiverApplied: true,
			DamageWaiverFees:    18.00,
		},
	}

	for _, item := range mockItems {
		r.items[item.ID] = item
	}
}

func (r *InMemoryItemRepository) FindAll() ([]*models.Item, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	items := make([]*models.Item, 0, len(r.items))
	for _, item := range r.items {
		items = append(items, item)
	}
	return items, nil
}

func (r *InMemoryItemRepository) FindByID(id string) (*models.Item, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	item, exists := r.items[id]
	if !exists {
		return nil, errors.New("item not found")
	}
	return item, nil
}

func (r *InMemoryItemRepository) FindByCategory(category string) ([]*models.Item, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	items := make([]*models.Item, 0)
	for _, item := range r.items {
		if item.Category == category {
			items = append(items, item)
		}
	}
	return items, nil
}

func (r *InMemoryItemRepository) Search(query string) ([]*models.Item, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	items := make([]*models.Item, 0)
	// Simple search implementation - could be enhanced
	for _, item := range r.items {
		// Case-insensitive search in title and description
		// In production, use proper search engine
		items = append(items, item)
	}
	return items, nil
}

func (r *InMemoryItemRepository) FindByPartnerID(partnerID string) ([]*models.Item, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	items := make([]*models.Item, 0)
	for _, item := range r.items {
		if item.PartnerID == partnerID {
			items = append(items, item)
		}
	}
	return items, nil
}

func (r *InMemoryItemRepository) Create(item *models.Item) error {
	r.mu.Lock()
	defer r.mu.Unlock()

	// Generate sequential numerical ID
	item.ID = strconv.Itoa(r.nextItemID)
	r.nextItemID++

	r.items[item.ID] = item
	return nil
}

func (r *InMemoryItemRepository) Update(item *models.Item) error {
	r.mu.Lock()
	defer r.mu.Unlock()

	if _, exists := r.items[item.ID]; !exists {
		return errors.New("item not found")
	}

	r.items[item.ID] = item
	return nil
}

func (r *InMemoryItemRepository) Delete(id string) error {
	r.mu.Lock()
	defer r.mu.Unlock()

	if _, exists := r.items[id]; !exists {
		return errors.New("item not found")
	}

	delete(r.items, id)
	return nil
}
