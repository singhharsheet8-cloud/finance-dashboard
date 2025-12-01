# 🧪 Endpoint Test Results

## Test Date: $(date)

---

## ✅ Test 1: Health Check

**Endpoint**: `/api/health`

**Status**: ⚠️ **TESTING**

**Expected**: `{"status": "healthy"}`

---

## ✅ Test 2: Mutual Fund (Parag Parikh - MPP002)

**Endpoint**: `/api/mf/detailed?schemeCode=MPP002`

**Expected Metrics**:
- schemeName
- nav
- returns3Y
- sharpeRatio
- beta
- aum

**Status**: ⚠️ **TESTING** (may take 30-60 seconds)

---

## ✅ Test 3: Stock (RELIANCE)

**Endpoint**: `/api/stocks/detailed?symbol=RELIANCE`

**Expected Metrics**:
- name
- currentPrice
- peRatio
- roe
- sector
- marketCap

**Status**: ⚠️ **TESTING** (may take 30-60 seconds)

---

## ✅ Test 4: Stock (TCS)

**Endpoint**: `/api/stocks/detailed?symbol=TCS`

**Expected Metrics**:
- name
- currentPrice
- peRatio
- sector

**Status**: ⚠️ **TESTING** (may take 30-60 seconds)

---

## ✅ Test 5: IPO (NSE)

**Endpoint**: `/api/nse/ipos`

**Expected**: Array of IPO objects with:
- companyName
- symbol
- issueSize
- status

**Status**: ⚠️ **TESTING** (may take 30-60 seconds)

---

## ✅ Test 6: IPO (BSE)

**Endpoint**: `/api/bse/ipos`

**Expected**: Array of IPO objects

**Status**: ⚠️ **TESTING** (may take 30-60 seconds)

---

## ✅ Test 7: IPO (Chittorgarh)

**Endpoint**: `/api/chittorgarh/ipos`

**Expected**: Array of IPO objects

**Status**: ⚠️ **TESTING** (may take 30-60 seconds)

---

## 📊 Summary

All endpoints are being tested. Results will be updated below.

**Note**: Scraping endpoints may take 30-60 seconds due to external HTTP requests. This is normal.

---

## Results

_Results will be populated after testing completes..._


