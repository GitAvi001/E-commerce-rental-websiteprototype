package events


import "time"

// EventType represents the type of event
type EventType string

const (
	EventTypeOrderCreated   EventType = "order.created"
	EventTypeOrderAccepted  EventType = "order.accepted"
	EventTypeOrderCancelled EventType = "order.cancelled"
)

// Event is the base event structure
type Event struct {
	ID        string                 `json:"id"`
	Type      EventType              `json:"type"`
	Timestamp time.Time              `json:"timestamp"`
	Data      map[string]interface{} `json:"data"`
}

// OrderCreatedEvent is published when a new order is created
type OrderCreatedEvent struct {
	OrderID        string   `json:"orderId"`
	CustomerID     string   `json:"customerId"`
	CustomerName   string   `json:"customerName"`
	CustomerEmail  string   `json:"customerEmail"`
	ItemIDs        []string `json:"itemIds"`
	ItemNames      []string `json:"itemNames"`
	ItemCategories []string `json:"itemCategories"`
	Quantity       int      `json:"quantity"`
	StartDate      string   `json:"startDate"`
	EndDate        string   `json:"endDate"`
	PickupAddress  string   `json:"pickupAddress"`
	DropoffAddress string   `json:"dropoffAddress"`
	RentalFee      float64  `json:"rentalFee"`
	DeliveryFees   float64  `json:"deliveryFees"`
	PlatformFee    float64  `json:"platformFee"`
	TotalPrice     float64  `json:"totalPrice"`
	RentalDays     int      `json:"rentalDays"`
	CreatedAt      string   `json:"createdAt"`
}

// OrderAcceptedEvent is published when a partner accepts an order
type OrderAcceptedEvent struct {
	OrderID        string  `json:"orderId"`
	CustomerID     string  `json:"customerId"`
	CustomerName   string  `json:"customerName"`
	CustomerEmail  string  `json:"customerEmail"`
	PartnerID      string  `json:"partnerId"`
	PartnerName    string  `json:"partnerName"`
	PartnerEmail   string  `json:"partnerEmail"`
	ItemID         string  `json:"itemId"`
	ItemName       string  `json:"itemName"`
	Quantity       int     `json:"quantity"`
	StartDate      string  `json:"startDate"`
	EndDate        string  `json:"endDate"`
	PickupAddress  string  `json:"pickupAddress"`
	DropoffAddress string  `json:"dropoffAddress"`
	TotalPrice     float64 `json:"totalPrice"`
	AcceptedAt     string  `json:"acceptedAt"`
}

// OrderCancelledEvent is published when an order is cancelled
type OrderCancelledEvent struct {
	OrderID       string  `json:"orderId"`
	CustomerID    string  `json:"customerId"`
	CustomerName  string  `json:"customerName"`
	CustomerEmail string  `json:"customerEmail"`
	ItemID        string  `json:"itemId"`
	ItemName      string  `json:"itemName"`
	Quantity      int     `json:"quantity"`
	StartDate     string  `json:"startDate"`
	EndDate       string  `json:"endDate"`
	TotalPrice    float64 `json:"totalPrice"`
	Reason        string  `json:"reason"`
	CancelledBy   string  `json:"cancelledBy"` // "customer" or "partner"
	CancelledAt   string  `json:"cancelledAt"`
}
