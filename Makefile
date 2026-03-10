.PHONY: help install-frontend install-backend run-frontend run-backend run-all clean

help:
	@echo "Cloud of Goods - COG Rental Platform"
	@echo "===================================="
	@echo ""
	@echo "Available commands:"
	@echo "  make install-frontend  - Install frontend dependencies"
	@echo "  make install-backend   - Install backend dependencies"
	@echo "  make run-frontend      - Start frontend dev server"
	@echo "  make run-backend       - Start backend server"
	@echo "  make run-all          - Start both frontend and backend"
	@echo "  make clean            - Clean build artifacts"
	@echo ""

install-frontend:
	@echo "📦 Installing frontend dependencies..."
	cd frontend && npm install

install-backend:
	@echo "📦 Installing backend dependencies..."
	cd backend && go mod tidy

run-frontend:
	@echo "🚀 Starting frontend on http://localhost:3000..."
	cd frontend && npm run dev

run-backend:
	@echo "🚀 Starting backend on http://localhost:8080..."
	cd backend && go run cmd/server/main.go

run-all:
	@echo "🚀 Starting both frontend and backend..."
	@echo "Backend: http://localhost:8080"
	@echo "Frontend: http://localhost:3000"
	@make -j2 run-frontend run-backend

clean:
	@echo "🧹 Cleaning up..."
	cd frontend && rm -rf node_modules .next
	cd backend && rm -rf bin/
	@echo "✅ Clean complete"
