package models

// EmailType represents the type of email to send
type EmailType string

const (
	EmailTypeOrderPending   EmailType = "order.pending"
	EmailTypeOrderAccepted  EmailType = "order.accepted"
	EmailTypeOrderCancelled EmailType = "order.cancelled"
)

// EmailRequest represents a request to send an email
type EmailRequest struct {
	Type      EmailType              `json:"type"`
	Recipient string                 `json:"recipient"`
	Subject   string                 `json:"subject"`
	Data      map[string]interface{} `json:"data"`
}

// OrderPendingEmailData contains data for order pending confirmation email
type OrderPendingEmailData struct {
	CustomerName       string        `json:"customerName"`
	CustomerEmail      string        `json:"customerEmail"`
	ReservationNumber  string        `json:"reservationNumber"`
	Items              []ItemDisplay `json:"items"`
	DeliveryLocation   string        `json:"deliveryLocation"`
	DropOffDate        string        `json:"dropOffDate"`
	DropOffTime        string        `json:"dropOffTime"`
	PickupDate         string        `json:"pickupDate"`
	PickupTime         string        `json:"pickupTime"`
	RentalDays         int           `json:"rentalDays"`
	RentalFee          string        `json:"rentalFee"`
	DeliveryDropoffFee string        `json:"deliveryDropoffFee"`
	DeliveryPickupFee  string        `json:"deliveryPickupFee"`
	PlatformFee        string        `json:"platformFee"`
	TotalAmount        string        `json:"totalAmount"`
}

// ItemDisplay represents an item with icon for display
type ItemDisplay struct {
	Icon     string `json:"icon"`
	Name     string `json:"name"`
	Quantity int    `json:"quantity"`
}

// OrderAcceptedEmailData contains data for order accepted confirmation email
type OrderAcceptedEmailData struct {
	CustomerName     string `json:"customerName"`
	ReservationID    string `json:"reservationID"`
	ItemName         string `json:"itemName"`
	Quantity         int    `json:"quantity"`
	DeliveryLocation string `json:"deliveryLocation"`
	DropOffDate      string `json:"dropOffDate"`
	DropOffTime      string `json:"dropOffTime"`
	PickupDate       string `json:"pickupDate"`
	PickupTime       string `json:"pickupTime"`
	TotalAmount      string `json:"totalAmount"`
	OrderDate        string `json:"orderDate"`
}

// PartnerNotificationData contains data for partner order notification
type PartnerNotificationData struct {
	PartnerName    string `json:"partnerName"`
	ReservationID  string `json:"reservationID"`
	ItemName       string `json:"itemName"`
	Quantity       int    `json:"quantity"`
	CustomerName   string `json:"customerName"`
	CustomerEmail  string `json:"customerEmail"`
	CustomerPhone  string `json:"customerPhone"`
	PickupAddress  string `json:"pickupAddress"`
	DropoffAddress string `json:"dropoffAddress"`
	DropOffDate    string `json:"dropOffDate"`
	DropOffTime    string `json:"dropOffTime"`
	PickupDate     string `json:"pickupDate"`
	PickupTime     string `json:"pickupTime"`
	TotalAmount    string `json:"totalAmount"`
	OrderDate      string `json:"orderDate"`
}

// OrderCancelledEmailData contains data for order cancellation email
type OrderCancelledEmailData struct {
	CustomerName     string `json:"customerName"`
	ReservationID    string `json:"reservationID"`
	ItemName         string `json:"itemName"`
	Quantity         int    `json:"quantity"`
	DeliveryLocation string `json:"deliveryLocation"`
	DropOffDate      string `json:"dropOffDate"`
	DropOffTime      string `json:"dropOffTime"`
	PickupDate       string `json:"pickupDate"`
	PickupTime       string `json:"pickupTime"`
	TotalAmount      string `json:"totalAmount"`
	OrderDate        string `json:"orderDate"`
	Reason           string `json:"reason"`
}
