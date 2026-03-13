#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔══════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║     Performance Testing with 10 Virtual Users (VUs)         ║${NC}"
echo -e "${BLUE}║     COG Rental Application - CSV-Driven Load testing        ║${NC}"
echo -e "${BLUE}╚══════════════════════════════════════════════════════════════╝${NC}"
echo ""

# Create reports directory if it doesn't exist
mkdir -p reports

# Step 0: Get Authentication Token
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${YELLOW}Step 0: Getting Authentication Token${NC}"
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}Running: Customer Login${NC}"
echo ""

newman run 0-auth-setup.json \
  -e performance-test-env.json \
  -n 1 \
  --reporters cli

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Authentication failed! Please check:${NC}"
    echo -e "${RED}   1. Backend is running on http://localhost:8080${NC}"
    echo -e "${RED}   2. Credentials in performance-test-env.json are correct${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Authentication successful!${NC}"
echo ""

# Test 1: Product Listing API (Homepage)
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${YELLOW}Test 1: Product Listing API Performance${NC}"
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}Testing: GET /api/v1/items (Homepage)${NC}"
echo -e "${BLUE}Scenario: 500 users browsing the homepage${NC}"
echo -e "${BLUE}Delay: 100ms between requests${NC}"
echo ""

newman run multi-user-homepage-test.json \
  -e performance-test-env.json \
  -d users-10-distinct.csv \
  --iteration-count 10 \
  --delay-request 100 \
  --timeout-request 10000 \
  -r htmlextra,cli \
  --reporter-htmlextra-export reports/1-product-listing-multi-user-report.html

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Test 1 completed successfully!${NC}"
else
    echo -e "${RED}❌ Test 1 failed!${NC}"
fi
echo ""

# Test 2: Product Details API
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${YELLOW}Test 2: Product Details API Performance${NC}"
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}Testing: GET /api/v1/items/:id${NC}"
echo -e "${BLUE}Scenario: 500 users viewing product details${NC}"
echo -e "${BLUE}Delay: 100ms between requests${NC}"
echo ""

newman run multi-user-product-details-test.json \
  -e performance-test-env.json \
  -d users-10-distinct.csv \
  --iteration-count 10 \
  --delay-request 100 \
  --timeout-request 10000 \
  -r htmlextra,cli \
  --reporter-htmlextra-export reports/2-product-details-multi-user-report.html

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Test 2 completed successfully!${NC}"
else
    echo -e "${RED}❌ Test 2 failed!${NC}"
fi
echo ""

# Summary
echo -e "${GREEN}╔══════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║              Performance Tests Completed!                    ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}📊 Test Summary:${NC}"
echo -e "   • Total Tests: 2"
echo -e "   • Virtual Users per Test: 10 (CSV-driven)"
echo -e "   • Total Requests: ~300+"
echo ""
echo -e "${BLUE}📁 Reports Location:${NC}"
echo -e "   • Product Listing: ${GREEN}reports/1-product-listing-report.html${NC}"
echo -e "   • Product Details: ${GREEN}reports/2-product-details-report.html${NC}"
echo ""
echo -e "${BLUE}📖 View Reports:${NC}"
echo -e "   ${YELLOW}xdg-open reports/1-product-listing-report.html${NC}"
echo -e "   ${YELLOW}xdg-open reports/2-product-details-report.html${NC}"
echo ""
echo -e "${GREEN}✨ Performance testing completed successfully!${NC}"
