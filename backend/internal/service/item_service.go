package service

import (
	"github.com/cog-rental/backend/internal/models"
	"github.com/cog-rental/backend/internal/repository"
)

// ItemService handles item/product business logic
type ItemService struct {
	itemRepo repository.ItemRepository
}

// NewItemService creates a new item service (Dependency Injection)
func NewItemService(itemRepo repository.ItemRepository) *ItemService {
	return &ItemService{
		itemRepo: itemRepo,
	}
}

// GetAllItems retrieves all available items
func (s *ItemService) GetAllItems() ([]*models.Item, error) {
	return s.itemRepo.FindAll()
}

// GetItemByID retrieves a specific item by ID
func (s *ItemService) GetItemByID(id string) (*models.Item, error) {
	return s.itemRepo.FindByID(id)
}

// GetItemsByCategory retrieves items by category
func (s *ItemService) GetItemsByCategory(category string) ([]*models.Item, error) {
	return s.itemRepo.FindByCategory(category)
}

// SearchItems searches for items based on query
func (s *ItemService) SearchItems(query string) ([]*models.Item, error) {
	return s.itemRepo.Search(query)
}

// GetPartnerItems retrieves all items belonging to a specific partner
func (s *ItemService) GetPartnerItems(partnerID string) ([]*models.Item, error) {
	return s.itemRepo.FindByPartnerID(partnerID)
}

// CreateItem creates a new item for a partner
func (s *ItemService) CreateItem(item *models.Item) (*models.Item, error) {
	// Set initial values
	if item.AvailableQuantity == 0 {
		item.AvailableQuantity = item.Quantity
	}
	if item.TotalOrders == 0 {
		item.TotalOrders = 0
	}
	if item.Ratings == 0 {
		item.Ratings = 0.0
	}

	err := s.itemRepo.Create(item)
	if err != nil {
		return nil, err
	}

	return item, nil
}

// UpdateItem updates an existing item
func (s *ItemService) UpdateItem(item *models.Item) (*models.Item, error) {
	// Validate item exists
	existing, err := s.itemRepo.FindByID(item.ID)
	if err != nil {
		return nil, err
	}

	// Preserve certain fields
	item.TotalOrders = existing.TotalOrders
	item.Ratings = existing.Ratings
	item.PartnerID = existing.PartnerID // Prevent partner ID change

	err = s.itemRepo.Update(item)
	if err != nil {
		return nil, err
	}

	return item, nil
}

// DeleteItem deletes an item by ID
func (s *ItemService) DeleteItem(id string) error {
	return s.itemRepo.Delete(id)
}
