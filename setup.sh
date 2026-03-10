#!/bin/bash

echo "🚀 Cloud of Goods - Setup Script"
echo "================================"
echo ""

# Check prerequisites
echo "📋 Checking prerequisites..."

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi
echo "✅ Node.js $(node --version) found"

# Check npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi
echo "✅ npm $(npm --version) found"

# Check Go
if ! command -v go &> /dev/null; then
    echo "❌ Go is not installed. Please install Go 1.21+ first."
    exit 1
fi
echo "✅ Go $(go version | awk '{print $3}') found"

echo ""
echo "📦 Installing dependencies..."
echo ""

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd frontend
npm install
if [ $? -ne 0 ]; then
    echo "❌ Frontend dependency installation failed"
    exit 1
fi
echo "✅ Frontend dependencies installed"
cd ..

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
go mod tidy
if [ $? -ne 0 ]; then
    echo "❌ Backend dependency installation failed"
    exit 1
fi
echo "✅ Backend dependencies installed"
cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "🎯 Quick Start:"
echo "   1. Start backend:  cd backend && go run cmd/server/main.go"
echo "   2. Start frontend: cd frontend && npm run dev"
echo ""
echo "   Or use: make run-all"
echo ""
echo "📚 Demo Credentials:"
echo "   Customer: customer@example.test / changeMe!123"
echo "   Partner:  partner@example.test / changeMe!123"
echo ""
