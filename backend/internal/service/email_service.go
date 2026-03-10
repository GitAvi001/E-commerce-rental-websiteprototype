package service

import (
	"bytes"
	"fmt"
	"html/template"
	"net/smtp"
	"strings"
	"time"

	"github.com/cog-rental/backend/internal/models"
)

type EmailService struct {
	smtpHost     string
	smtpPort     string
	smtpUsername string
	smtpPassword string
	fromEmail    string
	mockMode     bool // For development/testing
}

func NewEmailService() *EmailService {
	// Using Gmail SMTP - in production, use environment variables
	// IMPORTANT: You need to generate a Gmail App Password to send real emails
	// Steps to generate App Password:
	// 1. Go to https://myaccount.google.com/security
	// 2. Enable 2-Factor Authentication if not already enabled
	// 3. Search for "App Passwords" in the search bar
	// 4. Generate a new App Password for "Mail"
	// 5. Replace "YOUR_APP_PASSWORD_HERE" below with the generated 16-character password
	return &EmailService{
		smtpHost:     "smtp.gmail.com",
		smtpPort:     "587",
		smtpUsername: "avindutest001@gmail.com",
		smtpPassword: "imajjverxcrjzuvx", // Replace with Gmail App Password (16 characters, no spaces)
		fromEmail:    "avindutest001@gmail.com",
		mockMode:     false, // Set to false to send real emails
	}
}

type OrderConfirmationData struct {
	CustomerName     string
	ReservationID    string
	ItemName         string
	Quantity         int
	DeliveryLocation string
	DropOffDate      string
	DropOffTime      string
	PickupDate       string
	PickupTime       string
	TotalAmount      string
	OrderDate        string
}

// formatDate converts date string from "2006-01-02" format to "Feb 17, 2026" format
func formatDate(dateStr string) string {
	t, err := time.Parse("2006-01-02", dateStr)
	if err != nil {
		return dateStr // Return original if parsing fails
	}
	return t.Format("Jan 02, 2006")
}

// SendOrderPendingConfirmation sends email when order is created and pending partner acceptance
func (s *EmailService) SendOrderPendingConfirmation(user *models.User, order *models.Order, items []models.Item) error {
	// Generate reservation number (using order ID with prefix)
	reservationNumber := fmt.Sprintf("#134%s", order.ID[len(order.ID)-4:])

	// Format dates and times
	dropOffDate := formatDate(order.DateRange.StartDate)
	pickupDate := formatDate(order.DateRange.EndDate)
	dropOffTime := "Flexible"           // Can be extracted from order if stored
	pickupTime := "10:00 am - 11:00 am" // Can be extracted from order if stored

	// Calculate rental days
	rentalDays := calculateDays(order.DateRange.StartDate, order.DateRange.EndDate)

	// Prepare items with icons
	type ItemDisplay struct {
		Icon     string
		Name     string
		Quantity int
	}

	itemsDisplay := []ItemDisplay{}
	for _, item := range items {
		icon := "📦" // Default icon
		// Map item categories to emojis
		if item.Category == "Scooters" {
			icon = "🛴"
		} else if item.Category == "Wheelchairs" {
			icon = "♿"
		} else if item.Category == "Strollers" {
			icon = "👶"
		}

		itemsDisplay = append(itemsDisplay, ItemDisplay{
			Icon:     icon,
			Name:     item.Title,
			Quantity: 1, // Assuming quantity 1 for now
		})
	}

	// Prepare email data matching the HTML template
	data := struct {
		CustomerName       string
		CustomerEmail      string
		ReservationNumber  string
		Items              []ItemDisplay
		DeliveryLocation   string
		DropOffDate        string
		DropOffTime        string
		PickupDate         string
		PickupTime         string
		RentalDays         int
		RentalFee          string
		DeliveryDropoffFee string
		DeliveryPickupFee  string
		PlatformFee        string
		TotalAmount        string
	}{
		CustomerName:       user.Name,
		CustomerEmail:      user.Email,
		ReservationNumber:  reservationNumber,
		Items:              itemsDisplay,
		DeliveryLocation:   order.DropoffAddress, // Using dropoff address as delivery location
		DropOffDate:        dropOffDate,
		DropOffTime:        dropOffTime,
		PickupDate:         pickupDate,
		PickupTime:         pickupTime,
		RentalDays:         rentalDays,
		RentalFee:          fmt.Sprintf("%.2f", order.RentalFee),
		DeliveryDropoffFee: fmt.Sprintf("%.2f", order.DeliveryDropoffFee),
		DeliveryPickupFee:  fmt.Sprintf("%.2f", order.DeliveryPickupFee),
		PlatformFee:        fmt.Sprintf("%.2f", order.PlatformFee),
		TotalAmount:        fmt.Sprintf("%.2f", order.TotalPrice),
	}

	// Generate email HTML
	emailBody, err := s.generatePendingConfirmationHTML(data)
	if err != nil {
		return fmt.Errorf("failed to generate pending confirmation email: %w", err)
	}

	// Send email
	subject := "Order Pending Confirmation - Cloud of Goods"
	return s.sendEmail(user.Email, subject, emailBody)
}

func (s *EmailService) SendOrderAcceptedConfirmation(user *models.User, order *models.Order, item *models.Item) error {
	// Prepare email data
	data := OrderConfirmationData{
		CustomerName:     user.Name,
		ReservationID:    fmt.Sprintf("#%s", order.ID),
		ItemName:         item.Title,
		Quantity:         order.Quantity,
		DeliveryLocation: "Orlando, FL, USA", // This should come from order data
		DropOffDate:      order.DateRange.StartDate,
		DropOffTime:      "08:00 am - 10:00 am",
		PickupDate:       order.DateRange.EndDate,
		PickupTime:       "12:00 pm - 02:00 pm",
		TotalAmount:      fmt.Sprintf("$%.2f", float64(order.Quantity)*item.PricePerDay*float64(calculateDays(order.DateRange.StartDate, order.DateRange.EndDate))),
		OrderDate:        time.Now().Format("Jan 02, 2006"),
	}

	// Generate email HTML
	emailBody, err := s.generateAcceptedConfirmationHTML(data)
	if err != nil {
		return fmt.Errorf("failed to generate email: %w", err)
	}

	// Send email to CUSTOMER
	return s.sendEmail(user.Email, "Order Confirmed - Cloud of Goods", emailBody)
}

type PartnerOrderNotificationData struct {
	PartnerName    string
	ReservationID  string
	ItemName       string
	Quantity       int
	CustomerName   string
	CustomerEmail  string
	CustomerPhone  string
	PickupAddress  string
	DropoffAddress string
	DropOffDate    string
	DropOffTime    string
	PickupDate     string
	PickupTime     string
	TotalAmount    string
	OrderDate      string
}

func (s *EmailService) SendOrderAcceptedToPartner(partner *models.User, customer *models.User, order *models.Order, item *models.Item) error {
	// Prepare email data for partner
	data := PartnerOrderNotificationData{
		PartnerName:    partner.Name,
		ReservationID:  fmt.Sprintf("#%s", order.ID),
		ItemName:       item.Title,
		Quantity:       order.Quantity,
		CustomerName:   customer.Name,
		CustomerEmail:  customer.Email,
		CustomerPhone:  "N/A", // Add phone to User model if needed
		PickupAddress:  order.PickupAddress,
		DropoffAddress: order.DropoffAddress,
		DropOffDate:    order.DateRange.StartDate,
		DropOffTime:    "08:00 am - 10:00 am",
		PickupDate:     order.DateRange.EndDate,
		PickupTime:     "12:00 pm - 02:00 pm",
		TotalAmount:    fmt.Sprintf("$%.2f", float64(order.Quantity)*item.PricePerDay*float64(calculateDays(order.DateRange.StartDate, order.DateRange.EndDate))),
		OrderDate:      time.Now().Format("Jan 02, 2006"),
	}

	// Generate email HTML
	emailBody, err := s.generatePartnerNotificationHTML(data)
	if err != nil {
		return fmt.Errorf("failed to generate partner email: %w", err)
	}

	// Send email to PARTNER
	return s.sendEmail(partner.Email, "You've Accepted Order "+data.ReservationID+" - Cloud of Goods", emailBody)
}

func (s *EmailService) SendOrderCancellationNotification(user *models.User, order *models.Order, item *models.Item, reason string) error {
	// Prepare email data
	data := OrderConfirmationData{
		CustomerName:     user.Name,
		ReservationID:    fmt.Sprintf("#%s", order.ID),
		ItemName:         item.Title,
		Quantity:         order.Quantity,
		DeliveryLocation: "Orlando, FL, USA",
		DropOffDate:      order.DateRange.StartDate,
		DropOffTime:      "08:00 am - 10:00 am",
		PickupDate:       order.DateRange.EndDate,
		PickupTime:       "12:00 pm - 02:00 pm",
		TotalAmount:      fmt.Sprintf("$%.2f", float64(order.Quantity)*item.PricePerDay*float64(calculateDays(order.DateRange.StartDate, order.DateRange.EndDate))),
		OrderDate:        time.Now().Format("Jan 02, 2006"),
	}

	// Generate email HTML
	emailBody, err := s.generateCancellationEmailHTML(data, reason)
	if err != nil {
		return fmt.Errorf("failed to generate cancellation email: %w", err)
	}

	// Send email to CUSTOMER
	return s.sendEmail(user.Email, "Your order with Cloud of Goods has been canceled "+data.ReservationID, emailBody)
}

func (s *EmailService) generateCancellationEmailHTML(data OrderConfirmationData, reason string) (string, error) {
	tmpl := `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .header h1 { margin: 0; font-size: 28px; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-radius: 0 0 8px 8px; }
        .alert-box { background: #fef2f2; border-left: 4px solid #ef4444; padding: 16px; margin: 20px 0; border-radius: 4px; }
        .alert-box p { margin: 0; color: #991b1b; }
        .item-box { display: flex; align-items: center; background: #f9fafb; padding: 15px; border-radius: 8px; margin: 20px 0; }
        .item-image { width: 60px; height: 60px; background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 30px; margin-right: 15px; }
        .item-details { flex: 1; }
        .item-name { font-weight: bold; font-size: 16px; margin: 0; }
        .item-qty { color: #6b7280; font-size: 14px; margin: 5px 0 0 0; }
        .details-section { margin: 20px 0; }
        .details-section h3 { font-size: 16px; color: #1f2937; margin-bottom: 10px; }
        .browse-section { background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; }
        .browse-section h3 { margin-top: 0; color: #1f2937; }
        .product-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-top: 15px; }
        .product-item { background: white; padding: 10px; border-radius: 8px; text-align: center; }
        .product-item img { width: 60px; height: 60px; object-fit: contain; margin-bottom: 5px; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; border-top: 1px solid #e5e7eb; margin-top: 30px; }
        .link { color: #2563eb; text-decoration: none; }
        .link:hover { text-decoration: underline; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Cloud ☁️ of Goods</h1>
        </div>
        
        <div class="content">
            <h2>Hi {{.CustomerName}},</h2>
            
            <div class="alert-box">
                <p><strong>Sorry to hear you had to cancel the order, but we understand things happen. Your order (#{{.ReservationID}}) has been cancelled successfully.</strong></p>
            </div>

            <p>If you have any questions, please contact Cloud of Goods customer happiness team by responding to this email.</p>
            
            <p>We hope to travel with you in the future!</p>
            
            <p>Best Regards!<br>
            — Cloud of Goods Team</p>
            
            <p><strong>Rent anything:</strong> <a href="https://cloudofgoods.com" class="link">cloudofgoods.com</a></p>
            
            <div class="browse-section">
                <h3>Browse Cloud of Goods</h3>
                <p style="color: #6b7280; font-size: 14px; margin-bottom: 10px;">Check out our most popular rentals</p>
                
                <div style="display: flex; justify-content: space-around; flex-wrap: wrap; gap: 15px; margin-top: 15px;">
                    <div style="text-align: center;">
                        <div style="width: 80px; height: 80px; background: #f3f4f6; border-radius: 8px; margin: 0 auto 8px; display: flex; align-items: center; justify-content: center; font-size: 40px;">
                            🛴
                        </div>
                        <p style="margin: 0; font-size: 12px; color: #6b7280;">Scooters</p>
                    </div>
                    <div style="text-align: center;">
                        <div style="width: 80px; height: 80px; background: #f3f4f6; border-radius: 8px; margin: 0 auto 8px; display: flex; align-items: center; justify-content: center; font-size: 40px;">
                            ♿
                        </div>
                        <p style="margin: 0; font-size: 12px; color: #6b7280;">Wheelchairs</p>
                    </div>
                    <div style="text-align: center;">
                        <div style="width: 80px; height: 80px; background: #f3f4f6; border-radius: 8px; margin: 0 auto 8px; display: flex; align-items: center; justify-content: center; font-size: 40px;">
                            👶
                        </div>
                        <p style="margin: 0; font-size: 12px; color: #6b7280;">Strollers</p>
                    </div>
                    <div style="text-align: center;">
                        <div style="width: 80px; height: 80px; background: #f3f4f6; border-radius: 8px; margin: 0 auto 8px; display: flex; align-items: center; justify-content: center; font-size: 40px;">
                            🎉
                        </div>
                        <p style="margin: 0; font-size: 12px; color: #6b7280;">Party</p>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="footer">
            <p>© 2026 Cloud of Goods Team</p>
            <p style="margin-top: 10px;">
                <a href="#" class="link">Billing</a> | 
                <a href="#" class="link">Help/FAQs</a> | 
                <a href="#" class="link">Policies</a> | 
                <a href="#" class="link">Cancellations & Returns</a> | 
                <a href="#" class="link">Terms</a> | 
                <a href="#" class="link">Contact</a> | 
                <a href="#" class="link">Careers</a>
            </p>
            <p style="margin-top: 10px; font-size: 12px; color: #9ca3af;">
                Email sent to: {{.CustomerName}}<br>
                Call toll free at: 800-796-0420
            </p>
        </div>
    </div>
</body>
</html>
`

	t, err := template.New("cancellationEmail").Parse(tmpl)
	if err != nil {
		return "", err
	}

	var buf bytes.Buffer
	if err := t.Execute(&buf, data); err != nil {
		return "", err
	}

	return buf.String(), nil
}

func (s *EmailService) generateAcceptedConfirmationHTML(data OrderConfirmationData) (string, error) {
	tmpl := `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .header h1 { margin: 0; font-size: 28px; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-radius: 0 0 8px 8px; }
        .reservation-badge { background: #2563eb; color: white; padding: 8px 16px; border-radius: 6px; display: inline-block; font-weight: bold; margin: 20px 0; }
        .item-box { display: flex; align-items: center; background: #f9fafb; padding: 15px; border-radius: 8px; margin: 20px 0; }
        .item-image { width: 60px; height: 60px; background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 30px; margin-right: 15px; }
        .item-details { flex: 1; }
        .item-name { font-weight: bold; font-size: 16px; margin: 0; }
        .item-qty { color: #6b7280; font-size: 14px; margin: 5px 0 0 0; }
        .details-section { margin: 20px 0; }
        .details-section h3 { font-size: 16px; color: #1f2937; margin-bottom: 10px; }
        .details-row { display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid #e5e7eb; }
        .details-label { color: #6b7280; font-weight: 500; }
        .details-value { font-weight: 600; text-align: right; }
        .total-section { background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .total-row { display: flex; justify-content: space-between; align-items: center; flex-wrap: nowrap; }
        .total-label { font-weight: bold; font-size: 16px; color: #1f2937; }
        .total-amount { font-size: 28px; font-weight: bold; color: #2563eb; white-space: nowrap; }
        .app-section { background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 20px; margin: 20px 0; }
        .app-section h3 { margin-top: 0; color: #1e40af; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
        .button { display: inline-block; background: #2563eb; color: #ffffff !important; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; font-weight: 600; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Cloud ☁️ of Goods</h1>
        </div>
        
        <div class="content">
            <h2>Hi {{.CustomerName}},</h2>
            <p><strong>Great news!</strong> Your order has been <strong>confirmed</strong> by our delivery partner and is ready for delivery!</p>
            
            <div class="reservation-badge">
                Reservation {{.ReservationID}} ✅
            </div>
            
            <div class="item-box">
                <div class="item-image">📦</div>
                <div class="item-details">
                    <p class="item-name">{{.ItemName}}</p>
                    <p class="item-qty">Qty: {{.Quantity}}</p>
                </div>
            </div>
            
            <div class="details-section">
                <h3>Delivery</h3>
                <div class="details-row">
                    <span class="details-label">Location</span>
                    <span class="details-value">{{.DeliveryLocation}}</span>
                </div>
            </div>
            
            <div class="details-section">
                <h3>Drop-off</h3>
                <div class="details-row">
                    <span class="details-label">Date</span>
                    <span class="details-value">{{.DropOffDate}}</span>
                </div>
                <div class="details-row">
                    <span class="details-label">Time</span>
                    <span class="details-value">{{.DropOffTime}}</span>
                </div>
            </div>
            
            <div class="details-section">
                <h3>Pickup</h3>
                <div class="details-row">
                    <span class="details-label">Date</span>
                    <span class="details-value">{{.PickupDate}}</span>
                </div>
                <div class="details-row">
                    <span class="details-label">Time</span>
                    <span class="details-value">{{.PickupTime}}</span>
                </div>
            </div>
            
            <div class="total-section">
                <div class="total-row">
                    <span class="total-label">Total amount</span>
                    <span class="total-amount">{{.TotalAmount}}</span>
                </div>
            </div>
            
            <div class="app-section">
                <h3>✅ Order Confirmed!</h3>
                <p>Your delivery partner will contact you shortly with final details. Track your order status in real-time on our mobile app.</p>
                <a href="#" class="button">Download App</a>
            </div>
            
            <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
                If you have any questions, please contact our support team at support@cloudofgoods.com
            </p>
        </div>
        
        <div class="footer">
            <p>© 2026 Cloud of Goods. All rights reserved.</p>
            <p>This email was sent to {{.CustomerName}}</p>
        </div>
    </div>
</body>
</html>
`

	t, err := template.New("email").Parse(tmpl)
	if err != nil {
		return "", err
	}

	var buf bytes.Buffer
	if err := t.Execute(&buf, data); err != nil {
		return "", err
	}

	return buf.String(), nil
}

func (s *EmailService) generatePartnerNotificationHTML(data PartnerOrderNotificationData) (string, error) {
	tmpl := `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .header h1 { margin: 0; font-size: 28px; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-radius: 0 0 8px 8px; }
        .reservation-badge { background: #2563eb; color: white; padding: 8px 16px; border-radius: 6px; display: inline-block; font-weight: bold; margin: 20px 0; }
        .item-box { display: flex; align-items: center; background: #f9fafb; padding: 15px; border-radius: 8px; margin: 20px 0; }
        .item-image { width: 60px; height: 60px; background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 30px; margin-right: 15px; }
        .item-details { flex: 1; }
        .item-name { font-weight: bold; font-size: 16px; margin: 0; }
        .item-qty { color: #6b7280; font-size: 14px; margin: 5px 0 0 0; }
        .customer-section { background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 20px; margin: 20px 0; }
        .customer-section h3 { margin-top: 0; color: #1e40af; }
        .details-section { margin: 20px 0; }
        .details-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #e5e7eb; }
        .details-label { color: #6b7280; font-weight: 500; }
        .details-value { font-weight: 600; text-align: right; word-break: break-word; max-width: 60%; }
        .total-section { background: #f9fafb; padding: 15px; border-radius: 8px; margin: 20px 0; }
        .total-row { display: flex; justify-content: space-between; align-items: center; }
        .total-label { font-weight: bold; font-size: 16px; }
        .total-amount { font-size: 24px; font-weight: bold; color: #2563eb; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
        .highlight { background: #fef3c7; padding: 2px 6px; border-radius: 4px; }
        .footer a { color: #2563eb; text-decoration: none; margin: 0 5px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Cloud ☁️ of Goods</h1>
        </div>
        
        <div class="content">
            <h2>Hi {{.PartnerName}},</h2>
            <p>You have successfully <strong>accepted</strong> a new order! Please review the order details and customer information below.</p>
            
            <div class="reservation-badge">
                Order {{.ReservationID}} ✅
            </div>
            
            <div class="item-box">
                <div class="item-image">📦</div>
                <div class="item-details">
                    <p class="item-name">{{.ItemName}}</p>
                    <p class="item-qty">Qty: {{.Quantity}}</p>
                </div>
            </div>
            
            <div class="customer-section">
                <h3>👤 Customer Details</h3>
                <div class="details-row">
                    <span class="details-label">Name</span>
                    <span class="details-value">{{.CustomerName}}</span>
                </div>
                <div class="details-row">
                    <span class="details-label">Email</span>
                    <span class="details-value">{{.CustomerEmail}}</span>
                </div>
                <div class="details-row">
                    <span class="details-label">Phone</span>
                    <span class="details-value">{{.CustomerPhone}}</span>
                </div>
            </div>
            
            <div class="details-section">
                <h3>📍 Delivery Addresses</h3>
                <div class="details-row">
                    <span class="details-label">Pickup Address</span>
                    <span class="details-value">{{.PickupAddress}}</span>
                </div>
                <div class="details-row">
                    <span class="details-label">Dropoff Address</span>
                    <span class="details-value">{{.DropoffAddress}}</span>
                </div>
            </div>
            
            <div class="details-section">
                <h3>📅 Drop-off Schedule</h3>
                <div class="details-row">
                    <span class="details-label">Date</span>
                    <span class="details-value">{{.DropOffDate}}</span>
                </div>
                <div class="details-row">
                    <span class="details-label">Time</span>
                    <span class="details-value">{{.DropOffTime}}</span>
                </div>
            </div>
            
            <div class="details-section">
                <h3>📅 Pickup Schedule</h3>
                <div class="details-row">
                    <span class="details-label">Date</span>
                    <span class="details-value">{{.PickupDate}}</span>
                </div>
                <div class="details-row">
                    <span class="details-label">Time</span>
                    <span class="details-value">{{.PickupTime}}</span>
                </div>
            </div>
            
            <div class="total-section">
                <div class="total-row">
                    <span class="total-label">Your revenue potential</span>
                    <span class="total-amount">{{.TotalAmount}}</span>
                </div>
            </div>
            
            <p style="background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #fbbf24; margin: 20px 0;">
                <strong>⚠️ Next Steps:</strong> Please contact the customer at <span class="highlight">{{.CustomerEmail}}</span> to coordinate the delivery and pickup details. Make sure to confirm the exact timing and any special instructions.
            </p>
            
            <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
                If you have any questions or need to cancel this order, please contact our support team at <strong>support@cloudofgoods.com</strong> or reply directly to this email.
            </p>
        </div>
        
        <div class="footer">
            <p>© 2026 Cloud of Goods Team</p>
            <p>Best Regards,<br>Cloud of Goods</p>
            <p style="margin-top: 15px; font-size: 12px;">
                <a href="#">Billing</a> | <a href="#">Help/FAQs</a> | <a href="#">Policies</a> | <a href="#">Cancellations & Returns</a> | <a href="#">Terms</a> | <a href="#">Contact</a> | <a href="#">Careers</a>
            </p>
            <p style="font-size: 12px; color: #9ca3af;">
                Email sent to: {{.PartnerName}}<br>
                Call toll free at: 800-796-0420
            </p>
        </div>
    </div>
</body>
</html>
`

	t, err := template.New("partnerEmail").Parse(tmpl)
	if err != nil {
		return "", err
	}

	var buf bytes.Buffer
	if err := t.Execute(&buf, data); err != nil {
		return "", err
	}

	return buf.String(), nil
}

func (s *EmailService) generateEmailHTML(data OrderConfirmationData) (string, error) {
	tmpl := `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .header h1 { margin: 0; font-size: 28px; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; }
        .reservation-badge { background: #fbbf24; color: #000; padding: 8px 16px; border-radius: 6px; display: inline-block; font-weight: bold; margin: 20px 0; }
        .item-box { display: flex; align-items: center; background: #f9fafb; padding: 15px; border-radius: 8px; margin: 20px 0; }
        .item-image { width: 60px; height: 60px; background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 30px; margin-right: 15px; }
        .item-details { flex: 1; }
        .item-name { font-weight: bold; font-size: 16px; margin: 0; }
        .item-qty { color: #6b7280; font-size: 14px; margin: 5px 0 0 0; }
        .details-section { margin: 20px 0; }
        .details-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #e5e7eb; }
        .details-label { color: #6b7280; font-weight: 500; }
        .details-value { font-weight: 600; text-align: right; }
        .total-section { background: #f9fafb; padding: 15px; border-radius: 8px; margin: 20px 0; }
        .total-row { display: flex; justify-content: space-between; align-items: center; }
        .total-label { font-weight: bold; font-size: 16px; }
        .total-amount { font-size: 24px; font-weight: bold; color: #2563eb; }
        .app-section { background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 20px; margin: 20px 0; }
        .app-section h3 { margin-top: 0; color: #1e40af; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
        .button { display: inline-block; background: #2563eb; color: #ffffff !important; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; font-weight: 600; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Cloud☁️Goods</h1>
        </div>
        
        <div class="content">
            <h2>Hi {{.CustomerName}},</h2>
            <p>Thanks for placing your order with Cloud of Goods! We are currently matching it with a local delivery partner.</p>
            
            <div class="reservation-badge">
                Reservation {{.ReservationID}} 🚚
            </div>
            
            <div class="item-box">
                <div class="item-image">📦</div>
                <div class="item-details">
                    <p class="item-name">{{.ItemName}}</p>
                    <p class="item-qty">Qty: {{.Quantity}}</p>
                </div>
            </div>
            
            <div class="details-section">
                <h3>Delivery</h3>
                <div class="details-row">
                    <span class="details-label">Location</span>
                    <span class="details-value">{{.DeliveryLocation}}</span>
                </div>
            </div>
            
            <div class="details-section">
                <h3>Drop-off</h3>
                <div class="details-row">
                    <span class="details-label">Date</span>
                    <span class="details-value">{{.DropOffDate}}</span>
                </div>
                <div class="details-row">
                    <span class="details-label">Time</span>
                    <span class="details-value">{{.DropOffTime}}</span>
                </div>
            </div>
            
            <div class="details-section">
                <h3>Pickup</h3>
                <div class="details-row">
                    <span class="details-label">Date</span>
                    <span class="details-value">{{.PickupDate}}</span>
                </div>
                <div class="details-row">
                    <span class="details-label">Time</span>
                    <span class="details-value">{{.PickupTime}}</span>
                </div>
            </div>
            
            <div class="total-section">
                <div class="total-row">
                    <span class="total-label">Total amount</span>
                    <span class="total-amount">{{.TotalAmount}}</span>
                </div>
            </div>
            
            <div class="app-section">
                <h3>Continue on our app</h3>
                <p>Cloud of Goods mobile app is the best way to manage your order from this point onwards. Simply download the app, copy and paste the login code to continue your journey.</p>
                <a href="#" class="button">Download App</a>
            </div>
            
            <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
                If you have any questions, please contact our support team at support@cloudofgoods.com
            </p>
        </div>
        
        <div class="footer">
            <p>© 2026 Cloud of Goods. All rights reserved.</p>
            <p>This email was sent to {{.CustomerName}}</p>
        </div>
    </div>
</body>
</html>
`

	t, err := template.New("email").Parse(tmpl)
	if err != nil {
		return "", err
	}

	var buf bytes.Buffer
	if err := t.Execute(&buf, data); err != nil {
		return "", err
	}

	return buf.String(), nil
}

func (s *EmailService) generatePendingConfirmationHTML(data interface{}) (string, error) {
	tmpl := `
<!DOCTYPE html>
<html>
<head>
    <style>
        body {
            margin: 0;
            padding: 0;
            font-family: Arial, sans-serif;
            background-color: #f5f5f5;
        }
        .container {
            max-width: 600px;
            margin: 20px auto;
            background-color: white;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px 20px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 28px;
            font-weight: bold;
        }
        .content {
            padding: 30px 20px;
        }
        .greeting {
            font-size: 16px;
            color: #333;
            line-height: 1.6;
            margin-bottom: 20px;
        }
        .reservation-badge {
            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            text-align: center;
            margin: 20px 0;
            font-size: 24px;
            font-weight: bold;
        }
        .reservation-badge .icon {
            font-size: 30px;
            margin-right: 10px;
        }
        .section {
            margin: 20px 0;
            padding: 20px;
            background-color: #f9fafb;
            border-radius: 8px;
            border-left: 4px solid #667eea;
        }
        .section-title {
            font-weight: bold;
            color: #667eea;
            margin-bottom: 15px;
            font-size: 18px;
        }
        .item-box {
            background: white;
            padding: 15px;
            margin: 10px 0;
            border-radius: 8px;
            border: 1px solid #e5e7eb;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        .item-info {
            display: flex;
            align-items: center;
            gap: 15px;
        }
        .item-image {
            width: 60px;
            height: 60px;
            background: #f3f4f6;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 30px;
        }
        .item-details h3 {
            margin: 0 0 5px 0;
            font-size: 16px;
            color: #111827;
        }
        .item-details p {
            margin: 0;
            font-size: 14px;
            color: #6b7280;
        }
        .details-row {
            display: flex;
            justify-content: space-between;
            padding: 12px 0;
            border-bottom: 1px solid #e5e7eb;
        }
        .details-row:last-child {
            border-bottom: none;
        }
        .details-label {
            color: #6b7280;
            font-size: 14px;
        }
        .details-value {
            color: #111827;
            font-weight: 500;
            font-size: 14px;
            text-align: right;
        }
        .total-section {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px;
            text-align: center;
            margin-top: 20px;
            border-radius: 8px;
        }
        .total-label {
            font-size: 14px;
            margin-bottom: 5px;
        }
        .total-amount {
            font-size: 36px;
            font-weight: bold;
        }
        .footer {
            background-color: #f9fafb;
            padding: 20px;
            text-align: center;
            font-size: 14px;
            color: #6b7280;
            border-top: 1px solid #e5e7eb;
        }
        .footer a {
            color: #667eea;
            text-decoration: none;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>☁️ Cloud of Goods</h1>
        </div>
        
        <div class="content">
            <div class="greeting">
                <p>Hi {{.CustomerName}},</p>
                <p>Thanks for placing your order with Cloud of Goods! We are currently matching it with a local delivery partner.</p>
            </div>
            
            <div class="reservation-badge">
                <span class="icon">🚚</span>
                <span>{{.ReservationNumber}}</span>
            </div>
            
            <div class="section">
                <div class="section-title">📦 Items</div>
                {{range .Items}}
                <div class="item-box">
                    <div class="item-info">
                        <div class="item-image">{{.Icon}}</div>
                        <div class="item-details">
                            <h3>{{.Name}}</h3>
                            <p>Qty: {{.Quantity}}</p>
                        </div>
                    </div>
                </div>
                {{end}}
            </div>
            
            <div class="section">
                <div class="section-title">📍 Delivery Details</div>
                <div class="details-row">
                    <span class="details-label">Location</span>
                    <span class="details-value">{{.DeliveryLocation}}</span>
                </div>
                <div class="details-row">
                    <span class="details-label">Drop-off</span>
                    <span class="details-value">{{.DropOffDate}}<br/>{{.DropOffTime}}</span>
                </div>
                <div class="details-row">
                    <span class="details-label">Pickup</span>
                    <span class="details-value">{{.PickupDate}}<br/>{{.PickupTime}}</span>
                </div>
            </div>
            
            <div class="section">
                <div class="section-title">💰 Pricing Breakdown</div>
                <div class="details-row">
                    <span class="details-label">Rental Fee ({{.RentalDays}} days)</span>
                    <span class="details-value">${{.RentalFee}}</span>
                </div>
                <div class="details-row">
                    <span class="details-label">Delivery Drop-off Fee</span>
                    <span class="details-value">${{.DeliveryDropoffFee}}</span>
                </div>
                <div class="details-row">
                    <span class="details-label">Delivery Pickup Fee</span>
                    <span class="details-value">${{.DeliveryPickupFee}}</span>
                </div>
                <div class="details-row">
                    <span class="details-label">Platform Fee (3%)</span>
                    <span class="details-value">${{.PlatformFee}}</span>
                </div>
            </div>
            
            <div class="total-section">
                <div class="total-label">Total Amount</div>
                <div class="total-amount">${{.TotalAmount}}</div>
            </div>
        </div>
        
        <div class="footer">
            <p>© 2026 Cloud of Goods Team</p>
            <p style="margin-top: 10px;">
                <a href="#">Billing</a> | 
                <a href="#">Help/FAQs</a> | 
                <a href="#">Policies</a> | 
                <a href="#">Cancellations & Returns</a>
            </p>
            <p style="margin-top: 10px; font-size: 12px;">
                Email sent to: {{.CustomerEmail}}<br>
                Call toll free at: 800-796-0420
            </p>
        </div>
    </div>
</body>
</html>
`

	t, err := template.New("pendingConfirmationEmail").Parse(tmpl)
	if err != nil {
		return "", err
	}

	var buf bytes.Buffer
	if err := t.Execute(&buf, data); err != nil {
		return "", err
	}

	return buf.String(), nil
}

func (s *EmailService) sendEmail(to, subject, body string) error {
	// In mock mode, just log the email instead of sending
	if s.mockMode {
		fmt.Println("\n" + strings.Repeat("=", 80))
		fmt.Println("📧 EMAIL NOTIFICATION (Mock Mode)")
		fmt.Println(strings.Repeat("=", 80))
		fmt.Printf("From: %s\n", s.fromEmail)
		fmt.Printf("To: %s\n", to)
		fmt.Printf("Subject: %s\n", subject)
		fmt.Println(strings.Repeat("-", 80))
		fmt.Println("Email sent successfully in mock mode!")
		fmt.Println("To enable real emails, set mockMode=false and configure Gmail App Password")
		fmt.Println(strings.Repeat("=", 80) + "\n")
		return nil
	}

	// Real email sending (requires Gmail App Password)
	// Set up authentication
	auth := smtp.PlainAuth("", s.smtpUsername, s.smtpPassword, s.smtpHost)

	// Compose message
	msg := []byte(
		"From: " + s.fromEmail + "\r\n" +
			"To: " + to + "\r\n" +
			"Subject: " + subject + "\r\n" +
			"MIME-Version: 1.0\r\n" +
			"Content-Type: text/html; charset=UTF-8\r\n" +
			"\r\n" +
			body + "\r\n")

	// Send email
	err := smtp.SendMail(
		s.smtpHost+":"+s.smtpPort,
		auth,
		s.fromEmail,
		[]string{to},
		msg,
	)

	if err != nil {
		return fmt.Errorf("failed to send email: %w", err)
	}

	fmt.Printf("✓ Email sent successfully to %s\n", to)
	return nil
}

func calculateDays(startDate, endDate string) int {
	start, _ := time.Parse("2006-01-02", startDate)
	end, _ := time.Parse("2006-01-02", endDate)
	days := int(end.Sub(start).Hours() / 24)
	if days < 1 {
		return 1
	}
	return days
}
