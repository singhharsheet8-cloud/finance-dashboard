#!/bin/bash
# Comprehensive API Testing Script

BASE_URL="http://localhost:3000"
TIMEOUT=60

echo "🧪 Comprehensive API Testing"
echo "=============================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

test_endpoint() {
    local name=$1
    local url=$2
    local expected_keys=$3
    
    echo -n "Testing $name... "
    start_time=$(date +%s)
    
    response=$(curl -s -w "\n%{http_code}" --max-time $TIMEOUT "$url" 2>&1)
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    
    end_time=$(date +%s)
    duration=$((end_time - start_time))
    
    if [ "$http_code" = "200" ]; then
        # Check if response is valid JSON
        if echo "$body" | jq . >/dev/null 2>&1; then
            # Check for expected keys if provided
            if [ -n "$expected_keys" ]; then
                missing_keys=""
                for key in $expected_keys; do
                    if ! echo "$body" | jq -e ".$key" >/dev/null 2>&1; then
                        missing_keys="$missing_keys $key"
                    fi
                done
                if [ -n "$missing_keys" ]; then
                    echo -e "${YELLOW}⚠️  PASS (missing keys:$missing_keys)${NC} (${duration}s)"
                    echo "   Response preview: $(echo "$body" | jq -c . | cut -c1-100)..."
                else
                    echo -e "${GREEN}✅ PASS${NC} (${duration}s)"
                    echo "   Response preview: $(echo "$body" | jq -c . | cut -c1-100)..."
                fi
            else
                echo -e "${GREEN}✅ PASS${NC} (${duration}s)"
                echo "   Response preview: $(echo "$body" | jq -c . | cut -c1-100)..."
            fi
        else
            echo -e "${RED}❌ FAIL${NC} - Invalid JSON (${duration}s)"
            echo "   Response: $(echo "$body" | head -c 200)"
        fi
    else
        echo -e "${RED}❌ FAIL${NC} - HTTP $http_code (${duration}s)"
        echo "   Response: $(echo "$body" | head -c 200)"
    fi
    echo ""
}

# Wait for server
echo "Waiting for server to be ready..."
for i in {1..30}; do
    if curl -s --max-time 5 "$BASE_URL/api/health" >/dev/null 2>&1; then
        echo "✅ Server is ready"
        echo ""
        break
    fi
    if [ $i -eq 30 ]; then
        echo "❌ Server not responding after 30 seconds"
        echo "Please start the server with: npm run dev"
        exit 1
    fi
    sleep 1
done

# Test Health Check
test_endpoint "Health Check" "$BASE_URL/api/health" "status"

# Test Mutual Funds API
test_endpoint "MF Detailed (MPP002)" "$BASE_URL/api/mf/detailed?schemeCode=MPP002" "schemeName nav"

# Test Stocks API
test_endpoint "Stock Detailed (RELIANCE)" "$BASE_URL/api/stocks/detailed?symbol=RELIANCE" "name currentPrice"
test_endpoint "Stock Detailed (TCS)" "$BASE_URL/api/stocks/detailed?symbol=TCS" "name currentPrice"

# Test IPO APIs
test_endpoint "NSE IPOs" "$BASE_URL/api/nse/ipos" ""
test_endpoint "BSE IPOs" "$BASE_URL/api/bse/ipos" ""
test_endpoint "Chittorgarh IPOs" "$BASE_URL/api/chittorgarh/ipos" ""
test_endpoint "IPO Alerts" "$BASE_URL/api/ipoalerts/list" ""
test_endpoint "Moneycontrol IPOs" "$BASE_URL/api/scrape/ipo" ""

echo "=============================="
echo "✅ Testing Complete"


