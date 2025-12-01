# Scraper Fixes Summary

## ✅ Fixes Applied

### 1. Moneycontrol Scraper Improvements

#### Short-term Returns Extraction
- **Fixed**: Updated `extractReturns()` to always try extracting returns, not just when 3Y/5Y are missing
- **Fixed**: Added regex patterns for all periods (1M, 3M, 6M, 1Y, 3Y, 5Y, 10Y)
- **File**: `lib/utils/moneycontrol-comprehensive-scraper.ts` (lines 123-126, 563-580)

#### Investment Info Page Extraction
- **Fixed**: Updated condition to fetch Investment Info page when any of these are missing: `fundManager`, `launchDate`, `isin`, `exitLoad`, `minimumSIPAmount`, `minimumInvestmentAmount`
- **File**: `lib/utils/moneycontrol-comprehensive-scraper.ts` (line 184)

#### Portfolio Page Extraction
- **Fixed**: Added extraction of `topHoldings` from Portfolio page
- **File**: `lib/utils/moneycontrol-comprehensive-scraper.ts` (lines 250-252)

### 2. Morningstar Scraper Improvements

#### Enhanced Search Function
- **Fixed**: Improved `searchMorningstarFund()` to try multiple search queries
- **Fixed**: Added better link matching (checks for scheme code and fund name in link text)
- **Fixed**: Added multiple selector strategies for finding fund links
- **File**: `lib/utils/morningstar-scraper.ts` (lines 11-84)

#### Better Error Handling
- **Fixed**: Added validation to check if page is valid (not 404/error page)
- **Fixed**: Added logging to track Morningstar extraction progress
- **File**: `lib/utils/morningstar-scraper.ts` (lines 107-115)

### 3. GPT Calculator Updates

#### Scraper Metrics Tracking
- **Fixed**: Added list of metrics that should come from scrapers (not GPT)
- **Fixed**: Added logging to identify when scraper metrics are missing
- **File**: `lib/utils/mf-metrics-calculator.ts` (lines 56-95)

## ⚠️ Current Status

After fixes, the system should:
1. Extract short-term returns (1M, 3M, 6M, 1Y) from Moneycontrol Returns page
2. Extract Investment Info metrics from Moneycontrol Investment Info page
3. Extract topHoldings from Moneycontrol Portfolio page
4. Extract Morningstar metrics (Sortino, Information Ratio, Max Drawdown, Capture Ratios) from Morningstar
5. Only use GPT for truly missing metrics that aren't available from scrapers

## 🔄 Next Steps

1. **Restart the server** to apply changes
2. **Test the API** to verify improvements
3. **Check server logs** to see if:
   - Moneycontrol is extracting short-term returns
   - Investment Info page is being fetched
   - Portfolio page is extracting topHoldings
   - Morningstar is finding funds and extracting metrics

## 📝 Notes

- The fixes are in place, but the server needs to be restarted for changes to take effect
- Some metrics may still be calculated by GPT if:
  - Moneycontrol pages don't contain the data
  - Morningstar can't find the fund
  - HTML structure has changed on the source sites
- The GPT calculator now logs when scraper metrics are missing, making it easier to debug


