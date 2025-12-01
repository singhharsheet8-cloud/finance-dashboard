# 📊 Pending Metrics & Extraction Status

## Current Status: 26/43 metrics (60%)

### ✅ EXTRACTED METRICS (26)

#### Basic Info (6/6 - 100%)
- ✅ schemeCode, schemeName, category, nav, navDate, benchmark

#### Returns (3/7 - 42%)
- ✅ returns3Y, returns5Y, returns10Y
- ❌ returns1M, returns3M, returns6M, returns1Y

#### SIP Returns (3/3 - 100%)
- ✅ sipReturns3Y, sipReturns5Y, sipReturns10Y

#### Risk Ratios (5/8 - 62%)
- ✅ beta, volatility, sharpeRatio, jensensAlpha, treynorRatio
- ❌ sortinoRatio, informationRatio, maximumDrawdown

#### Allocations (4/5 - 80%)
- ✅ largeCapAllocation, midCapAllocation, smallCapAllocation, top10HoldingsConcentration
- ❌ turnoverRatio

#### Fund Details (4/10 - 40%)
- ✅ aum, expenseRatio, shareOfCategoryAUM
- ⚠️ fundManager (extracting wrong text - needs fix)
- ❌ launchDate, exitLoad, fundType, isin, minimumSIPAmount, minimumInvestmentAmount

#### Portfolio (1/2 - 50%)
- ✅ topSectors (5 sectors)
- ❌ topHoldings

#### Capture Ratios (0/2 - 0%)
- ❌ upsideCaptureRatio, downsideCaptureRatio

---

## ❌ MISSING METRICS (17)

### High Priority (CSV Required)
1. **Sortino Ratio** - From Risk Ratios page
2. **Information Ratio** - From Risk Ratios page
3. **Maximum Drawdown** - From Risk Ratios page
4. **Upside Capture Ratio** - From Risk Ratios page
5. **Downside Capture Ratio** - From Risk Ratios page
6. **Turnover Ratio** - From Portfolio page
7. **Returns 1M, 3M, 6M, 1Y** - From Returns page table
8. **Top Holdings** - From Portfolio page (stock names + weights)

### Medium Priority (Additional Info)
9. **Launch Date** - From Investment Info page
10. **Exit Load** - From Investment Info page
11. **Fund Type** - From Investment Info page (Open Ended/Close Ended)
12. **ISIN Code** - From Investment Info page
13. **Minimum SIP Amount** - From Investment Info page
14. **Minimum Investment Amount** - From Investment Info page

### Low Priority (Nice to Have)
15. **Fund Manager** - Fix extraction (currently getting wrong text)
16. **Category AUM** - Total category AUM
17. **Fund House** - AMC name

---

## 🔧 FIXES NEEDED

### 1. Fund Manager Extraction
**Issue**: Currently extracting "Mutual Fund NAV is the per unit latest value..."
**Fix**: Extract from `<li><strong>Fund manager(s)</strong>` with `<a>` tags

### 2. Launch Date Extraction
**Issue**: Not extracting from Investment Info page
**Fix**: Extract from `<li><span><strong>Launch date</strong> – 24-May-2013</span>`

### 3. Exit Load Extraction
**Issue**: Not extracting from Investment Info page
**Fix**: Extract from Exit Load section paragraph

### 4. Additional Returns (1M, 3M, 6M, 1Y)
**Issue**: Only extracting 3Y, 5Y, 10Y
**Fix**: Extract from Returns page table for all periods

### 5. Risk Ratios (Sortino, Information Ratio, Max Drawdown, Capture Ratios)
**Issue**: Not all risk ratios are displayed on Risk Ratios page
**Fix**: Check if they're on a different section or need different extraction

### 6. Turnover Ratio
**Issue**: Not extracting from Portfolio page
**Fix**: Look for "Turnover" in Portfolio page tables/text

### 7. Top Holdings
**Issue**: Not extracting stock holdings
**Fix**: Extract from Portfolio page stock holdings table

---

## 📦 ADDITIONAL METRICS TO EXTRACT (Beyond CSV)

### From Investment Info Page:
- Fund Type (Open Ended/Close Ended)
- ISIN Code
- Minimum SIP Amount
- Minimum Investment Amount
- Exit Load Description (full text)
- Fund House/AMC Name

### From Portfolio Page:
- Number of Stocks
- Top 10 Stock Holdings (names + weights)
- Sector-wise allocation details
- Asset allocation breakdown

### From Returns Page:
- 1M, 3M, 6M, 1Y returns (if available)
- Since Inception returns
- Rolling returns data

### From Risk Ratios Page:
- Sortino Ratio (if available)
- Information Ratio (if available)
- Maximum Drawdown (if available)
- Capture Ratios (if available)

---

## 🎯 TARGET: 100% Coverage

**Goal**: Extract all 36 CSV metrics + 10+ additional metrics = 46+ total metrics

**Priority Order**:
1. Fix Fund Manager extraction
2. Extract Launch Date, Exit Load, ISIN
3. Extract missing Risk Ratios
4. Extract Turnover Ratio
5. Extract Top Holdings
6. Extract additional returns periods
7. Extract additional fund details



## Current Status: 26/43 metrics (60%)

### ✅ EXTRACTED METRICS (26)

#### Basic Info (6/6 - 100%)
- ✅ schemeCode, schemeName, category, nav, navDate, benchmark

#### Returns (3/7 - 42%)
- ✅ returns3Y, returns5Y, returns10Y
- ❌ returns1M, returns3M, returns6M, returns1Y

#### SIP Returns (3/3 - 100%)
- ✅ sipReturns3Y, sipReturns5Y, sipReturns10Y

#### Risk Ratios (5/8 - 62%)
- ✅ beta, volatility, sharpeRatio, jensensAlpha, treynorRatio
- ❌ sortinoRatio, informationRatio, maximumDrawdown

#### Allocations (4/5 - 80%)
- ✅ largeCapAllocation, midCapAllocation, smallCapAllocation, top10HoldingsConcentration
- ❌ turnoverRatio

#### Fund Details (4/10 - 40%)
- ✅ aum, expenseRatio, shareOfCategoryAUM
- ⚠️ fundManager (extracting wrong text - needs fix)
- ❌ launchDate, exitLoad, fundType, isin, minimumSIPAmount, minimumInvestmentAmount

#### Portfolio (1/2 - 50%)
- ✅ topSectors (5 sectors)
- ❌ topHoldings

#### Capture Ratios (0/2 - 0%)
- ❌ upsideCaptureRatio, downsideCaptureRatio

---

## ❌ MISSING METRICS (17)

### High Priority (CSV Required)
1. **Sortino Ratio** - From Risk Ratios page
2. **Information Ratio** - From Risk Ratios page
3. **Maximum Drawdown** - From Risk Ratios page
4. **Upside Capture Ratio** - From Risk Ratios page
5. **Downside Capture Ratio** - From Risk Ratios page
6. **Turnover Ratio** - From Portfolio page
7. **Returns 1M, 3M, 6M, 1Y** - From Returns page table
8. **Top Holdings** - From Portfolio page (stock names + weights)

### Medium Priority (Additional Info)
9. **Launch Date** - From Investment Info page
10. **Exit Load** - From Investment Info page
11. **Fund Type** - From Investment Info page (Open Ended/Close Ended)
12. **ISIN Code** - From Investment Info page
13. **Minimum SIP Amount** - From Investment Info page
14. **Minimum Investment Amount** - From Investment Info page

### Low Priority (Nice to Have)
15. **Fund Manager** - Fix extraction (currently getting wrong text)
16. **Category AUM** - Total category AUM
17. **Fund House** - AMC name

---

## 🔧 FIXES NEEDED

### 1. Fund Manager Extraction
**Issue**: Currently extracting "Mutual Fund NAV is the per unit latest value..."
**Fix**: Extract from `<li><strong>Fund manager(s)</strong>` with `<a>` tags

### 2. Launch Date Extraction
**Issue**: Not extracting from Investment Info page
**Fix**: Extract from `<li><span><strong>Launch date</strong> – 24-May-2013</span>`

### 3. Exit Load Extraction
**Issue**: Not extracting from Investment Info page
**Fix**: Extract from Exit Load section paragraph

### 4. Additional Returns (1M, 3M, 6M, 1Y)
**Issue**: Only extracting 3Y, 5Y, 10Y
**Fix**: Extract from Returns page table for all periods

### 5. Risk Ratios (Sortino, Information Ratio, Max Drawdown, Capture Ratios)
**Issue**: Not all risk ratios are displayed on Risk Ratios page
**Fix**: Check if they're on a different section or need different extraction

### 6. Turnover Ratio
**Issue**: Not extracting from Portfolio page
**Fix**: Look for "Turnover" in Portfolio page tables/text

### 7. Top Holdings
**Issue**: Not extracting stock holdings
**Fix**: Extract from Portfolio page stock holdings table

---

## 📦 ADDITIONAL METRICS TO EXTRACT (Beyond CSV)

### From Investment Info Page:
- Fund Type (Open Ended/Close Ended)
- ISIN Code
- Minimum SIP Amount
- Minimum Investment Amount
- Exit Load Description (full text)
- Fund House/AMC Name

### From Portfolio Page:
- Number of Stocks
- Top 10 Stock Holdings (names + weights)
- Sector-wise allocation details
- Asset allocation breakdown

### From Returns Page:
- 1M, 3M, 6M, 1Y returns (if available)
- Since Inception returns
- Rolling returns data

### From Risk Ratios Page:
- Sortino Ratio (if available)
- Information Ratio (if available)
- Maximum Drawdown (if available)
- Capture Ratios (if available)

---

## 🎯 TARGET: 100% Coverage

**Goal**: Extract all 36 CSV metrics + 10+ additional metrics = 46+ total metrics

**Priority Order**:
1. Fix Fund Manager extraction
2. Extract Launch Date, Exit Load, ISIN
3. Extract missing Risk Ratios
4. Extract Turnover Ratio
5. Extract Top Holdings
6. Extract additional returns periods
7. Extract additional fund details


