# COG-Style E-commerce Rental Prototype

Simple prototype design for Cloud of Goods style E-commerce rental site.

## 🏗️ Architecture Overview

This application implements multiple architectural patterns across frontend and backend:

### Frontend (Next.js 14 + TypeScript)
- **Component-Based Architecture**
- **Service Layer Pattern** (API abstraction)
- **Context API** for state management
- **Feature-Based Organization**

### Backend (Go)
- **Layered Architecture** (Presentation, Business Logic, Data Access)
- **MVC Pattern** (Model-View-Controller)
- **Repository Pattern** (Data access abstraction)
- **Dependency Injection Pattern**
- **Service Layer Pattern**
- **Event-Driven Architecture** (foundation for future enhancements)

## 📁 Project Structure

```
Proto-type-acrhitectural-pattern/
├── frontend/               # Next.js Frontend
│   ├── src/
│   │   ├── app/           # Next.js App Router pages
│   │   │   ├── login/     # Login page
│   │   │   ├── home/      # Homepage with product listings
│   │   │   └── products/  # Product detail pages
│   │   ├── components/    # Reusable React components
│   │   ├── context/       # React Context (AuthContext)
│   │   ├── services/      # API service layer
│   │   └── types/         # TypeScript type definitions
│   └── package.json
│
├── backend/               # Go Backend
│   ├── cmd/
│   │   └── server/        # Application entry point
│   ├── internal/
│   │   ├── models/        # Domain models (entities)
│   │   ├── repository/    # Data access layer (Repository pattern)
│   │   ├── service/       # Business logic layer
│   │   ├── controller/    # HTTP handlers (MVC controllers)
│   │   └── middleware/    # HTTP middleware (auth, CORS)
│   └── go.mod
│
└── ARCHITECTURE.md        # Detailed architecture documentation
```

## 🚀 Getting Started

This section contains OS-specific setup steps and a complete guide to start the full prototype (auth, backend, frontend). Follow the OS section appropriate for your machine, then follow the "Start the prototype" steps.

### prerequisites with installation guidelines

The repository has three main components: `auth-service` (Go microservice), `backend` (Go), and `frontend` (Next.js + TypeScript). You will need:

- Go 1.21+ (for auth-service and backend)
- Node.js 18+ and npm (for frontend)

Following installation guides only for this prototype.

#### macOS (Intel / Apple Silicon)

1. Install Homebrew (if not installed):
  - https://brew.sh/
2. Install Go and Node.js:
  - brew install go
  - brew install node
3. Verify:
  - go version
  - node -v

#### Linux (Ubuntu / Debian)

1. Install Node.js and npm (NodeSource LTS recommended) and Go:
  - curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
  - sudo apt-get install -y nodejs
  - sudo apt-get install -y golang
2. Verify:
  - go version
  - node -v

#### Windows (WSL recommended)

Use WSL to avoid cross platform issues.

1. Install WSL2 and a Linux distribution (Ubuntu) from the Microsoft Store.
2. In the WSL shell, follow the Linux instructions above to install Go and Node.

---

### Prototype starting guide

1. Clone the repo and change into it:

```bash
git clone <repo-url>
cd COG-prototye
```

2. Install dependencies for all components:

```bash
# Auth service (Go)
cd auth-service && go mod download && cd ..

# Backend (Go)
cd backend && go mod download && cd ..

# Frontend (Next.js)
cd frontend && npm install && cd ..
```

3. Environment notes

- The auth service uses `AUTH_PORT` and `JWT_SECRET` env vars. Default auth port is `8081`.
- The backend in microservices mode expects `AUTH_SERVICE_URL` to point to the auth service (e.g. `http://localhost:8081`).
- Email sending is configured with a dummy `no-reply@example.test` and `mockMode` enabled by default; change configuration for real SMTP.

4. Run in microservices mode (recommended for exploring service boundaries)

Open three terminals (or use the `make dev` target) and run:

Terminal 1 — Auth service (default port 8081):

```bash
cd auth-service
go run cmd/auth-service/main.go
```

Terminal 2 — Backend (microservice mode, points at auth service):

```bash
cd backend
AUTH_SERVICE_URL=http://localhost:8081 go run cmd/server/main_microservices.go
```

Terminal 3 — Frontend (Next.js dev server, port 3000):

```bash
cd frontend
npm run dev
```

Visit: http://localhost:3000

5. Run in monolithic mode (single backend binary)

```bash
# Backend (monolithic)
cd backend
go run cmd/server/main.go

# Frontend
cd ../frontend
npm run dev
```

6. Helpful make targets

- `make install-all` — install deps for all components
- `make dev` — start auth, backend (micro), and frontend in background
- `make dev-monolithic` — start monolithic backend + frontend
- `make test-auth` — basic auth smoke tests (uses demo credentials)

---

### Demo (seeded) accounts

For convenience the repository seeds demo users in the in-memory repositories. These are intentionally non-sensitive dummy credentials:

- Customer: customer@example.test / changeMe!123
- Partner:  partner@example.test  / changeMe!123
- Admin:    admin@example.test    / changeMe!123

If you need different credentials, edit the seeders in `auth-service/internal/repository` and `backend/internal/repository` or register new users via the API.

## 🔐 Demo Credentials

- **Customer Account**: 
  - Email: `customer@example.test`
  - Password: `changeMe!123`

- **Partner Account**: 
  - Email: `partner@example.test`
  - Password: `changeMe!123`

- **Admin Account**:
  - Email: `admin@example.test`
  - Password: `changeMe!123`


## ✨ Implemented Features

| Feature | Architectural Patterns |
|---|---|
| Home page — product listing & browsing | Repository Pattern, Service Layer Pattern |
| Product detail page | Repository Pattern, Service Layer Pattern, Event-driven Pattern, Observer Pattern |
| Date range selection & validation | Dependency Injection Pattern, Service Layer Pattern |
| Cart | Provider Pattern |
| Payment / Checkout flow | Service Layer Orchestration Pattern, Strategy Pattern |
| Order confirmation & lifecycle | Event-driven Pattern, Saga Pattern |
| Add / Edit products (admin) | DTO Pattern, Repository Pattern |
| Admin view orders | DTO Pattern, Repository Pattern |
| Inventory stock availability checks | Data Aggregation Pattern, Repository Pattern, Service Layer Pattern, Event-driven Pattern |
| Email notification system | Microservices Pattern, Event-driven Pattern |
| User authentication (login, tokens) | Microservices Pattern, Repository Pattern |

## 📊 Data Models

Following data models used for interacting with mock data in the prototype.

- **User** (Customer/Partner/Admin)
- **Item** (Rental Products)
- **Order** (Rental Bookings)
- **Partner** (Item providers)

## 🔄 API Endpoints

### Authentication
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/logout` - User logout

### Items
- `GET /api/v1/items` - Get all items
- `GET /api/v1/items/:id` - Get item by ID
- `GET /api/v1/items/category/:category` - Filter by category
- `GET /api/v1/items/search?q=query` - Search items

### Orders
- `POST /api/v1/orders` - Create order
- `GET /api/v1/orders/me` - Get user's orders
- `GET /api/v1/orders/:id` - Get order by ID

## 🧪 Testing

Mock data is preloaded for:
- 2 users (customer & partner)
- 12 rental items across various categories

## 📝 Notes

- This is a prototype using in-memory storage
- No real payment processing(mock payment only)
- JWT tokens expire after 7 days
- CORS enabled for local development
