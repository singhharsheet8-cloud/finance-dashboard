# API Flow Documentation

## Mutual Funds (MF) API Flow

### Endpoint: `/api/mf/detailed?schemeCode={code}`

### Complete Flow:

```
1. GET /api/mf/detailed?schemeCode=MPP002
   ↓
2. Load URL from Mapping (data/fund-mapping.json)
   - Gets: https://www.moneycontrol.com/mutual-funds/nav/paragparikh-flexi-cap-fund-direct-plan-growth/MPP002
   ↓
3. Scrape Moneycontrol (Comprehensive Scraper)
   - Fetches: Main page, Risk Ratios page, Portfolio page, Investment Info page
   - Extracts: NAV, returns, risk ratios, allocations, etc.
   - Uses: moneycontrol-comprehensive-scraper.ts
   ↓
4. Map Scraped Data to CSV Structure
   - Maps all scraped fields to MutualFund type
   - Includes: returns, risk ratios, allocations, etc.
   ↓
5. Check for Missing Metrics
   - Compares against ALL CSV metrics (25+ metrics)
   - Identifies missing: sortinoRatio, informationRatio, maximumDrawdown, etc.
   ↓
6. GPT Web Search for Missing Metrics (if any missing)
   - Model: GPT-5.1 (or GPT-5.1-mini for cost efficiency)
   - Web Search: ENABLED (enableWebSearch = true)
   - Process:
     a. GPT searches web for real-time data:
        - "Parag Parikh Flexi Cap Fund Sortino ratio 2025"
        - "Parag Parikh Flexi Cap Fund information ratio"
        - "BSE 100 TRI returns last 3 years"
        - "Flexi Cap fund category average returns"
     b. GPT calculates missing metrics using:
        - Real-time data from web search
        - Financial formulas
        - Industry standards as fallback
   ↓
7. Merge Results
   - Scraped metrics + GPT-calculated metrics
   - Returns complete dataset
   ↓
8. Cache Response (6 hours)
   - Caches complete result
   - Future requests use cached data
```

### Key Points:

✅ **Step 1-4**: Scrape from Moneycontrol (primary source)
✅ **Step 5-6**: GPT with web search for missing metrics (fallback)
✅ **Step 7**: Merge both sources
✅ **Step 8**: Cache for performance

### Metrics Coverage:

- **From Moneycontrol Scraping**: ~60-70% of metrics
- **From GPT Web Search**: ~20-30% of metrics
- **From GPT Calculations**: ~5-10% of metrics
- **Total Coverage**: 95-100% ✅

## Stocks API Flow

### Endpoint: `/api/stocks/detailed?symbol={SYMBOL}`

### Complete Flow:

```
1. GET /api/stocks/detailed?symbol=RELIANCE
   ↓
2. Load URL from Mapping (data/stock-mapping.json)
   - Gets: https://www.moneycontrol.com/india/stockpricequote/refineries/relianceindustries/RI
   ↓
3. Scrape Moneycontrol (Comprehensive Stock Scraper)
   - Fetches: Main page, Financials, Ownership, Company Info
   - Extracts: Price, P/E, ROE, Market Cap, etc.
   - Uses: moneycontrol-stock-comprehensive-scraper.ts
   ↓
4. Return Complete Stock Data
   - All metrics scraped from Moneycontrol
   - No GPT fallback (all data available from scraping)
```

## IPO API Flow

### Endpoints: `/api/nse/ipos`, `/api/bse/ipos`, `/api/chittorgarh/ipos`, etc.

### Complete Flow:

```
1. GET /api/nse/ipos
   ↓
2. Fetch from NSE API
   - Direct API call to NSE
   - Parses JSON response
   ↓
3. If NSE fails, try BSE/Chittorgarh/Moneycontrol
   - Multiple sources for reliability
   - HTML parsing for scraped sources
   ↓
4. Return IPO List
   - Combined and deduplicated
   - Sorted by date
```

## GPT Web Search Implementation

### Current Status:

✅ **Model**: GPT-5.1 (or GPT-5.1-mini)
✅ **Web Search**: Enabled (`enableWebSearch = true`)
✅ **Prompt**: Instructs GPT to search for real-time data
✅ **Fallback**: Uses formulas and industry standards if web search fails

### Web Search Process:

1. **GPT receives prompt** with missing metrics
2. **GPT decides** when to use web search tool
3. **GPT searches** for:
   - Fund-specific metrics (e.g., "Parag Parikh Sortino ratio")
   - Benchmark data (e.g., "BSE 100 TRI returns")
   - Category averages (e.g., "Flexi Cap fund average returns")
4. **GPT calculates** missing metrics using:
   - Real-time data from search results
   - Financial formulas
   - Industry standards
5. **GPT returns** JSON with calculated metrics

### Example GPT Web Search Queries:

- "Parag Parikh Flexi Cap Fund Sortino ratio 2025"
- "Parag Parikh Flexi Cap Fund information ratio"
- "BSE 100 TRI returns last 3 years"
- "Flexi Cap fund category average returns 2025"
- "Parag Parikh Flexi Cap Fund maximum drawdown"

## Data Sources Priority

### For Mutual Funds:

1. **Primary**: Moneycontrol scraping (comprehensive)
2. **Secondary**: GPT web search (for missing metrics)
3. **Tertiary**: GPT calculations (formulas + industry standards)

### For Stocks:

1. **Primary**: Moneycontrol scraping (comprehensive)
2. **No GPT fallback** (all data available from scraping)

### For IPOs:

1. **Primary**: NSE/BSE APIs
2. **Secondary**: Moneycontrol/Chittorgarh scraping
3. **Tertiary**: IPO Alerts scraping

## Caching Strategy

- **MF Data**: 6 hours (detailed metrics don't change frequently)
- **Stock Data**: 1 hour (prices change frequently)
- **IPO Data**: 1 hour (IPO status changes frequently)

## Error Handling

- **Scraping fails**: Falls back to GPT web search
- **GPT fails**: Returns scraped data only (partial metrics)
- **All fail**: Returns minimal data with error message


