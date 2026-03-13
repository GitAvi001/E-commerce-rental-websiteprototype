# 🚀 Performance Testing Guide - COG Rental Application

## 📋 Table of Contents
1. [Understanding Performance Testing Metrics](#understanding-metrics)
2. [Test Setup Overview](#test-setup)
3. [Prerequisites](#prerequisites)
4. [Quick Start Guide](#quick-start)
5. [Step-by-Step Execution](#step-by-step)
6. [Understanding Results](#understanding-results)
7. [Troubleshooting](#troubleshooting)

---

## 🎯 Understanding Performance Testing Metrics {#understanding-metrics}

### What are "10 VUs" (Virtual Users)?

**Virtual Users (VUs)** = Simulated concurrent users accessing your application simultaneously

```
10 VUs means:
├─ 10 users making requests at the same time
├─ Simulates real-world load conditions
├─ Tests system capacity and response times
└─ Identifies performance bottlenecks
```

### Key Performance Metrics

| Metric | Description | Good Target |
|--------|-------------|-------------|
| **Response Time (p95)** | 95% of requests complete within this time | < 500ms |
| **Response Time (p99)** | 99% of requests complete within this time | < 1000ms |
| **Throughput** | Requests per second (RPS) | > 800 RPS |
| **Error Rate** | Percentage of failed requests | < 1% |
| **Latency** | Time waiting for first byte | < 200ms |

### Why 500 VUs?

```
10 VUs      = Baseline multi-user test (Current Setup)
100 VUs     = Light traffic (small business)
500 VUs     = Medium traffic (growing business)
1000+ VUs   = Heavy traffic (enterprise scale)
```

---

## 🏗️ Test Setup Overview {#test-setup}

### APIs Being Tested

We're testing the **2 most user-interacted customer endpoints**:

#### 1. **Product Listing API** (Homepage) 🏠
- **Endpoint**: `GET /api/v1/items`
- **Why**: First page users see
- Expected Load: 10 concurrent users
- **Target Response Time**: < 500ms

#### 2. **Product Details API** (Product Card Selection) 🛒
- **Endpoint**: `GET /api/v1/items/:id`
- **Why**: Users click multiple products to view details
- **Expected Load**: 500 concurrent users per product
- **Target Response Time**: < 300ms

### Test Collection Files

```
perf-test-collection/
├── 0-auth-setup.json              ← Login & get JWT token
├── performance-test-collection.json  ← Homepage/Listing tests
├── product-details.json            ← Product details tests
├── performance-test-env.json       ← Configuration variables
├── run-perf-test.sh               ← Automated test script
└── reports/                        ← Test results (generated)
```

---

## ✅ Prerequisites {#prerequisites}

### 1. Install Newman (Postman CLI)

```bash
# Install Newman globally
npm install -g newman

# Install HTML reporter
npm install -g newman-reporter-htmlextra

# Verify installation
newman --version
```

### 2. Ensure Application is Running

```bash
# Backend should be running on port 8080
# Check if it's accessible
curl http://localhost:8080/health

# Expected response:
# {"status":"ok","service":"COG Rental Backend"}
```

### 3. Verify Test User Credentials

Default credentials (already configured):
- **Email**: `customer@test.com`
- **Password**: `password123`
- **Role**: Customer

---

## ⚡ Quick Start Guide {#quick-start}

### Step 1: Navigate to Test Directory

```bash
cd /home/ilabs/Desktop/Proto-type-acrhitectural-pattern/perf-test-collection
```

### Step 2: Make Script Executable

```bash
chmod +x run-perf-test.sh
```

### Step 3: Run All Tests (10 VUs with CSV)

```bash
newman run multi-user-homepage-test.json -e performance-test-env.json -d users-10-distinct.csv --iteration-count 10
```

**That's it!** The script will:
1. ✅ Login and get authentication token
2. ✅ Run 500 concurrent users on Product Listing API
3. ✅ Run 500 concurrent users on Product Details API
4. ✅ Generate HTML reports with charts and metrics

---

## 📝 Step-by-Step Execution {#step-by-step}

### Method 1: Using Automated Script (Recommended)

```bash
# Full performance test with 10 VUs
./run-perf-test.sh
```

### Method 2: Manual Test Execution

#### Step 1: Get Authentication Token

```bash
# Login and save token to environment
newman run 0-auth-setup.json \
  -e performance-test-env.json \
  -n 1
```

**What happens:**
- Sends POST request to `/api/v1/auth/login`
- Receives JWT token
- Automatically saves token to `{{authToken}}` variable
- Verifies token works by fetching items

#### Step 2: Test Product Listing (Homepage)

```bash
# Run 500 virtual users
newman run performance-test-collection.json \
  -e performance-test-env.json \
  -n 500 \
  --delay-request 100 \
  --timeout-request 10000 \
  -r htmlextra,cli \
  --reporter-htmlextra-export reports/1-product-listing-report.html
```

**What this tests:**
- `GET /api/v1/items` - Get all items (homepage)
- `GET /api/v1/items/search?q=scooter` - Search functionality
- `GET /api/v1/items/category/scooters` - Category filtering

**Newman Parameters Explained:**
```bash
-e performance-test-env.json    # Use environment variables (baseUrl, token)
-n 500                          # Run 500 iterations (500 VUs)
--delay-request 100             # 100ms delay between requests (realistic timing)
--timeout-request 10000         # 10 second timeout per request
-r htmlextra,cli                # Generate HTML and CLI reports
--reporter-htmlextra-export     # Save HTML report to file
```

#### Step 3: Test Product Details

```bash
# Run 500 virtual users
newman run product-details.json \
  -e performance-test-env.json \
  -n 500 \
  --delay-request 100 \
  --timeout-request 10000 \
  -r htmlextra,cli \
  --reporter-htmlextra-export reports/2-product-details-report.html
```

**What this tests:**
- `GET /api/v1/items/1` - Product ID 1 details
- `GET /api/v1/items/2` - Product ID 2 details
- `GET /api/v1/items/3` - Product ID 3 details

---

## 📊 Understanding Results {#understanding-results}

### Reading Terminal Output

```bash
┌─────────────────────────┬────────────┬────────────┐
│                         │   executed │     failed │
├─────────────────────────┼────────────┼────────────┤
│              iterations │         10 │          0 │  ← All 10 VUs completed
├─────────────────────────┼────────────┼────────────┤
│                requests │       1500 │          0 │  ← 3 requests per iteration
├─────────────────────────┼────────────┼────────────┤
│            test-scripts │       2500 │          0 │  ← All assertions passed
├─────────────────────────┼────────────┼────────────┤
│      assertions         │       2500 │          0 │  ← No failures
├─────────────────────────┼────────────┼────────────┤
│ average response time: 145ms                      │  ← Good performance
│ min response time: 87ms                           │
│ max response time: 342ms                          │
└─────────────────────────┴────────────┴────────────┘
```

### HTML Report Features

Open the HTML report to see:

```bash
xdg-open reports/1-product-listing-report.html
```

**Report Includes:**
- 📈 Response time charts
- 📊 Request distribution graphs
- ✅ Passed/Failed test summary
- ⏱️ Min/Max/Average response times
- 📉 Performance trends
- 🎯 Percentile analysis (p50, p95, p99)

### Performance Benchmarks

#### ✅ GOOD Performance
```
Average Response Time: < 200ms
p95 Response Time: < 500ms
Error Rate: 0%
Throughput: > 800 RPS
```

#### ⚠️ WARNING Signs
```
Average Response Time: 200-500ms
p95 Response Time: 500-1000ms
Error Rate: 1-5%
Throughput: 400-800 RPS
```

#### ❌ POOR Performance
```
Average Response Time: > 500ms
p95 Response Time: > 1000ms
Error Rate: > 5%
Throughput: < 400 RPS
```

---

## 🔧 Troubleshooting {#troubleshooting}

### Error: "collection could not be loaded"

```bash
# Problem: Wrong collection filename
newman run product-listing.json  # ❌ Wrong

# Solution: Use correct filename
newman run performance-test-collection.json  # ✅ Correct
```

### Error: "ECONNREFUSED"

```bash
# Problem: Backend not running
# Solution: Start the backend server

# Terminal 1: Start backend
cd /home/ilabs/Desktop/Proto-type-acrhitectural-pattern/backend/cmd/server
go run main.go

# Terminal 2: Run tests
cd /home/ilabs/Desktop/Proto-type-acrhitectural-pattern/perf-test-collection
./run-perf-test.sh
```

### Error: "401 Unauthorized"

```bash
# Problem: Invalid or expired token
# Solution: Run auth setup first

newman run 0-auth-setup.json -e performance-test-env.json -n 1
```

### High Response Times

**Possible Causes:**
1. Backend CPU overload
2. Database connection issues
3. Network latency
4. Insufficient system resources

**Solutions:**
```bash
# Monitor system resources during test
htop  # CPU and memory usage

# Reduce concurrent users for testing
newman run performance-test-collection.json \
  -e performance-test-env.json \
  -n 100  # Start with 100 VUs instead of 500

# Increase delay between requests
--delay-request 500  # 500ms instead of 100ms
```

### Memory Issues

```bash
# If Newman runs out of memory with 500 VUs:

# Option 1: Run tests in batches
newman run performance-test-collection.json -e performance-test-env.json -n 100
newman run performance-test-collection.json -e performance-test-env.json -n 100
# ... repeat 5 times

# Option 2: Use smaller payload
# Edit collection to limit response size
```

---

## 🎯 Test Scenarios Explained

### Scenario 1: Homepage Loading
**User Journey:**
```
Customer opens website
    ↓
Frontend loads
    ↓
API call: GET /api/v1/items
    ↓
Display all products
```

**What we test:**
- Can the server handle 500 users loading the homepage simultaneously?
- Is the response time acceptable for user experience?
- Does pagination work under load?

### Scenario 2: Product Card Selection
**User Journey:**
```
Customer sees product list
    ↓
Clicks on a product card
    ↓
API call: GET /api/v1/items/:id
    ↓
Show product details
```

**What we test:**
- Can the server handle 500 users viewing different products?
- Is each product detail loaded quickly?
- Do all product fields render correctly?

---

## 📈 Advanced Testing Options

### Test with Different User Loads

```bash
# Light load (100 VUs)
newman run performance-test-collection.json -e performance-test-env.json -n 100

# Medium load (500 VUs) - Our target
newman run performance-test-collection.json -e performance-test-env.json -n 500

# Heavy load (1000 VUs)
newman run performance-test-collection.json -e performance-test-env.json -n 1000
```

### Test with Different Delays

```bash
# Fast succession (50ms delay)
--delay-request 50

# Realistic user behavior (100ms delay)
--delay-request 100

# Slow/careful users (500ms delay)
--delay-request 500
```

### Export Results to JSON

```bash
newman run performance-test-collection.json \
  -e performance-test-env.json \
  -n 500 \
  --reporters cli,json \
  --reporter-json-export reports/results.json
```

---

## 📞 Quick Reference Commands

```bash
# Navigate to test directory
cd /home/ilabs/Desktop/Proto-type-acrhitectural-pattern/perf-test-collection

# Run quick test (1 user) to verify setup
newman run 0-auth-setup.json -e performance-test-env.json -n 1

# Run full performance test (500 VUs)
./run-perf-test.sh

# Run individual test
newman run performance-test-collection.json -e performance-test-env.json -n 500

# Open reports
xdg-open reports/1-product-listing-report.html
xdg-open reports/2-product-details-report.html

# Check backend health
curl http://localhost:8080/health

# View Newman version
newman --version
```

---

## 🎓 Understanding Virtual Users (VUs) in Detail

### What Happens During a Test?

```
Time: 0s ──────────────────────────────────────────────> 60s

VU 1:  [Login] → [GET /items] → [Wait 100ms] → [GET /items/1] → ...
VU 2:  [Login] → [GET /items] → [Wait 100ms] → [GET /items/2] → ...
VU 3:  [Login] → [GET /items] → [Wait 100ms] → [GET /items/3] → ...
...
VU 500: [Login] → [GET /items] → [Wait 100ms] → [GET /items/1] → ...
```

### Real-World Comparison

| VUs | Real-World Scenario | Your Test |
|-----|---------------------|-----------|
| 10 | Local office users | **Your target (Multi-user CSV test)** |
| 100 | Small business | Baseline performance |
| 500 | Medium business | Growth target |
| 1000+ | Large scale business | Stress testing |

### Why 100ms Delay?

```
Human Behavior:
User sees page (1-2 seconds) → Reads content (2-5 seconds) → Clicks (0.1 seconds)

Our Simulation:
Request → 100ms delay → Next request
          ↑
          Simulates user reading/thinking time
```

---

## ✨ Success Criteria

Your performance test is **SUCCESSFUL** if:

✅ All 500 iterations complete without errors  
✅ 0% error rate  
✅ Average response time < 300ms for product details  
✅ Average response time < 500ms for product listing  
✅ All assertions pass  
✅ No timeouts  
✅ Server remains stable throughout test  

---

## 📖 Additional Resources

### Files in This Directory

| File | Purpose |
|------|---------|
| `0-auth-setup.json` | Authentication and token generation |
| `performance-test-collection.json` | Homepage and listing tests |
| `product-details.json` | Product detail page tests |
| `performance-test-env.json` | Environment variables (URLs, credentials) |
| `run-perf-test.sh` | Automated test execution script |
| `PERFORMANCE_TESTING_GUIDE.md` | This guide |

### Newman Documentation

- [Newman Documentation](https://learning.postman.com/docs/running-collections/using-newman-cli/command-line-integration-with-newman/)
- [HTML Extra Reporter](https://www.npmjs.com/package/newman-reporter-htmlextra)

---

## 🎉 You're Ready!

Run your first performance test:

```bash
cd /home/ilabs/Desktop/Proto-type-acrhitectural-pattern/perf-test-collection
./run-perf-test.sh
```

Good luck with your performance testing! 🚀
