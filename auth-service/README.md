# Authentication Microservice

A standalone authentication service implementing JWT-based authentication for the COG Rental platform.

## Features

- JWT token generation and validation
- User authentication (Customer, Partner, Admin)
- Token refresh mechanism
- RESTful API endpoints
- Client library for service integration
- Health check endpoint

## Architecture

This service follows **Clean Architecture** principles:

```
Handler Layer (HTTP)
    ↓
Service Layer (Business Logic)
    ↓
Repository Layer (Data Access)
```

### Preserved User Credentials

| Role     | Email                              | Password   |
|----------|-------------------------------------|------------|
| Customer | customer@example.test               | changeMe!123  |
| Partner  | partner@example.test                | changeMe!123  |
| Admin    | admin@example.test                  | changeMe!123  |

## Quick Start

### Prerequisites

- Go 1.21 or higher
- Git

### Installation

```bash
# Clone the repository (if not already cloned)
git clone <repo-url>
cd Proto-type-acrhitectural-pattern/auth-service

# Download dependencies
go mod download

# Run the service
go run cmd/auth-service/main.go
```

The service will start on port **8081** by default.

### Using Environment Variables

```bash
# Custom port
AUTH_PORT=9000 go run cmd/auth-service/main.go

# Custom JWT secret
JWT_SECRET=my-super-secret-key go run cmd/auth-service/main.go

# Both
AUTH_PORT=9000 JWT_SECRET=my-secret go run cmd/auth-service/main.go
```

## API Endpoints

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "customer@example.test",
  "password": "changeMe!123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "customer-001",
    "name": "Customer User",
    "email": "customer@example.test",
    "address": "123 Main St",
    "city": "Orlando",
    "role": "customer"
  }
}
```

### Validate Token
```http
POST /api/auth/validate
Content-Type: application/json

{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:**
```json
{
  "valid": true,
  "user": {
    "id": "customer-001",
    "name": "Customer User",
    "email": "customer@example.test",
    "role": "customer"
  }
}
```

### Refresh Token
```http
POST /api/auth/refresh
Content-Type: application/json

{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "customer-001",
    "name": "Customer User",
    "email": "customer@example.test",
    "role": "customer"
  }
}
```

### Logout
```http
POST /api/auth/logout
```

**Response:**
```json
{
  "message": "Logged out successfully"
}
```

### Health Check
```http
GET /health
```

**Response:**
```json
{
  "status": "healthy",
  "service": "Authentication Service",
  "version": "1.0.0"
}
```

## Using the Client Library

Other services can use the auth client to validate tokens:

```go
import (
    authclient "github.com/cog-rental/auth-service/pkg/client"
)

// Create auth client
authClient := authclient.NewAuthClient("http://localhost:8081")

// Validate token
user, err := authClient.ValidateToken(tokenString)
if err != nil {
    // Token invalid
    return err
}

// Use user information
fmt.Printf("User ID: %s, Role: %s\n", user.ID, user.Role)
```

## Project Structure

```
auth-service/
├── cmd/
│   └── auth-service/
│       └── main.go              # Application entry point
├── internal/
│   ├── models/
│   │   └── user.go              # Domain models
│   ├── repository/
│   │   └── user_repository.go   # Data access layer
│   ├── service/
│   │   └── auth_service.go      # Business logic
│   └── handler/
│       └── auth_handler.go      # HTTP handlers
├── pkg/
│   └── client/
│       └── auth_client.go       # Client library
├── go.mod
└── README.md
```

## Development

### Building

```bash
go build -o auth-service cmd/auth-service/main.go
```

### Running

```bash
./auth-service
```

### Testing

```bash
# Test login
curl -X POST http://localhost:8081/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"customer@example.test","password":"changeMe!123"}'

# Test validation
curl -X POST http://localhost:8081/api/auth/validate \
  -H "Content-Type: application/json" \
  -d '{"token":"YOUR_TOKEN_HERE"}'

# Health check
curl http://localhost:8081/health
```

## Configuration

| Environment Variable | Default | Description |
|---------------------|---------|-------------|
| AUTH_PORT | 8081 | Port for the service |
| JWT_SECRET | your-secret-key-change-in-production | Secret for JWT signing |

## Security Considerations

1. **JWT Secret:** Change the default JWT secret in production
2. **HTTPS:** Use TLS in production environments
3. **Rate Limiting:** Add rate limiting to prevent brute force attacks
4. **Password Storage:** Passwords are hashed using bcrypt
5. **Token Expiry:** Tokens expire after 7 days

## Production Deployment

### Docker (Future)

```dockerfile
FROM golang:1.21-alpine AS builder
WORKDIR /app
COPY . .
RUN go build -o auth-service cmd/auth-service/main.go

FROM alpine:latest
WORKDIR /app
COPY --from=builder /app/auth-service .
EXPOSE 8081
CMD ["./auth-service"]
```

### Kubernetes (Future)

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: auth-service
spec:
  replicas: 3
  template:
    spec:
      containers:
      - name: auth-service
        image: auth-service:latest
        ports:
        - containerPort: 8081
        env:
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: auth-secrets
              key: jwt-secret
```

## Benefits

- **Independent Scaling:** Scale auth separately from business logic
- **Security Isolation:** Authentication logic in dedicated service
- **Team Ownership:** Security team owns this service
- **Faster Updates:** Deploy auth updates independently
- **Better Testing:** Test authentication in isolation

## License

Part of the COG Rental Platform prototype.
