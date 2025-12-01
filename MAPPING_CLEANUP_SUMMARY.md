# Mapping Files Cleanup Summary

## ✅ Completed

### Fund Mapping (`data/fund-mapping.json`)
- **Before**: 1,361 funds with 7,225+ hardcoded metric fields
- **After**: 1,361 funds with only essential fields:
  - `schemeCode` - Fund scheme code
  - `fundName` - Fund name (optional)
  - `url` - Moneycontrol URL (REQUIRED)
  - `planType` - Direct/Regular plan (optional)
  - `category` - Fund category (optional)
- **Removed Metrics**: All returns, NAV, AUM, expense ratio, risk ratios, allocations, etc.
- **Backup**: `data/fund-mapping.json.backup`

### Stock Mapping (`data/stock-mapping.json`)
- **Before**: 426 stocks (already clean - no metrics found)
- **After**: 426 stocks with only essential fields:
  - `symbol` - Stock symbol
  - `companyName` - Company name (optional)
  - `url` - Moneycontrol URL (REQUIRED)
  - `sector` - Sector name (optional)
- **Status**: Already clean, no changes needed
- **Backup**: `data/stock-mapping.json.backup`

## 📋 Mapping File Structure

### Fund Mapping Format
```json
{
  "MPP002": {
    "schemeCode": "MPP002",
    "fundName": "Parag Parikh Flexi Cap Fund - Direct Plan - Growth",
    "url": "https://www.moneycontrol.com/mutual-funds/nav/paragparikh-flexi-cap-fund-direct-plan-growth/MPP002",
    "planType": "Direct Plan",
    "category": "flexi-cap-fund"
  }
}
```

### Stock Mapping Format
```json
{
  "RI": {
    "symbol": "RI",
    "companyName": "Reliance",
    "url": "https://www.moneycontrol.com/india/stockpricequote/refineries/relianceindustries/RI",
    "sector": "refineries"
  }
}
```

## ✅ Verification

### Code Usage
- ✅ `loadFundMappingFromFile()` - Only reads `url` field
- ✅ `getStockURLFromMapping()` - Only reads `url` field
- ✅ `getMoneycontrolURLs()` - Only uses `fundLink.url`
- ✅ All metrics are scraped dynamically from Moneycontrol pages

### Removed Hardcoded Metrics
The following metrics were removed from fund mapping (all now scraped):
- Returns: `returns1M`, `returns3M`, `returns6M`, `returns1Y`, `returns3Y`, `returns5Y`, `returns10Y`
- NAV: `nav`, `navDate`
- AUM: `aum`, `shareOfCategoryAUM`
- Expense: `expenseRatio`
- Risk Ratios: `beta`, `sharpeRatio`, `sortinoRatio`, `jensensAlpha`, `treynorRatio`, `informationRatio`
- Volatility: `volatility`, `maximumDrawdown`
- Capture Ratios: `upsideCaptureRatio`, `downsideCaptureRatio`
- Allocations: `largeCapAllocation`, `midCapAllocation`, `smallCapAllocation`, `top10HoldingsConcentration`, `turnoverRatio`
- Other: `topSectors`, `fundManager`, `launchDate`, `sipReturns3Y`, `sipReturns5Y`, `sipReturns10Y`

## 🎯 Result

✅ **All metrics are now scraped dynamically** from Moneycontrol pages
✅ **Mapping files only contain URLs and identifiers** - no hardcoded data
✅ **Backup files created** for safety
✅ **Code already uses only URL fields** - no changes needed

## 📝 Notes

- The mapping files are now lightweight and focused on URL resolution only
- All metrics are fetched fresh from Moneycontrol during scraping
- This ensures data is always up-to-date and not stale
- The backup files can be restored if needed: `data/fund-mapping.json.backup` and `data/stock-mapping.json.backup`


