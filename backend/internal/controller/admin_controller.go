package controller

import (
	"net/http"

	"github.com/cog-rental/backend/internal/models"
	"github.com/cog-rental/backend/internal/repository"
	"github.com/cog-rental/backend/internal/service"

	"github.com/gin-gonic/gin"
)

type AdminController struct {
	orderService service.OrderService
	itemService  service.ItemService
	userRepo     repository.UserRepository
}

func NewAdminController(orderService service.OrderService, itemService service.ItemService, userRepo repository.UserRepository) *AdminController {
	return &AdminController{
		orderService: orderService,
		itemService:  itemService,
		userRepo:     userRepo,
	}
}

// GetAllOrders returns all orders with detailed information for admin
func (ac *AdminController) GetAllOrders(ctx *gin.Context) {
	// Get status filter from query parameter (e.g., ?status=pending or ?status=confirmed or ?status=cancelled)
	statusFilter := ctx.Query("status") // Can be "pending", "confirmed", "cancelled", or empty for all

	// Get all orders
	orders, err := ac.orderService.GetAllOrders()
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch orders"})
		return
	}

	// Filter orders by status if specified
	var filteredOrders []*models.Order
	if statusFilter != "" {
		for _, order := range orders {
			if order.Status == statusFilter {
				filteredOrders = append(filteredOrders, order)
			}
		}
	} else {
		filteredOrders = orders
	}

	// Enrich orders with borrower and item details
	var enrichedOrders []map[string]interface{}
	for _, order := range filteredOrders {
		// Get borrower details
		borrower, err := ac.userRepo.FindByID(order.CustomerID)
		if err != nil {
			// Skip if user not found
			continue
		}

		// Get item details
		item, err := ac.itemService.GetItemByID(order.ItemID)
		if err != nil {
			// Skip if item not found
			continue
		}

		enrichedOrder := map[string]interface{}{
			"id":                  order.ID,
			"itemId":              order.ItemID,
			"itemName":            item.Title,
			"itemCategory":        item.Category,
			"userId":              order.CustomerID,
			"startDate":           order.DateRange.StartDate,
			"endDate":             order.DateRange.EndDate,
			"totalAmount":         order.TotalPrice,
			"status":              order.Status,
			"pickupAddress":       order.PickupAddress,
			"dropoffAddress":      order.DropoffAddress,
			"borrowerName":        borrower.Name,
			"borrowerEmail":       borrower.Email,
			"borrowerPhone":       "", // Phone not available in User model
			"damageWaiverApplied": order.DamageWaiverApplied,
			"adminNotes":          order.AdminNotes,
		}
		enrichedOrders = append(enrichedOrders, enrichedOrder)
	}

	ctx.JSON(http.StatusOK, enrichedOrders)
}

// GetAllItems returns all items with admin-specific details
func (ac *AdminController) GetAllItems(ctx *gin.Context) {
	items, err := ac.itemService.GetAllItems()
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch items"})
		return
	}

	// Format items for admin view
	var adminItems []map[string]interface{}
	for _, item := range items {
		adminItem := map[string]interface{}{
			"id":                  item.ID,
			"title":               item.Title,
			"category":            item.Category,
			"description":         item.Description,
			"sku":                 item.SKU,
			"damageWaiverApplied": item.DamageWaiverApplied,
			"damageWaiverFees":    item.DamageWaiverFees,
			"purchasePrice":       item.PurchasePrice,
			"pricePerDay":         item.PricePerDay,
			"pricePerHour":        item.PricePerHour,
			"availableQuantity":   item.AvailableQuantity,
			"image":               item.Image,
			"location":            item.Location,
			"ordersCount":         item.TotalOrders,
		}
		adminItems = append(adminItems, adminItem)
	}

	ctx.JSON(http.StatusOK, adminItems)
}

// UpdateOrderNotes updates admin notes for an order
func (ac *AdminController) UpdateOrderNotes(ctx *gin.Context) {
	orderID := ctx.Param("id")

	var request struct {
		AdminNotes string `json:"adminNotes"`
	}

	if err := ctx.ShouldBindJSON(&request); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request body"})
		return
	}

	// Get existing order (admin doesn't need customer ID check)
	orders, err := ac.orderService.GetAllOrders()
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch orders"})
		return
	}

	var order *models.Order
	for _, o := range orders {
		if o.ID == orderID {
			order = o
			break
		}
	}

	if order == nil {
		ctx.JSON(http.StatusNotFound, gin.H{"error": "Order not found"})
		return
	}

	// Update admin notes
	order.AdminNotes = request.AdminNotes
	if err := ac.orderService.UpdateOrder(order); err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update order notes"})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"message": "Admin notes updated successfully"})
}

// CreateItem creates a new item (admin only)
func (ac *AdminController) CreateItem(ctx *gin.Context) {
	var request struct {
		Title               string  `json:"title" binding:"required"`
		Description         string  `json:"description" binding:"required"`
		Category            string  `json:"category" binding:"required"`
		PricePerDay         float64 `json:"pricePerDay" binding:"required"`
		PricePerHour        float64 `json:"pricePerHour" binding:"required"`
		AvailableQuantity   int     `json:"availableQuantity" binding:"required"`
		DamageWaiverApplied bool    `json:"damageWaiverApplied"`
		DamageWaiverFees    float64 `json:"damageWaiverFees"`
		Location            string  `json:"location" binding:"required"`
		Image               string  `json:"image"`
	}

	if err := ctx.ShouldBindJSON(&request); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	item := &models.Item{
		Title:               request.Title,
		Description:         request.Description,
		Category:            request.Category,
		PricePerDay:         request.PricePerDay,
		PricePerHour:        request.PricePerHour,
		AvailableQuantity:   request.AvailableQuantity,
		DamageWaiverApplied: request.DamageWaiverApplied,
		DamageWaiverFees:    request.DamageWaiverFees,
		Location:            request.Location,
		Image:               request.Image,
		Ratings:             4.5, // Default rating
		TotalOrders:         0,
		PurchasePrice:       request.PricePerDay * 30, // Estimate
		Quantity:            request.AvailableQuantity,
	}

	createdItem, err := ac.itemService.CreateItem(item)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create item"})
		return
	}

	ctx.JSON(http.StatusCreated, createdItem)
}

// UpdateItem updates an existing item (admin only)
func (ac *AdminController) UpdateItem(ctx *gin.Context) {
	itemID := ctx.Param("id")

	var request struct {
		Title             string  `json:"title"`
		Description       string  `json:"description"`
		AvailableQuantity int     `json:"availableQuantity"`
		PricePerDay       float64 `json:"pricePerDay"`
		PricePerHour      float64 `json:"pricePerHour"`
	}

	if err := ctx.ShouldBindJSON(&request); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Get existing item
	item, err := ac.itemService.GetItemByID(itemID)
	if err != nil {
		ctx.JSON(http.StatusNotFound, gin.H{"error": "Item not found"})
		return
	}

	// Update fields
	if request.Title != "" {
		item.Title = request.Title
	}
	if request.Description != "" {
		item.Description = request.Description
	}
	if request.AvailableQuantity > 0 {
		item.AvailableQuantity = request.AvailableQuantity
	}
	if request.PricePerDay > 0 {
		item.PricePerDay = request.PricePerDay
	}
	if request.PricePerHour > 0 {
		item.PricePerHour = request.PricePerHour
	}

	updatedItem, err := ac.itemService.UpdateItem(item)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update item"})
		return
	}

	ctx.JSON(http.StatusOK, updatedItem)
}

// DeleteItem deletes an item (admin only)
func (ac *AdminController) DeleteItem(ctx *gin.Context) {
	itemID := ctx.Param("id")

	// Check if item exists
	_, err := ac.itemService.GetItemByID(itemID)
	if err != nil {
		ctx.JSON(http.StatusNotFound, gin.H{"error": "Item not found"})
		return
	}

	// Delete the item
	err = ac.itemService.DeleteItem(itemID)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete item"})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"message": "Item deleted successfully"})
}
