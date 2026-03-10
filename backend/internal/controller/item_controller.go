package controller

import (
	"net/http"

	"github.com/cog-rental/backend/internal/models"
	"github.com/cog-rental/backend/internal/service"
	"github.com/gin-gonic/gin"
)

// ItemController handles item/product endpoints
type ItemController struct {
	itemService *service.ItemService
}

// NewItemController creates a new item controller (Dependency Injection)
func NewItemController(itemService *service.ItemService) *ItemController {
	return &ItemController{
		itemService: itemService,
	}
}

// GetAllItems handles GET /api/v1/items
func (c *ItemController) GetAllItems(ctx *gin.Context) {
	items, err := c.itemService.GetAllItems()
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{
			"error":   "Failed to fetch items",
			"message": err.Error(),
		})
		return
	}

	ctx.JSON(http.StatusOK, items)
}

// GetItemByID handles GET /api/v1/items/:id
func (c *ItemController) GetItemByID(ctx *gin.Context) {
	id := ctx.Param("id")

	item, err := c.itemService.GetItemByID(id)
	if err != nil {
		ctx.JSON(http.StatusNotFound, gin.H{
			"error":   "Item not found",
			"message": err.Error(),
		})
		return
	}

	ctx.JSON(http.StatusOK, item)
}

// GetItemsByCategory handles GET /api/v1/items/category/:category
func (c *ItemController) GetItemsByCategory(ctx *gin.Context) {
	category := ctx.Param("category")

	items, err := c.itemService.GetItemsByCategory(category)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{
			"error":   "Failed to fetch items",
			"message": err.Error(),
		})
		return
	}

	ctx.JSON(http.StatusOK, items)
}

// SearchItems handles GET /api/v1/items/search?q=query
func (c *ItemController) SearchItems(ctx *gin.Context) {
	query := ctx.Query("q")

	items, err := c.itemService.SearchItems(query)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{
			"error":   "Search failed",
			"message": err.Error(),
		})
		return
	}

	ctx.JSON(http.StatusOK, items)
}

// GetPartnerItems handles GET /api/v1/partner/items
func (c *ItemController) GetPartnerItems(ctx *gin.Context) {
	// Get partner ID from JWT context
	userID, exists := ctx.Get("user_id")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	items, err := c.itemService.GetPartnerItems(userID.(string))
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{
			"error":   "Failed to fetch items",
			"message": err.Error(),
		})
		return
	}

	ctx.JSON(http.StatusOK, items)
}

// CreatePartnerItem handles POST /api/v1/partner/items
func (c *ItemController) CreatePartnerItem(ctx *gin.Context) {
	// Get partner ID from JWT context
	userID, exists := ctx.Get("user_id")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	var item models.Item
	if err := ctx.ShouldBindJSON(&item); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{
			"error":   "Invalid request data",
			"message": err.Error(),
		})
		return
	}

	// Set the partner ID from authenticated user
	item.PartnerID = userID.(string)

	createdItem, err := c.itemService.CreateItem(&item)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{
			"error":   "Failed to create item",
			"message": err.Error(),
		})
		return
	}

	ctx.JSON(http.StatusCreated, createdItem)
}

// UpdatePartnerItem handles PUT /api/v1/partner/items/:id
func (c *ItemController) UpdatePartnerItem(ctx *gin.Context) {
	// Get partner ID from JWT context
	userID, exists := ctx.Get("user_id")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	itemID := ctx.Param("id")

	// Verify item belongs to partner
	existingItem, err := c.itemService.GetItemByID(itemID)
	if err != nil {
		ctx.JSON(http.StatusNotFound, gin.H{"error": "Item not found"})
		return
	}

	if existingItem.PartnerID != userID.(string) {
		ctx.JSON(http.StatusForbidden, gin.H{"error": "You don't have permission to edit this item"})
		return
	}

	var item models.Item
	if err := ctx.ShouldBindJSON(&item); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{
			"error":   "Invalid request data",
			"message": err.Error(),
		})
		return
	}

	item.ID = itemID
	item.PartnerID = userID.(string)

	updatedItem, err := c.itemService.UpdateItem(&item)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{
			"error":   "Failed to update item",
			"message": err.Error(),
		})
		return
	}

	ctx.JSON(http.StatusOK, updatedItem)
}
