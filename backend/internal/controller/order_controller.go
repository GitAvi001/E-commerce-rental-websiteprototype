package controller

import (
	"fmt"
	"net/http"

	"github.com/cog-rental/backend/internal/models"
	"github.com/cog-rental/backend/internal/service"
	"github.com/gin-gonic/gin"
)

// OrderController handles order endpoints
type OrderController struct {
	orderService *service.OrderService
}

// NewOrderController creates a new order controller (Dependency Injection)
func NewOrderController(orderService *service.OrderService) *OrderController {
	return &OrderController{
		orderService: orderService,
	}
}

// CreateOrder handles POST /api/v1/orders
func (c *OrderController) CreateOrder(ctx *gin.Context) {
	var req models.CreateOrderRequest

	if err := ctx.ShouldBindJSON(&req); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{
			"error":   "Invalid request format",
			"message": err.Error(),
		})
		return
	}

	// Get customer ID from context (set by auth middleware)
	customerID, exists := ctx.Get("user_id")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{
			"error": "Unauthorized",
		})
		return
	}

	order, err := c.orderService.CreateOrder(&req, customerID.(string))
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{
			"error":   "Failed to create order",
			"message": err.Error(),
		})
		return
	}

	ctx.JSON(http.StatusCreated, order)
}

// GetMyOrders handles GET /api/v1/orders/me
func (c *OrderController) GetMyOrders(ctx *gin.Context) {
	customerID, exists := ctx.Get("user_id")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{
			"error": "Unauthorized",
		})
		return
	}

	orders, err := c.orderService.GetCustomerOrders(customerID.(string))
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{
			"error":   "Failed to fetch orders",
			"message": err.Error(),
		})
		return
	}

	ctx.JSON(http.StatusOK, orders)
}

// GetOrderByID handles GET /api/v1/orders/:id
func (c *OrderController) GetOrderByID(ctx *gin.Context) {
	id := ctx.Param("id")

	customerID, exists := ctx.Get("user_id")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{
			"error": "Unauthorized",
		})
		return
	}

	order, err := c.orderService.GetOrderByID(id, customerID.(string))
	if err != nil {
		ctx.JSON(http.StatusNotFound, gin.H{
			"error":   "Order not found",
			"message": err.Error(),
		})
		return
	}

	ctx.JSON(http.StatusOK, order)
}

// GetPartnerOrders handles GET /api/v1/agent/orders
func (c *OrderController) GetPartnerOrders(ctx *gin.Context) {
	partnerID, exists := ctx.Get("user_id")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{
			"error": "Unauthorized",
		})
		return
	}

	// Get status filter from query params (optional)
	status := ctx.Query("status") // "pending", "confirmed", "all", or empty

	orders, err := c.orderService.GetPartnerOrders(partnerID.(string), status)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{
			"error":   "Failed to fetch partner orders",
			"message": err.Error(),
		})
		return
	}

	ctx.JSON(http.StatusOK, orders)
}

// GetPartnerOrderByID handles GET /api/v1/partner/orders/:id
func (c *OrderController) GetPartnerOrderByID(ctx *gin.Context) {
	orderID := ctx.Param("id")

	partnerID, exists := ctx.Get("user_id")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{
			"error": "Unauthorized",
		})
		return
	}

	// Get the order
	order, err := c.orderService.GetPartnerOrderByID(orderID, partnerID.(string))
	if err != nil {
		ctx.JSON(http.StatusNotFound, gin.H{
			"error":   "Order not found",
			"message": err.Error(),
		})
		return
	}

	ctx.JSON(http.StatusOK, order)
}

// AcceptOrder handles PUT /api/v1/agent/orders/:id/accept
func (c *OrderController) AcceptOrder(ctx *gin.Context) {
	orderID := ctx.Param("id")

	partnerID, exists := ctx.Get("user_id")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{
			"error": "Unauthorized",
		})
		return
	}

	order, err := c.orderService.AcceptOrder(orderID, partnerID.(string))
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{
			"error":   "Failed to accept order",
			"message": err.Error(),
		})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{
		"message": "Order accepted successfully",
		"order":   order,
	})
}

// CancelOrder handles PUT /api/v1/agent/orders/:id/cancel
func (c *OrderController) CancelOrder(ctx *gin.Context) {
	orderID := ctx.Param("id")

	partnerID, exists := ctx.Get("user_id")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{
			"error": "Unauthorized",
		})
		return
	}

	order, err := c.orderService.CancelOrder(orderID, partnerID.(string))
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{
			"error":   "Failed to cancel order",
			"message": err.Error(),
		})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{
		"message": "Order cancelled successfully",
		"order":   order,
	})
}

// ProcessReturn handles POST /api/v1/partner/orders/process-return
func (c *OrderController) ProcessReturn(ctx *gin.Context) {
	var req struct {
		OrderID         string `json:"orderId" binding:"required"`
		ItemID          string `json:"itemId" binding:"required"`
		WarehouseID     string `json:"warehouseId" binding:"required"`
		GoodQuantity    int    `json:"goodQuantity" binding:"required,min=0"`
		DamagedQuantity int    `json:"damagedQuantity" binding:"required,min=0"`
		ConditionChecks []struct {
			ItemNumber int    `json:"itemNumber"`
			Status     string `json:"status"`
			Notes      string `json:"notes"`
		} `json:"conditionChecks"`
	}

	if err := ctx.ShouldBindJSON(&req); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{
			"error":   "Invalid request format",
			"message": err.Error(),
		})
		return
	}

	partnerID, exists := ctx.Get("user_id")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{
			"error": "Unauthorized",
		})
		return
	}

	// Log the request for debugging
	fmt.Printf("Processing return - OrderID: %s, ItemID: %s, PartnerID: %s, Good: %d, Damaged: %d\n",
		req.OrderID, req.ItemID, partnerID.(string), req.GoodQuantity, req.DamagedQuantity)

	err := c.orderService.ProcessReturn(req.OrderID, req.ItemID, partnerID.(string), req.GoodQuantity, req.DamagedQuantity)
	if err != nil {
		// Log the error for debugging
		fmt.Printf("ProcessReturn error: %v\n", err)

		ctx.JSON(http.StatusBadRequest, gin.H{
			"error":   "Failed to process return",
			"message": err.Error(),
		})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{
		"message":         "Return processed successfully",
		"goodQuantity":    req.GoodQuantity,
		"damagedQuantity": req.DamagedQuantity,
	})
}

// CustomerCancelOrder handles PUT /api/v1/orders/:id/cancel
func (c *OrderController) CustomerCancelOrder(ctx *gin.Context) {
	orderID := ctx.Param("id")

	var req struct {
		Reason string `json:"reason"`
	}

	if err := ctx.ShouldBindJSON(&req); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{
			"error":   "Invalid request format",
			"message": err.Error(),
		})
		return
	}

	customerID, exists := ctx.Get("user_id")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{
			"error": "Unauthorized",
		})
		return
	}

	order, err := c.orderService.CustomerCancelOrder(orderID, customerID.(string), req.Reason)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{
			"error":   "Failed to cancel order",
			"message": err.Error(),
		})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{
		"message": "Order cancelled successfully",
		"order":   order,
	})
}
