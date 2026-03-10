package models

// User represents a user in the system (Customer or Partner)
type User struct {
	ID       string `json:"id"`
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"-"` // Never expose password in JSON
	Address  string `json:"address,omitempty"`
	City     string `json:"city,omitempty"`
	Role     string `json:"role"` // "customer" or "partner"
}

// Item represents a rental product
type Item struct {
	ID                  string      `json:"id"`
	Title               string      `json:"title"`
	Description         string      `json:"description"`
	Quantity            int         `json:"quantity"`
	AvailableQuantity   int         `json:"availableQuantity"` // Current available quantity
	Ratings             float64     `json:"ratings"`
	Category            string      `json:"category"`
	PricePerDay         float64     `json:"pricePerDay"`
	PricePerHour        float64     `json:"pricePerHour"`  // Hourly rental rate
	PurchasePrice       float64     `json:"purchasePrice"` // Original purchase price of the item
	ImageURL            string      `json:"imageUrl,omitempty"`
	Image               string      `json:"image,omitempty"` // Alternative image field
	Location            string      `json:"location,omitempty"`
	PartnerID           string      `json:"partnerId"`            // Partner who owns this item
	TotalOrders         int         `json:"totalOrders"`          // Total number of orders placed for this item
	SKU                 string      `json:"sku,omitempty"`        // Stock Keeping Unit (e.g., STR00004)
	DamageWaiverApplied bool        `json:"damageWaiverApplied"`  // Whether damage waiver is available
	DamageWaiverFees    float64     `json:"damageWaiverFees"`     // Damage waiver fees if applied
	Warehouses          []Warehouse `json:"warehouses,omitempty"` // Available warehouses for this item
}

// Warehouse represents a storage location for items
type Warehouse struct {
	ID      string `json:"id"`
	Address string `json:"address"`
}

// Order represents a rental order
type Order struct {
	ID                  string    `json:"id"`
	ItemID              string    `json:"itemId"`
	Quantity            int       `json:"quantity"`
	DateRange           DateRange `json:"dateRange"`
	CustomerID          string    `json:"customerId"`
	PartnerID           string    `json:"partnerId"`          // Partner who owns the item
	Status              string    `json:"status"`             // "pending", "confirmed", "cancelled"
	RentalFee           float64   `json:"rentalFee"`          // Base rental cost (days × daily rate × quantity)
	DeliveryDropoffFee  float64   `json:"deliveryDropoffFee"` // Drop-off delivery fee based on location
	DeliveryPickupFee   float64   `json:"deliveryPickupFee"`  // Pickup delivery fee based on location
	PlatformFee         float64   `json:"platformFee"`        // Platform service fee (percentage of rental)
	TotalPrice          float64   `json:"totalPrice"`         // Sum of all fees
	PickupAddress       string    `json:"pickupAddress"`      // Customer's address for pickup
	DropoffAddress      string    `json:"dropoffAddress"`     // Customer's address for dropoff
	PickupCity          string    `json:"pickupCity"`         // Extracted city for delivery fee calculation
	DropoffCity         string    `json:"dropoffCity"`        // Extracted city for delivery fee calculation
	CreatedAt           string    `json:"createdAt"`
	DamageWaiverApplied bool      `json:"damageWaiverApplied"`  // Whether customer opted for damage waiver
	AdminNotes          string    `json:"adminNotes,omitempty"` // Notes from admin
}

// DateRange represents the rental period
type DateRange struct {
	StartDate string `json:"startDate"`
	EndDate   string `json:"endDate"`
}

// Partner represents a partner who provides items
type Partner struct {
	ID       string   `json:"id"`
	Items    []string `json:"items"`
	Quantity int      `json:"quantity"`
	City     string   `json:"city"`
}

// LoginRequest represents login credentials
type LoginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

// AuthResponse represents authentication response
type AuthResponse struct {
	Token string `json:"token"`
	User  User   `json:"user"`
}

// CreateOrderRequest represents order creation request
type CreateOrderRequest struct {
	ItemID         string    `json:"itemId" binding:"required"`
	Quantity       int       `json:"quantity" binding:"required,min=1"`
	DateRange      DateRange `json:"dateRange" binding:"required"`
	PickupAddress  string    `json:"pickupAddress" binding:"required"`
	DropoffAddress string    `json:"dropoffAddress" binding:"required"`
}
