# Quick start commands (from cloning the repo)

## Prerequisites

- **Node.js** 18+ and npm
- **Go** 1.21+
- **Git**

## Linux Quick Workflow

Use the repository helper scripts (`setup.sh`, `start.sh`)

**Notes:**
- These steps assume you are on a Linux machine with bash available.
- Run all commands from the repo root (the directory containing `setup.sh` and `start.sh`).
- After cloning, run `rm -rf frontend/node_modules frontend/.next backend/server` if these exist.

### 1) Clone repository

```bash
git clone <repo-url>
cd <repo-name>
```

### 2) Make helper scripts executable (one-time)

```bash
chmod +x ./setup.sh ./start.sh
```

### 3) Install dependencies

```bash
./setup.sh
```

- Installs frontend (npm) and backend (Go) dependencies
- Checks for required tools (Node.js, npm, Go)
- If prerequisites missing, install them for your OS

### 4) Start the application

**Option A: Monolithic Mode (Backend + Frontend)**

```bash
./start.sh
```

- Starts backend (port 8080) and frontend (port 3000)
- Press Ctrl+C to stop all services

**Option B: Microservices Mode (Auth Service + Backend + Frontend)**

```bash
make dev
```

Or manually in 3 terminals:

```bash
# Terminal 1 - Auth Service (Port 8081)
cd auth-service && go run cmd/auth-service/main.go

# Terminal 2 - Backend (Port 8080)
cd backend && AUTH_SERVICE_URL=http://localhost:8081 go run cmd/server/main_microservices.go

# Terminal 3 - Frontend (Port 3000)
cd frontend && npm run dev
```

### 5) Demo Credentials (DUMMY)

- **Customer:** `customer@example.test` / `changeMe!123`
- **Partner:** `partner@example.test` / `changeMe!123`
- **Admin:** `admin@example.test` / `changeMe!123`

### 6) Email Functionality Note

⚠️ **Email notifications are in mock mode by default.** 

To enable actual email sending:
- Configure SMTP server credentials in the email service
- Register an actual email account with an SMTP provider (Gmail, SendGrid, etc.)
- Update email service configuration with real credentials
- Email events are logged to console in mock mode

## Windows Setup

If using Windows:

```bash
# Install dependencies
cd frontend && npm install && cd ..
cd backend && go mod tidy && cd ..
cd auth-service && go mod tidy && cd ..

# Start services (in separate terminals)
# Terminal 1: cd backend && go run cmd/server/main.go
# Terminal 2: cd frontend && npm run dev
```

## Troubleshooting

- **Ports in use (3000/8080/8081):** Stop processes using them or update config
- **Missing tools:** Install Node.js, npm, or Go for your OS
- **Setup fails:** Check `README.md` for OS-specific installation instructions

