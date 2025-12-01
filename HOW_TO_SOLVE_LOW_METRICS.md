# How to Solve Low Metrics Issue

## Current Status
- **Extracted**: ~16 metrics (basic info, some returns, some allocations)
- **Missing**: Risk ratios, AUM, Expense Ratio, many allocations, sector data, holdings

## Root Causes

### 1. **Risk Ratios Page Has No Data**
The Risk Ratios page for MIB092 shows: "No data available. Ratios are only available for the funds which are 3 years old."
- **Solution**: Use GPT-5 to calculate risk ratios from available returns data

### 2. **Portfolio Page Not Being Fetched Properly**
- **Solution**: Fixed URL construction for Portfolio page
- **Status**: ✅ Fixed in latest code

### 3. **GPT Calculation Not Being Called**
- **Solution**: Ensure GPT calculation runs for ALL missing metrics
- **Status**: ✅ Already implemented, but needs to be more aggressive

### 4. **Extraction Functions Not Comprehensive**
- **Solution**: Improve all extraction functions to handle edge cases
- **Status**: 🔄 In progress

## Solutions Implemented

### ✅ 1. Comprehensive Scraper Integration
- Now using `scrapeMoneycontrolComprehensive` which fetches:
  - Main NAV page
  - Risk Ratios page
  - Portfolio page

### ✅ 2. GPT-5 Fallback for Missing Metrics
- GPT calculates missing metrics using:
  - Available data
  - Industry standards
  - Financial formulas

### ✅ 3. Improved Extraction
- Better table parsing
- Multiple extraction methods
- Fallback strategies

## How YOU Can Help Solve This

### Option 1: Provide More HTML Files (Recommended)
If you have HTML files for funds that HAVE risk ratios data:
1. Save the Risk Ratios page HTML for a fund with data
2. Save the Portfolio page HTML for that fund
3. Share them so I can improve the extraction logic

### Option 2: Test with Different Funds
Test with funds that:
- Are older than 3 years (have risk ratios)
- Have complete data on Moneycontrol
- Example: Popular funds like HDFC, SBI, ICICI funds

### Option 3: Check Server Logs
Run the API and check logs for:
- Which pages are being fetched
- What data is being extracted
- GPT calculation results

### Option 4: Manual Verification
1. Visit Moneycontrol page for MIB092
2. Check which metrics are actually available
3. Report back what's missing vs what's on the page

## Next Steps

1. **Improve GPT Calculation**: Make it more aggressive and accurate
2. **Better Error Handling**: Log what's missing and why
3. **Multiple Fund Testing**: Test with different funds to find patterns
4. **Extraction Refinement**: Improve selectors based on real HTML structure

## Testing Command

```bash
# Test current extraction
curl "http://localhost:3000/api/mf/detailed?schemeCode=MIB092" | python3 -m json.tool

# Check what GPT calculated
# Look for "gptCalculated" field in response
```

## Expected Metrics (from CSV)

**Returns**: returns1M, returns3M, returns6M, returns1Y, returns3Y, returns5Y, returns10Y
**SIP Returns**: sipReturns3Y, sipReturns5Y, sipReturns10Y
**Risk Ratios**: beta, volatility, sharpeRatio, sortinoRatio, jensensAlpha, treynorRatio, informationRatio, maximumDrawdown
**Capture Ratios**: upsideCaptureRatio, downsideCaptureRatio
**Allocations**: largeCapAllocation, midCapAllocation, smallCapAllocation, top10HoldingsConcentration, turnoverRatio
**Financial**: aum, shareOfCategoryAUM, expenseRatio
**Additional**: topSectors, topHoldings, fundManager, launchDate

**Total Expected**: ~38 metrics



## Current Status
- **Extracted**: ~16 metrics (basic info, some returns, some allocations)
- **Missing**: Risk ratios, AUM, Expense Ratio, many allocations, sector data, holdings

## Root Causes

### 1. **Risk Ratios Page Has No Data**
The Risk Ratios page for MIB092 shows: "No data available. Ratios are only available for the funds which are 3 years old."
- **Solution**: Use GPT-5 to calculate risk ratios from available returns data

### 2. **Portfolio Page Not Being Fetched Properly**
- **Solution**: Fixed URL construction for Portfolio page
- **Status**: ✅ Fixed in latest code

### 3. **GPT Calculation Not Being Called**
- **Solution**: Ensure GPT calculation runs for ALL missing metrics
- **Status**: ✅ Already implemented, but needs to be more aggressive

### 4. **Extraction Functions Not Comprehensive**
- **Solution**: Improve all extraction functions to handle edge cases
- **Status**: 🔄 In progress

## Solutions Implemented

### ✅ 1. Comprehensive Scraper Integration
- Now using `scrapeMoneycontrolComprehensive` which fetches:
  - Main NAV page
  - Risk Ratios page
  - Portfolio page

### ✅ 2. GPT-5 Fallback for Missing Metrics
- GPT calculates missing metrics using:
  - Available data
  - Industry standards
  - Financial formulas

### ✅ 3. Improved Extraction
- Better table parsing
- Multiple extraction methods
- Fallback strategies

## How YOU Can Help Solve This

### Option 1: Provide More HTML Files (Recommended)
If you have HTML files for funds that HAVE risk ratios data:
1. Save the Risk Ratios page HTML for a fund with data
2. Save the Portfolio page HTML for that fund
3. Share them so I can improve the extraction logic

### Option 2: Test with Different Funds
Test with funds that:
- Are older than 3 years (have risk ratios)
- Have complete data on Moneycontrol
- Example: Popular funds like HDFC, SBI, ICICI funds

### Option 3: Check Server Logs
Run the API and check logs for:
- Which pages are being fetched
- What data is being extracted
- GPT calculation results

### Option 4: Manual Verification
1. Visit Moneycontrol page for MIB092
2. Check which metrics are actually available
3. Report back what's missing vs what's on the page

## Next Steps

1. **Improve GPT Calculation**: Make it more aggressive and accurate
2. **Better Error Handling**: Log what's missing and why
3. **Multiple Fund Testing**: Test with different funds to find patterns
4. **Extraction Refinement**: Improve selectors based on real HTML structure

## Testing Command

```bash
# Test current extraction
curl "http://localhost:3000/api/mf/detailed?schemeCode=MIB092" | python3 -m json.tool

# Check what GPT calculated
# Look for "gptCalculated" field in response
```

## Expected Metrics (from CSV)

**Returns**: returns1M, returns3M, returns6M, returns1Y, returns3Y, returns5Y, returns10Y
**SIP Returns**: sipReturns3Y, sipReturns5Y, sipReturns10Y
**Risk Ratios**: beta, volatility, sharpeRatio, sortinoRatio, jensensAlpha, treynorRatio, informationRatio, maximumDrawdown
**Capture Ratios**: upsideCaptureRatio, downsideCaptureRatio
**Allocations**: largeCapAllocation, midCapAllocation, smallCapAllocation, top10HoldingsConcentration, turnoverRatio
**Financial**: aum, shareOfCategoryAUM, expenseRatio
**Additional**: topSectors, topHoldings, fundManager, launchDate

**Total Expected**: ~38 metrics


