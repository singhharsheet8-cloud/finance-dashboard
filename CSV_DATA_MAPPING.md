# CSV Data Mapping - Mutual Fund Metrics

This document maps the CSV structure to our data model and scraping implementation.

## CSV Structure (from Sheet1.csv)

### Column Headers (Row 23):
1. Entity Type
2. Entity Name
3. Category Name
4. Benchmark Name
5. AUM (₹ Cr)
6. % Share of Category AUM
7. Expense Ratio (TER %)
8. 3Y Return (Ann.)
9. 5Y Return (Ann.)
10. 10Y Return (Ann.)
11. 3Y SIP Return (XIRR %)
12. 5Y SIP Return (XIRR %)
13. 10Y SIP Return (XIRR %)
14. Beta (3Y)
15. Volatility (Std Dev %)
16. Sharpe Ratio (3Y)
17. Sortino Ratio (3Y)
18. Jensen's Alpha (3Y)
19. Treynor Ratio (3Y)
20. Information Ratio (3Y)
21. Maximum Drawdown (3Y %)
22. Upside Capture Ratio (3Y)
23. Downside Capture Ratio (3Y)
24. Large Cap Allocation (%)
25. Mid Cap Allocation (%)
26. Small Cap Allocation (%)
27. Top 10 Holdings Concentration (%)
28. Turnover Ratio (%)
29. Sector 1 Name
30. Sector 1 Weight (%)
31. Sector 2 Name
32. Sector 2 Weight (%)
33. Sector 3 Name
34. Sector 3 Weight (%)
35. Sector 4 Name
36. Sector 4 Weight (%)
37. Sector 5 Name
38. Sector 5 Weight (%)

## Data Model Mapping

### TypeScript Interface (`lib/types/index.ts`)

```typescript
interface MutualFund {
  // Entity Info
  schemeCode: string;
  schemeName: string;        // Entity Name
  category: string;          // Category Name
  benchmark?: string;        // Benchmark Name
  
  // Financial Metrics
  aum?: number;             // AUM (₹ Cr)
  shareOfCategoryAUM?: number; // % Share of Category AUM
  expenseRatio?: number;    // Expense Ratio (TER %)
  
  // Returns (Annualized)
  returns3Y?: number;       // 3Y Return (Ann.)
  returns5Y?: number;       // 5Y Return (Ann.)
  returns10Y?: number;      // 10Y Return (Ann.)
  
  // SIP Returns (XIRR %)
  sipReturns3Y?: number;   // 3Y SIP Return (XIRR %)
  sipReturns5Y?: number;    // 5Y SIP Return (XIRR %)
  sipReturns10Y?: number;   // 10Y SIP Return (XIRR %)
  
  // Risk Ratios (3Y)
  beta?: number;            // Beta (3Y)
  volatility?: number;      // Volatility (Std Dev %) (3Y)
  sharpeRatio?: number;     // Sharpe Ratio (3Y)
  sortinoRatio?: number;    // Sortino Ratio (3Y)
  jensensAlpha?: number;    // Jensen's Alpha (3Y)
  treynorRatio?: number;    // Treynor Ratio (3Y)
  informationRatio?: number; // Information Ratio (3Y)
  maximumDrawdown?: number; // Maximum Drawdown (3Y %)
  
  // Capture Ratios (3Y)
  upsideCaptureRatio?: number;  // Upside Capture Ratio (3Y)
  downsideCaptureRatio?: number; // Downside Capture Ratio (3Y)
  
  // Allocations
  largeCapAllocation?: number;  // Large Cap Allocation (%)
  midCapAllocation?: number;    // Mid Cap Allocation (%)
  smallCapAllocation?: number;  // Small Cap Allocation (%)
  top10HoldingsConcentration?: number; // Top 10 Holdings Concentration (%)
  turnoverRatio?: number;       // Turnover Ratio (%)
  
  // Sector Allocations (Top 5)
  topSectors?: Array<{
    name: string;   // Sector Name
    weight: number; // Sector Weight (%)
  }>;
}
```

## Scraping Implementation

### Enhanced Scraper (`lib/utils/enhanced-scrapers.ts`)

The `scrapeMoneycontrolMFEnhanced` function extracts all fields from Moneycontrol:

1. **Entity Info**: Fund name, category, benchmark
2. **Financial Metrics**: AUM, share of category AUM, expense ratio
3. **Returns**: 3Y, 5Y, 10Y annualized returns
4. **SIP Returns**: 3Y, 5Y, 10Y XIRR returns
5. **Risk Ratios**: Beta, Sharpe, Sortino, Jensen's Alpha, Treynor, Information Ratio, Volatility, Maximum Drawdown
6. **Capture Ratios**: Upside and Downside capture ratios
7. **Allocations**: Large/Mid/Small cap allocations, top 10 holdings concentration
8. **Sector Allocations**: Top 5 sectors with names and weights

### Data Extraction Functions

- `extractNAV()` - NAV value
- `extractFundName()` - Entity Name
- `extractCategory()` - Category Name
- `extractBenchmark()` - Benchmark Name
- `extractAUM()` - AUM (₹ Cr)
- `extractShareOfCategoryAUM()` - % Share of Category AUM
- `extractExpenseRatio()` - Expense Ratio (TER %)
- `extractReturn()` - Returns (3Y, 5Y, 10Y)
- `extractSIPReturn()` - SIP Returns (3Y, 5Y, 10Y)
- `extractRiskRatio()` - Risk ratios (Beta, Sharpe, Sortino, Alpha, Treynor)
- `extractInformationRatio()` - Information Ratio (3Y)
- `extractVolatility()` - Volatility (Std Dev %)
- `extractMaximumDrawdown()` - Maximum Drawdown (3Y %)
- `extractCaptureRatio()` - Capture ratios (Upside, Downside)
- `extractAllocation()` - Market cap allocations
- `extractTop10Concentration()` - Top 10 holdings concentration
- `extractTurnoverRatio()` - Turnover ratio
- `extractSectorAllocations()` - Top 5 sector allocations

## API Endpoint

### `/api/mf/detailed?schemeCode={code}`

Returns comprehensive MF data matching CSV structure:

```json
{
  "schemeCode": "120503",
  "schemeName": "ICICI Prudential Large Cap Fund - Direct Plan - Growth",
  "category": "Large Cap Fund",
  "benchmark": "Nifty 100 TRI",
  "aum": 73034.52,
  "shareOfCategoryAUM": 18.47,
  "expenseRatio": 0.86,
  "returns3Y": 18.29,
  "returns5Y": 15.84,
  "returns10Y": null,
  "sipReturns3Y": 16.59,
  "sipReturns5Y": 16.98,
  "sipReturns10Y": 16.19,
  "beta": 1.0,
  "volatility": 11.24,
  "sharpeRatio": 1.03,
  "sortinoRatio": null,
  "jensensAlpha": 0,
  "treynorRatio": 0.13,
  "informationRatio": null,
  "maximumDrawdown": null,
  "upsideCaptureRatio": null,
  "downsideCaptureRatio": null,
  "largeCapAllocation": 74.48,
  "midCapAllocation": 3.33,
  "smallCapAllocation": 0.07,
  "top10HoldingsConcentration": null,
  "turnoverRatio": 13.00,
  "topSectors": [
    { "name": "Financial Services", "weight": 25.5 },
    { "name": "Technology", "weight": 15.2 },
    ...
  ]
}
```

## Data Completeness

### ✅ Fully Extracted from Moneycontrol:
- Entity Name, Category, Benchmark
- AUM, Share of Category AUM, Expense Ratio
- Returns (3Y, 5Y, 10Y)
- SIP Returns (3Y, 5Y, 10Y)
- Beta, Sharpe Ratio, Jensen's Alpha, Treynor Ratio
- Volatility, Maximum Drawdown
- Capture Ratios
- Allocations (Large/Mid/Small Cap)
- Top 10 Holdings Concentration
- Turnover Ratio
- Sector Allocations (Top 5)

### ⚠️ May Need Additional Sources:
- Sortino Ratio (sometimes not available)
- Information Ratio (sometimes not available)
- Some funds may have missing data points

## Usage

```typescript
import { getComprehensiveMFData } from '@/lib/api/mutual-funds/enhanced';

const mfData = await getComprehensiveMFData('120503');
// Returns all CSV fields
```

## Notes

- All percentages are stored as numbers (e.g., 18.47 for 18.47%)
- AUM is in Crores (₹ Cr)
- All risk ratios are 3Y unless specified
- Sector allocations are top 5 with names and weights
- Missing data points are `null` or `undefined`



This document maps the CSV structure to our data model and scraping implementation.

## CSV Structure (from Sheet1.csv)

### Column Headers (Row 23):
1. Entity Type
2. Entity Name
3. Category Name
4. Benchmark Name
5. AUM (₹ Cr)
6. % Share of Category AUM
7. Expense Ratio (TER %)
8. 3Y Return (Ann.)
9. 5Y Return (Ann.)
10. 10Y Return (Ann.)
11. 3Y SIP Return (XIRR %)
12. 5Y SIP Return (XIRR %)
13. 10Y SIP Return (XIRR %)
14. Beta (3Y)
15. Volatility (Std Dev %)
16. Sharpe Ratio (3Y)
17. Sortino Ratio (3Y)
18. Jensen's Alpha (3Y)
19. Treynor Ratio (3Y)
20. Information Ratio (3Y)
21. Maximum Drawdown (3Y %)
22. Upside Capture Ratio (3Y)
23. Downside Capture Ratio (3Y)
24. Large Cap Allocation (%)
25. Mid Cap Allocation (%)
26. Small Cap Allocation (%)
27. Top 10 Holdings Concentration (%)
28. Turnover Ratio (%)
29. Sector 1 Name
30. Sector 1 Weight (%)
31. Sector 2 Name
32. Sector 2 Weight (%)
33. Sector 3 Name
34. Sector 3 Weight (%)
35. Sector 4 Name
36. Sector 4 Weight (%)
37. Sector 5 Name
38. Sector 5 Weight (%)

## Data Model Mapping

### TypeScript Interface (`lib/types/index.ts`)

```typescript
interface MutualFund {
  // Entity Info
  schemeCode: string;
  schemeName: string;        // Entity Name
  category: string;          // Category Name
  benchmark?: string;        // Benchmark Name
  
  // Financial Metrics
  aum?: number;             // AUM (₹ Cr)
  shareOfCategoryAUM?: number; // % Share of Category AUM
  expenseRatio?: number;    // Expense Ratio (TER %)
  
  // Returns (Annualized)
  returns3Y?: number;       // 3Y Return (Ann.)
  returns5Y?: number;       // 5Y Return (Ann.)
  returns10Y?: number;      // 10Y Return (Ann.)
  
  // SIP Returns (XIRR %)
  sipReturns3Y?: number;   // 3Y SIP Return (XIRR %)
  sipReturns5Y?: number;    // 5Y SIP Return (XIRR %)
  sipReturns10Y?: number;   // 10Y SIP Return (XIRR %)
  
  // Risk Ratios (3Y)
  beta?: number;            // Beta (3Y)
  volatility?: number;      // Volatility (Std Dev %) (3Y)
  sharpeRatio?: number;     // Sharpe Ratio (3Y)
  sortinoRatio?: number;    // Sortino Ratio (3Y)
  jensensAlpha?: number;    // Jensen's Alpha (3Y)
  treynorRatio?: number;    // Treynor Ratio (3Y)
  informationRatio?: number; // Information Ratio (3Y)
  maximumDrawdown?: number; // Maximum Drawdown (3Y %)
  
  // Capture Ratios (3Y)
  upsideCaptureRatio?: number;  // Upside Capture Ratio (3Y)
  downsideCaptureRatio?: number; // Downside Capture Ratio (3Y)
  
  // Allocations
  largeCapAllocation?: number;  // Large Cap Allocation (%)
  midCapAllocation?: number;    // Mid Cap Allocation (%)
  smallCapAllocation?: number;  // Small Cap Allocation (%)
  top10HoldingsConcentration?: number; // Top 10 Holdings Concentration (%)
  turnoverRatio?: number;       // Turnover Ratio (%)
  
  // Sector Allocations (Top 5)
  topSectors?: Array<{
    name: string;   // Sector Name
    weight: number; // Sector Weight (%)
  }>;
}
```

## Scraping Implementation

### Enhanced Scraper (`lib/utils/enhanced-scrapers.ts`)

The `scrapeMoneycontrolMFEnhanced` function extracts all fields from Moneycontrol:

1. **Entity Info**: Fund name, category, benchmark
2. **Financial Metrics**: AUM, share of category AUM, expense ratio
3. **Returns**: 3Y, 5Y, 10Y annualized returns
4. **SIP Returns**: 3Y, 5Y, 10Y XIRR returns
5. **Risk Ratios**: Beta, Sharpe, Sortino, Jensen's Alpha, Treynor, Information Ratio, Volatility, Maximum Drawdown
6. **Capture Ratios**: Upside and Downside capture ratios
7. **Allocations**: Large/Mid/Small cap allocations, top 10 holdings concentration
8. **Sector Allocations**: Top 5 sectors with names and weights

### Data Extraction Functions

- `extractNAV()` - NAV value
- `extractFundName()` - Entity Name
- `extractCategory()` - Category Name
- `extractBenchmark()` - Benchmark Name
- `extractAUM()` - AUM (₹ Cr)
- `extractShareOfCategoryAUM()` - % Share of Category AUM
- `extractExpenseRatio()` - Expense Ratio (TER %)
- `extractReturn()` - Returns (3Y, 5Y, 10Y)
- `extractSIPReturn()` - SIP Returns (3Y, 5Y, 10Y)
- `extractRiskRatio()` - Risk ratios (Beta, Sharpe, Sortino, Alpha, Treynor)
- `extractInformationRatio()` - Information Ratio (3Y)
- `extractVolatility()` - Volatility (Std Dev %)
- `extractMaximumDrawdown()` - Maximum Drawdown (3Y %)
- `extractCaptureRatio()` - Capture ratios (Upside, Downside)
- `extractAllocation()` - Market cap allocations
- `extractTop10Concentration()` - Top 10 holdings concentration
- `extractTurnoverRatio()` - Turnover ratio
- `extractSectorAllocations()` - Top 5 sector allocations

## API Endpoint

### `/api/mf/detailed?schemeCode={code}`

Returns comprehensive MF data matching CSV structure:

```json
{
  "schemeCode": "120503",
  "schemeName": "ICICI Prudential Large Cap Fund - Direct Plan - Growth",
  "category": "Large Cap Fund",
  "benchmark": "Nifty 100 TRI",
  "aum": 73034.52,
  "shareOfCategoryAUM": 18.47,
  "expenseRatio": 0.86,
  "returns3Y": 18.29,
  "returns5Y": 15.84,
  "returns10Y": null,
  "sipReturns3Y": 16.59,
  "sipReturns5Y": 16.98,
  "sipReturns10Y": 16.19,
  "beta": 1.0,
  "volatility": 11.24,
  "sharpeRatio": 1.03,
  "sortinoRatio": null,
  "jensensAlpha": 0,
  "treynorRatio": 0.13,
  "informationRatio": null,
  "maximumDrawdown": null,
  "upsideCaptureRatio": null,
  "downsideCaptureRatio": null,
  "largeCapAllocation": 74.48,
  "midCapAllocation": 3.33,
  "smallCapAllocation": 0.07,
  "top10HoldingsConcentration": null,
  "turnoverRatio": 13.00,
  "topSectors": [
    { "name": "Financial Services", "weight": 25.5 },
    { "name": "Technology", "weight": 15.2 },
    ...
  ]
}
```

## Data Completeness

### ✅ Fully Extracted from Moneycontrol:
- Entity Name, Category, Benchmark
- AUM, Share of Category AUM, Expense Ratio
- Returns (3Y, 5Y, 10Y)
- SIP Returns (3Y, 5Y, 10Y)
- Beta, Sharpe Ratio, Jensen's Alpha, Treynor Ratio
- Volatility, Maximum Drawdown
- Capture Ratios
- Allocations (Large/Mid/Small Cap)
- Top 10 Holdings Concentration
- Turnover Ratio
- Sector Allocations (Top 5)

### ⚠️ May Need Additional Sources:
- Sortino Ratio (sometimes not available)
- Information Ratio (sometimes not available)
- Some funds may have missing data points

## Usage

```typescript
import { getComprehensiveMFData } from '@/lib/api/mutual-funds/enhanced';

const mfData = await getComprehensiveMFData('120503');
// Returns all CSV fields
```

## Notes

- All percentages are stored as numbers (e.g., 18.47 for 18.47%)
- AUM is in Crores (₹ Cr)
- All risk ratios are 3Y unless specified
- Sector allocations are top 5 with names and weights
- Missing data points are `null` or `undefined`


