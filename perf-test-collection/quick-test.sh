#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔══════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║           Quick Performance Test (10 VUs)                   ║${NC}"
echo -e "${BLUE}║           Use this to verify everything works               ║${NC}"
echo -e "${BLUE}╚══════════════════════════════════════════════════════════════╝${NC}"
echo ""

# Create reports directory
mkdir -p reports

# Step 1: Authentication
echo -e "${YELLOW}Step 1: Getting authentication token...${NC}"
newman run 0-auth-setup.json -e performance-test-env.json -n 1

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Authentication failed!${NC}"
    exit 1
fi
echo ""

# Step 2: Quick test with 10 users
echo -e "${YELLOW}Step 2: Running quick test with 10 users...${NC}"
echo -e "${BLUE}Testing Product Listing API${NC}"
newman run performance-test-collection.json \
  -e performance-test-env.json \
  -n 10 \
  --delay-request 100 \
  -r cli

echo ""
echo -e "${GREEN}✅ Quick test completed!${NC}"
echo ""
echo -e "${BLUE}If successful, run the full test with 500 users:${NC}"
echo -e "${YELLOW}./run-perf-test.sh${NC}"
echo ""
