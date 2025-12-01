# Metrics Extraction Analysis

## Current Status

### ✅ Moneycontrol Scraper
**Extracting: 25 metrics**

#### Basic Info (6 metrics)
- ✅ schemeCode
- ✅ schemeName
- ✅ category
- ✅ nav
- ✅ navDate
- ✅ benchmark

#### Financial (3 metrics)
- ✅ aum
- ✅ expenseRatio
- ✅ fundManager

#### Returns (3 metrics)
- ✅ returns3Y
- ✅ returns5Y
- ✅ returns10Y
- ⚠️ returns1M, returns3M, returns6M, returns1Y - **Calculated by GPT** (should be from Moneycontrol)

#### SIP Returns (3 metrics)
- ✅ sipReturns3Y
- ✅ sipReturns5Y
- ✅ sipReturns10Y

#### Risk Ratios (5 metrics)
- ✅ beta
- ✅ sharpeRatio
- ✅ jensensAlpha
- ✅ treynorRatio
- ✅ volatility
- ⚠️ sortinoRatio - **Calculated by GPT** (should be from Morningstar)
- ⚠️ informationRatio - **Calculated by GPT** (should be from Morningstar)
- ⚠️ maximumDrawdown - **Calculated by GPT** (should be from Morningstar)

#### Capture Ratios (0 metrics)
- ⚠️ upsideCaptureRatio - **Calculated by GPT** (should be from Morningstar)
- ⚠️ downsideCaptureRatio - **Calculated by GPT** (should be from Morningstar)

#### Allocations (5 metrics)
- ✅ largeCapAllocation
- ✅ midCapAllocation
- ✅ smallCapAllocation
- ✅ top10HoldingsConcentration
- ⚠️ turnoverRatio - **Calculated by GPT** (may be available on Moneycontrol Portfolio page)

#### Portfolio (1 metric)
- ✅ topSectors
- ❌ topHoldings - **Missing** (should be extractable from Moneycontrol Portfolio page)

---

### ⚠️ Morningstar Scraper
**Status: Code integrated but metrics not being extracted**

**Expected to extract (5 metrics):**
- ⚠️ sortinoRatio - Currently calculated by GPT
- ⚠️ informationRatio - Currently calculated by GPT
- ⚠️ maximumDrawdown - Currently calculated by GPT
- ⚠️ upsideCaptureRatio - Currently calculated by GPT
- ⚠️ downsideCaptureRatio - Currently calculated by GPT

**Issue:** These 5 metrics are in the `gptCalculated` array, suggesting:
1. Morningstar scraper may not be called
2. Morningstar scraper may not find the fund URL
3. Morningstar scraper may not extract these metrics correctly

---

### 🤖 GPT Web Search
**Calculating: 23 metrics**

**Metrics that should be from Moneycontrol:**
- returns1M, returns3M, returns6M, returns1Y (should be on Returns page)
- launchDate, exitLoad, minimumSIPAmount, minimumInvestmentAmount (should be on Investment Info page)

**Metrics that should be from Morningstar:**
- sortinoRatio, informationRatio, maximumDrawdown, upsideCaptureRatio, downsideCaptureRatio

**Metrics that are reasonable for GPT:**
- Additional calculated metrics (calmarRatio, omegaRatio, etc.)

---

## Recommendations

### 1. Fix Moneycontrol Returns Extraction
**Issue:** Short-term returns (1M, 3M, 6M, 1Y) are not being extracted from Moneycontrol Returns page.

**Action:** Verify the Returns page scraper is extracting all return periods, not just 3Y, 5Y, 10Y.

### 2. Fix Morningstar Integration
**Issue:** Morningstar-typical metrics are being calculated by GPT instead of scraped.

**Actions:**
- Verify Morningstar scraper is being called in the flow
- Check if Morningstar search is finding the fund URL
- Verify Morningstar HTML selectors match the actual page structure
- Add logging to see if Morningstar scraper is running

### 3. Extract Missing Metrics from Moneycontrol
**Issue:** Some metrics are calculated by GPT but should be available on Moneycontrol:
- `launchDate` - Should be on Investment Info page
- `exitLoad` - Should be on Investment Info page
- `minimumSIPAmount` - Should be on Investment Info page
- `minimumInvestmentAmount` - Should be on Investment Info page
- `turnoverRatio` - Should be on Portfolio page
- `topHoldings` - Should be on Portfolio page

**Action:** Verify these pages are being scraped and metrics are being extracted.

---

## Summary

### Current Coverage: 98% (39/40 metrics)

### Source Breakdown:
- 💰 **Moneycontrol**: 25 metrics (64%)
- ⭐ **Morningstar**: 0 metrics (0%) - **NOT WORKING**
- 🤖 **GPT**: 23 metrics (59%) - **Including metrics that should be from other sources**

### Issues:
1. ⚠️ Morningstar scraper not extracting metrics (5 metrics)
2. ⚠️ Moneycontrol not extracting short-term returns (4 metrics)
3. ⚠️ Moneycontrol not extracting Investment Info page metrics (4 metrics)
4. ⚠️ Moneycontrol not extracting topHoldings from Portfolio page (1 metric)

### Potential Improvement:
If all sources worked correctly:
- Moneycontrol: Could extract ~33 metrics (instead of 25)
- Morningstar: Could extract ~5 metrics (instead of 0)
- GPT: Would only need to calculate ~7 metrics (instead of 23)

**Total potential: 45+ metrics (vs current 39)**


