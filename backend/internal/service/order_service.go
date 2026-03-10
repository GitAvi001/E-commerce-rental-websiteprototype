package service

import (
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/cog-rental/backend/internal/models"
	"github.com/cog-rental/backend/internal/repository"
)

// Tiered pricing structure based on rental duration
var rentalPricingTiers = map[int]float64{
	1:  85.0,
	2:  110.0,
	3:  155.0,
	4:  170.0,
	5:  205.0,
	6:  220.0,
	7:  230.0,
	8:  230.0,
	9:  235.0,
	10: 245.0,
	// Additional days beyond 10 use $10 per day increment
}

// City-based delivery fees (drop-off and pickup fees are the same per city)
var cityDeliveryFees = map[string]float64{
	// Florida
	"Orlando":      25.0,
	"Tampa":        30.0,
	"Miami":        35.0,
	"Jacksonville": 40.0,
	"Fort":         30.0, // Fort Lauderdale, Fort Myers
	"Tallahassee":  45.0,

	// New York / New Jersey
	"New York":  30.0,
	"Newark":    35.0,
	"Manhattan": 40.0,
	"Brooklyn":  35.0,
	"Queens":    35.0,
	"Bronx":     35.0,
	"Buffalo":   40.0,

	// California
	"Los Angeles":   35.0,
	"San Francisco": 40.0,
	"San Diego":     35.0,
	"San Jose":      40.0,
	"Sacramento":    35.0,
	"Fresno":        30.0,

	// Texas
	"Houston":     30.0,
	"Dallas":      30.0,
	"Austin":      35.0,
	"San Antonio": 30.0,
	"Fort Worth":  30.0,

	// Illinois
	"Chicago":     35.0,
	"Springfield": 30.0,

	// Pennsylvania
	"Philadelphia": 35.0,
	"Pittsburgh":   35.0,

	// Arizona
	"Phoenix": 30.0,
	"Tucson":  35.0,

	// Washington
	"Seattle": 40.0,
	"Spokane": 35.0,

	// Massachusetts
	"Boston": 40.0,

	// Georgia
	"Atlanta": 30.0,

	// Colorado
	"Denver": 35.0,

	// Nevada
	"Las Vegas": 35.0,

	// Oregon
	"Portland": 35.0,
}

// Platform fee percentage (applied to rental fee)
const platformFeePercentage = 0.03 // 3% platform fee

// OrderService handles order business logic
type OrderService struct {
	orderRepo    repository.OrderRepository
	itemRepo     repository.ItemRepository
	userRepo     repository.UserRepository
	emailService *EmailService
}

// NewOrderService creates a new order service (Dependency Injection)
func NewOrderService(orderRepo repository.OrderRepository, itemRepo repository.ItemRepository, userRepo repository.UserRepository, emailService *EmailService) *OrderService {
	return &OrderService{
		orderRepo:    orderRepo,
		itemRepo:     itemRepo,
		userRepo:     userRepo,
		emailService: emailService,
	}
}

// CreateOrder creates a new rental order
// Implements business rules: validate dates, check availability, calculate price with tiered rates and location fees
func (s *OrderService) CreateOrder(req *models.CreateOrderRequest, customerID string) (*models.Order, error) {
	// Validate item exists
	item, err := s.itemRepo.FindByID(req.ItemID)
	if err != nil {
		return nil, errors.New("item not found")
	}

	// Validate quantity
	if req.Quantity > item.Quantity {
		return nil, errors.New("insufficient quantity available")
	}

	// Validate dates
	startDate, err := time.Parse("2006-01-02", req.DateRange.StartDate)
	if err != nil {
		return nil, errors.New("invalid start date format")
	}

	endDate, err := time.Parse("2006-01-02", req.DateRange.EndDate)
	if err != nil {
		return nil, errors.New("invalid end date format")
	}

	if endDate.Before(startDate) || endDate.Equal(startDate) {
		return nil, errors.New("end date must be after start date")
	}

	// Calculate number of rental days
	days := int(endDate.Sub(startDate).Hours() / 24)
	if days < 1 {
		days = 1
	}

	// Calculate rental fee using tiered pricing
	dailyRate := calculateDailyRate(days)
	rentalFee := dailyRate * float64(req.Quantity)

	// Extract cities from addresses for delivery fee calculation
	pickupCity := extractCityFromAddress(req.PickupAddress)
	dropoffCity := extractCityFromAddress(req.DropoffAddress)

	// Calculate delivery fees
	deliveryPickupFee := getDeliveryFee(pickupCity)
	deliveryDropoffFee := getDeliveryFee(dropoffCity)

	// Calculate platform fee (percentage of rental fee)
	platformFee := rentalFee * platformFeePercentage

	// Calculate total price
	totalPrice := rentalFee + deliveryPickupFee + deliveryDropoffFee + platformFee

	// Create order
	order := &models.Order{
		ItemID:             req.ItemID,
		Quantity:           req.Quantity,
		DateRange:          req.DateRange,
		CustomerID:         customerID,
		PartnerID:          item.PartnerID,
		Status:             "pending",
		RentalFee:          rentalFee,
		DeliveryPickupFee:  deliveryPickupFee,
		DeliveryDropoffFee: deliveryDropoffFee,
		PlatformFee:        platformFee,
		TotalPrice:         totalPrice,
		PickupAddress:      req.PickupAddress,
		DropoffAddress:     req.DropoffAddress,
		PickupCity:         pickupCity,
		DropoffCity:        dropoffCity,
		CreatedAt:          time.Now().Format(time.RFC3339),
	}

	err = s.orderRepo.Create(order)
	if err != nil {
		return nil, err
	}

	// Get customer details for email
	customer, err := s.userRepo.FindByID(customerID)
	if err != nil {
		// Log error but don't fail order creation if email fails
		fmt.Printf("Warning: Could not retrieve customer for email: %v\n", err)
	} else {
		// Send order pending confirmation email (async to not block order creation)
		items := []models.Item{*item}
		go s.emailService.SendOrderPendingConfirmation(customer, order, items)
	}

	// In a real system, this would trigger events:
	// - Inventory update event
	// - Order confirmation email event (✓ now implemented)
	// - Payment processing event
	// - Notification to partner event
	// This demonstrates Event-Driven Architecture potential

	return order, nil
}

// calculateDailyRate returns the total rental cost for the given number of days
func calculateDailyRate(days int) float64 {
	// For days 1-10, use tiered pricing
	if days <= 10 {
		if rate, exists := rentalPricingTiers[days]; exists {
			return rate
		}
	}

	// For days > 10, use day 10 rate + $10 per additional day
	baseTenDayRate := rentalPricingTiers[10]
	additionalDays := days - 10
	return baseTenDayRate + (float64(additionalDays) * 10.0)
}

// extractCityFromAddress extracts city name from full address
func extractCityFromAddress(address string) string {
	// Address format: "123 Street, City, State, Country"
	// Extract the second part (City)
	parts := strings.Split(address, ",")
	if len(parts) >= 2 {
		city := strings.TrimSpace(parts[1])
		// Handle city names that might include state abbreviation
		cityParts := strings.Split(city, " ")
		return cityParts[0]
	}
	// Default to first part if format doesn't match
	return strings.TrimSpace(parts[0])
}

// getDeliveryFee returns delivery fee for a given city
func getDeliveryFee(city string) float64 {
	if fee, exists := cityDeliveryFees[city]; exists {
		return fee
	}
	// Default delivery fee if city not in map
	return 30.0
}

// GetCustomerOrders retrieves all orders for a customer
func (s *OrderService) GetCustomerOrders(customerID string) ([]*models.Order, error) {
	return s.orderRepo.FindByCustomerID(customerID)
}

// GetOrderByID retrieves a specific order
func (s *OrderService) GetOrderByID(id string, customerID string) (*models.Order, error) {
	order, err := s.orderRepo.FindByID(id)
	if err != nil {
		return nil, err
	}

	// Ensure customer can only access their own orders
	if order.CustomerID != customerID {
		return nil, errors.New("unauthorized access")
	}

	return order, nil
}

// GetPartnerOrderByID retrieves a specific order for a partner
func (s *OrderService) GetPartnerOrderByID(orderID string, partnerID string) (*models.Order, error) {
	order, err := s.orderRepo.FindByID(orderID)
	if err != nil {
		return nil, err
	}

	// Ensure partner can only access their own orders
	if order.PartnerID != partnerID {
		return nil, errors.New("unauthorized access")
	}

	return order, nil
}

// GetPartnerOrders retrieves all orders for a partner (with optional status filter)
// Returns orders enriched with customer email
func (s *OrderService) GetPartnerOrders(partnerID string, status string) ([]map[string]interface{}, error) {
	var orders []*models.Order
	var err error

	if status == "" || status == "all" {
		orders, err = s.orderRepo.FindByPartnerID(partnerID)
	} else {
		orders, err = s.orderRepo.FindByPartnerIDAndStatus(partnerID, status)
	}

	if err != nil {
		return nil, err
	}

	// Enrich orders with customer email
	enrichedOrders := make([]map[string]interface{}, 0, len(orders))
	for _, order := range orders {
		orderMap := map[string]interface{}{
			"id":             order.ID,
			"itemId":         order.ItemID,
			"quantity":       order.Quantity,
			"dateRange":      order.DateRange,
			"customerId":     order.CustomerID,
			"partnerId":      order.PartnerID,
			"status":         order.Status,
			"totalPrice":     order.TotalPrice,
			"pickupAddress":  order.PickupAddress,
			"dropoffAddress": order.DropoffAddress,
			"createdAt":      order.CreatedAt,
		}

		// Fetch customer email
		customer, err := s.userRepo.FindByID(order.CustomerID)
		if err == nil && customer != nil {
			orderMap["customerEmail"] = customer.Email
		} else {
			orderMap["customerEmail"] = "N/A"
		}

		enrichedOrders = append(enrichedOrders, orderMap)
	}

	return enrichedOrders, nil
}

// AcceptOrder allows a partner to accept an order
func (s *OrderService) AcceptOrder(orderID string, partnerID string) (*models.Order, error) {
	order, err := s.orderRepo.FindByID(orderID)
	if err != nil {
		return nil, errors.New("order not found")
	}

	// Verify the order belongs to this partner
	if order.PartnerID != partnerID {
		return nil, errors.New("unauthorized: order does not belong to this partner")
	}

	// Check if order is in pending status
	if order.Status != "pending" {
		return nil, errors.New("order is not in pending status")
	}

	// Update order status to confirmed
	order.Status = "confirmed"
	err = s.orderRepo.Update(order)
	if err != nil {
		return nil, err
	}

	// Send confirmation emails to both customer and partner
	customer, err := s.userRepo.FindByID(order.CustomerID)
	if err == nil && customer != nil {
		item, err := s.itemRepo.FindByID(order.ItemID)
		if err == nil && item != nil {
			// Get partner details
			partner, partnerErr := s.userRepo.FindByID(order.PartnerID)

			// Send email to customer asynchronously
			go func() {
				if emailErr := s.emailService.SendOrderAcceptedConfirmation(customer, order, item); emailErr != nil {
					println("Failed to send order accepted confirmation email to customer:", emailErr.Error())
				}
			}()

			// Send email to partner asynchronously (if partner found)
			if partnerErr == nil && partner != nil {
				go func() {
					if emailErr := s.emailService.SendOrderAcceptedToPartner(partner, customer, order, item); emailErr != nil {
						println("Failed to send order accepted notification email to partner:", emailErr.Error())
					}
				}()
			}
		}
	}

	return order, nil
}

// CancelOrder allows a partner to cancel an order
func (s *OrderService) CancelOrder(orderID string, partnerID string) (*models.Order, error) {
	order, err := s.orderRepo.FindByID(orderID)
	if err != nil {
		return nil, errors.New("order not found")
	}

	// Verify the order belongs to this partner
	if order.PartnerID != partnerID {
		return nil, errors.New("unauthorized: order does not belong to this partner")
	}

	// Check if order can be cancelled
	if order.Status == "cancelled" {
		return nil, errors.New("order is already cancelled")
	}

	// Update order status to cancelled
	order.Status = "cancelled"
	err = s.orderRepo.Update(order)
	if err != nil {
		return nil, err
	}

	// Send cancellation email to customer
	customer, err := s.userRepo.FindByID(order.CustomerID)
	if err == nil && customer != nil {
		item, itemErr := s.itemRepo.FindByID(order.ItemID)
		if itemErr == nil && item != nil {
			go func() {
				if emailErr := s.emailService.SendOrderCancellationNotification(customer, order, item, "Partner cancelled the order"); emailErr != nil {
					println("Failed to send cancellation email to customer:", emailErr.Error())
				}
			}()
		}
	}

	return order, nil
}

// CustomerCancelOrder allows a customer to cancel their own order
func (s *OrderService) CustomerCancelOrder(orderID string, customerID string, reason string) (*models.Order, error) {
	order, err := s.orderRepo.FindByID(orderID)
	if err != nil {
		return nil, errors.New("order not found")
	}

	// Verify the order belongs to this customer
	if order.CustomerID != customerID {
		return nil, errors.New("unauthorized: order does not belong to this customer")
	}

	// Check if order can be cancelled
	if order.Status == "cancelled" {
		return nil, errors.New("order is already cancelled")
	}

	// Update order status to cancelled
	order.Status = "cancelled"
	err = s.orderRepo.Update(order)
	if err != nil {
		return nil, err
	}

	// Send cancellation email to customer
	customer, err := s.userRepo.FindByID(order.CustomerID)
	if err == nil && customer != nil {
		item, itemErr := s.itemRepo.FindByID(order.ItemID)
		if itemErr == nil && item != nil {
			go func() {
				if emailErr := s.emailService.SendOrderCancellationNotification(customer, order, item, reason); emailErr != nil {
					println("Failed to send cancellation email to customer:", emailErr.Error())
				}
			}()
		}
	}

	return order, nil
}

// GetAllOrders returns all orders in the system (for admin)
func (s *OrderService) GetAllOrders() ([]*models.Order, error) {
	return s.orderRepo.FindAll()
}

// UpdateOrder updates an existing order
func (s *OrderService) UpdateOrder(order *models.Order) error {
	return s.orderRepo.Update(order)
}

// ProcessReturn processes completed order returns and updates inventory
func (s *OrderService) ProcessReturn(orderID string, itemID string, partnerID string, goodQuantity int, damagedQuantity int) error {
	fmt.Printf("[ProcessReturn] Starting - OrderID: %s, ItemID: %s, PartnerID: %s\n", orderID, itemID, partnerID)

	// Verify order exists and belongs to partner
	order, err := s.GetPartnerOrderByID(orderID, partnerID)
	if err != nil {
		fmt.Printf("[ProcessReturn] Error getting order: %v\n", err)
		return fmt.Errorf("order not found or unauthorized: %w", err)
	}

	fmt.Printf("[ProcessReturn] Order found - Status: %s, PartnerID: %s, ItemID: %s, Quantity: %d\n",
		order.Status, order.PartnerID, order.ItemID, order.Quantity)

	// Verify order is completed
	if order.Status != "completed" {
		fmt.Printf("[ProcessReturn] Order status is not completed: %s\n", order.Status)
		return errors.New("only completed orders can be processed for returns")
	}

	// Verify item matches order
	if order.ItemID != itemID {
		fmt.Printf("[ProcessReturn] Item ID mismatch - Order: %s, Requested: %s\n", order.ItemID, itemID)
		return errors.New("item ID does not match order")
	}

	// Verify quantities match order quantity
	if goodQuantity+damagedQuantity != order.Quantity {
		fmt.Printf("[ProcessReturn] Quantity mismatch - Good: %d, Damaged: %d, Total: %d, Order: %d\n",
			goodQuantity, damagedQuantity, goodQuantity+damagedQuantity, order.Quantity)
		return fmt.Errorf("total returned quantity (%d) does not match order quantity (%d)",
			goodQuantity+damagedQuantity, order.Quantity)
	}

	// Get the item
	item, err := s.itemRepo.FindByID(itemID)
	if err != nil {
		fmt.Printf("[ProcessReturn] Error getting item: %v\n", err)
		return fmt.Errorf("item not found: %w", err)
	}

	fmt.Printf("[ProcessReturn] Item found - Title: %s, Current Available: %d\n", item.Title, item.AvailableQuantity)

	// Update available quantity (add back good condition items)
	oldAvailable := item.AvailableQuantity
	item.AvailableQuantity += goodQuantity

	fmt.Printf("[ProcessReturn] Updating item - Old Available: %d, Adding: %d, New Available: %d\n",
		oldAvailable, goodQuantity, item.AvailableQuantity)

	// Update item in database
	err = s.itemRepo.Update(item)
	if err != nil {
		fmt.Printf("[ProcessReturn] Error updating item: %v\n", err)
		return fmt.Errorf("failed to update item inventory: %w", err)
	}

	// Update order status to "returned"
	order.Status = "returned"
	err = s.orderRepo.Update(order)
	if err != nil {
		fmt.Printf("[ProcessReturn] Error updating order: %v\n", err)
		return fmt.Errorf("failed to update order status: %w", err)
	}

	fmt.Printf("[ProcessReturn] Successfully processed return\n")
	return nil
}
