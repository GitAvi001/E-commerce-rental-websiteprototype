# 🚀 Performance Testing Suite

## Overview

This folder contains the performance testing suite for the COG Rental Application using **Postman/Newman** comparing results with and without **Redis Caching**.

## 📊 Performance Testing (10 Virtual Users)

The tests are performed using **10 distinct virtual users** defined in `users-10-distinct.csv` to simulate realistic traffic patterns including authentication workflows.

## 📁 Folder Structure

```
perf-test-collection/
├── 📖 PERFORMANCE_TESTING_GUIDE.md       ← Complete detailed guide
├── 📄 README.md                          ← This file
├── 📂 reports/                           ← Performance Test Reports (PDF)
├── 📊 users-10-distinct.csv             ← 10 Virtual Users data
├── 🔐 0-auth-setup.json                  ← Authentication collection
├── 🏠 multi-user-homepage-test.json      ← Homepage tests with 10 users
├── 🛒 multi-user-product-details-test.json ← Product tests with 10 users
├── ⚙️ performance-test-env.json          ← Environment configuration
└── 🎬 run-perf-test.sh                   ← Automated test script
```

## 🎯 What We're Testing

### 1. **Product Listing API** (Homepage)
- **Endpoint**: `GET /api/v1/items`
- **Load**: 10 distinct users (defined in CSV)
- **Comparison**: Redis Enabled vs. Disabled
- **Target**: < 100ms response time (with cache)

### 2. **Product Details API**
- **Endpoint**: `GET /api/v1/items/:id`
- **Load**: 10 concurrent users
- **Target**: < 50ms response time (with cache)

## ⚡ Quick Start

### 1. Install Newman
```bash
npm install -g newman newman-reporter-htmlextra
```

### 2. Start Backend
```bash
# Backend must be running on http://localhost:8080
cd ../backend/cmd/server
go run main.go
```

### 3. Run Multi-User Performance Test
```bash
# Run with 10 users from CSV
newman run multi-user-homepage-test.json \
  -e performance-test-env.json \
  -d users-10-distinct.csv \
  --iteration-count 10
```

### 4. View Comparative Reports
Comparative analysis reports are located in the `reports/` folder:
- **Product Listing Baseline**: `reports/1.-Product-Listing-Performance-getAllItems.pdf`
- **Homepage Category Selection**: `reports/Multi-User-Homepage-Performance-select-category.pdf`
- **Redis Impact (Details)**: `reports/Multi-User-Product-Details-performance-redis-enabled.pdf`

## 📊 Understanding Results

### Good Performance ✅
- Average response time: < 200ms
- p95 response time: < 500ms
- Error rate: 0%
- All 10 VUs complete successfully

### Poor Performance ❌
- Average response time: > 500ms
- p95 response time: > 1000ms
- Error rate: > 5%
- Timeouts or failures

## 🔧 Configuration

### Environment Variables (`performance-test-env.json`)
```json
{
  "baseUrl": "http://localhost:8080",
  "username": "customer@test.com",
  "password": "password123",
  "authToken": "" ← Automatically set after login
}
```

### Test Parameters
- **Virtual Users**: 10 (CSV-driven)
- **Delay Between Requests**: 100ms
- **Timeout**: 10 seconds
- **Total Requests**: ~300+

## 📖 Documentation

| Document | Description |
|----------|-------------|
| `PERFORMANCE_TESTING_GUIDE.md` | Complete guide with explanations |
| `QUICK_START_CHECKLIST.md` | Step-by-step checklist |
| `README.md` | This overview |

## 🧪 Redis Caching Performance Impact

Testing with Redis cache enabled vs. disabled showed significant improvements in latency and throughput for the 10 virtual users:

| Metric | Without Cache | With Redis Cache | Improvement |
|--------|---------------|------------------|-------------|
| Avg Latency | ~150ms-250ms | ~10ms-30ms | **80-90% ↓** |
| Max Response Time | ~800ms | ~150ms | **80% ↓** |
| Throughput | ~20 RPS | ~500+ RPS | **25x ↑** |
| Auth Validation | Local/DB Check | Cached Token/User | **Fast & Scalable** |

## 🎓 Virtual Users (VUs) with CSV Data

The tests use a CSV-driven approach for **10 VUs**:
- Each iteration picks a unique user from `users-10-distinct.csv`.
- Authenticates the user and obtains a unique JWT token.
- Simulates concurrent interactions across different categories and items.

## 🧪 Test Collections Explained

### 0. Authentication Setup (`0-auth-setup.json`)
```
1. POST /api/v1/auth/login → Get JWT token
2. GET /api/v1/items → Verify token works
3. Save token to environment variable
```

### 1. Product Listing (`performance-test-collection.json`)
```
1. GET /api/v1/items → Homepage product listing
2. GET /api/v1/items/search?q=scooter → Search functionality
3. GET /api/v1/items/category/scooters → Category filter
```

### 2. Product Details (`product-details.json`)
```
1. GET /api/v1/items/1 → Product 1 details
2. GET /api/v1/items/2 → Product 2 details
3. GET /api/v1/items/3 → Product 3 details
```

## 🧪 Test Execution

### Step 1: Authenticate
```bash
newman run 0-auth-setup.json -e performance-test-env.json -n 1
```

### Step 2: Test Product Listing (10 VUs)
```bash
newman run performance-test-collection.json \
  -e performance-test-env.json \
  -n 10 \
  --delay-request 100 \
  --timeout-request 10000 \
  -r htmlextra,cli \
  --reporter-htmlextra-export reports/1-product-listing-multi-user-report.html
```

### Step 3: Test Product Details (10 VUs)
```bash
newman run product-details.json \
  -e performance-test-env.json \
  -n 10 \
  --delay-request 100 \
  --timeout-request 10000 \
  -r htmlextra,cli \
  --reporter-htmlextra-export reports/2-product-details-multi-user-report.html
```

## 🔍 Troubleshooting

### Backend Not Running
```bash
# Error: ECONNREFUSED
# Solution:
curl http://localhost:8080/health
# If fails, start backend
```

### Authentication Failed
```bash
# Error: 401 Unauthorized
# Solution: Run auth setup first
newman run 0-auth-setup.json -e performance-test-env.json -n 1
```

### Collection Not Found
```bash
# Error: collection could not be loaded
# Solution: Use correct filename
newman run performance-test-collection.json  # ✅ Correct
# NOT: newman run product-listing.json       # ❌ Wrong
```

## 📈 Performance Metrics

### Key Metrics to Monitor

| Metric | Target | Critical |
|--------|--------|----------|
| Response Time (avg) | < 200ms | > 500ms |
| Response Time (p95) | < 500ms | > 1000ms |
| Response Time (p99) | < 1000ms | > 2000ms |
| Error Rate | 0% | > 5% |
| Throughput | > 800 RPS | < 400 RPS |

### Example Good Results
```
┌─────────────────────────┬────────────┬────────────┐
│              iterations │         10 │          0 │
│                requests │       1500 │          0 │
│      assertions         │       2500 │          0 │
│ average response time: 145ms                      │
│ min response time: 87ms                           │
│ max response time: 342ms                          │
└─────────────────────────┴────────────┴────────────┘
```

## 🎯 Success Criteria

Performance test passes if:
- ✅ All 10 iterations complete
- ✅ 0% error rate
- ✅ Response times within targets
- ✅ All assertions pass
- ✅ No timeouts
- ✅ Server remains stable

## 🚀 Advanced Options

### Test with Different Loads
```bash
# Light (100 VUs)
newman run performance-test-collection.json -e performance-test-env.json -n 100

# Medium (500 VUs) - Default
newman run performance-test-collection.json -e performance-test-env.json -n 500

# Heavy (1000 VUs)
newman run performance-test-collection.json -e performance-test-env.json -n 1000
```

### Export to JSON
```bash
newman run performance-test-collection.json \
  -e performance-test-env.json \
  -n 10 \
  --reporters cli,json \
  --reporter-json-export reports/results.json
```

## 📞 Support

For detailed explanations, see:
- `PERFORMANCE_TESTING_GUIDE.md` - Complete guide
- `QUICK_START_CHECKLIST.md` - Step-by-step instructions

## 🎉 Ready to Test!

```bash
# Quick command to start everything
cd /home/ilabs/Desktop/Proto-type-acrhitectural-pattern/perf-test-collection && ./run-perf-test.sh
```

---

**Note**: These tests simulate **customer profile** interactions with the most frequently used features (homepage and product details). No cart operations are included as requested.
