# Fund Mapping System - Complete Guide

## Overview

This system extracts fund links from **all PDFs** and **scrapes all performance tracker pages** to build a comprehensive mapping of scheme codes to Moneycontrol URLs.

## What It Does

1. **Extracts from PDFs**: Uses `pdftotext` (from poppler) to extract text from all "Historic Returns" PDFs
2. **Scrapes Performance Tracker Pages**: Scrapes all category pages (large-cap, mid-cap, small-cap, etc.)
3. **Builds Complete Mapping**: Combines both sources into one comprehensive mapping
4. **Saves to File**: Persists the mapping to `data/fund-mapping.json` for future use

## How to Use

### Option 1: Run the Script

```bash
npm run build-fund-mapping
```

### Option 2: Use the API

```bash
# Check if mapping exists
curl http://localhost:3000/api/build-mapping

# Build new mapping
curl -X POST http://localhost:3000/api/build-mapping
```

### Option 3: Programmatic

```typescript
import { getOrBuildFundMapping } from '@/lib/utils/build-fund-mapping';

const fundMap = await getOrBuildFundMapping();
const fund = fundMap.get('MAG725');
console.log(fund.url); // https://www.moneycontrol.com/mutual-funds/nav/...
```

## Data Sources

### PDFs (11 files found)
- Historic Returns - large cap fund
- Historic Returns - mid cap fund
- Historic Returns - small cap fund
- Historic Returns - large & mid cap fund
- Historic Returns - multi-cap fund
- Historic Returns - flexi cap fund
- Historic Returns - sectoral_thematic
- Historic Returns - elss
- Historic Returns - value fund
- Historic Returns - dividend yield fund
- moneycontrol.com_mutual-funds_performance-tracker_returns_multi-cap-fund.html.pdf

### Performance Tracker Pages
All categories are scraped from:
`https://www.moneycontrol.com/mutual-funds/performance-tracker/returns/{category}.html`

Categories include:
- large-cap-fund
- mid-cap-fund
- small-cap-fund
- large-and-mid-cap-fund
- multi-cap-fund
- flexi-cap-fund
- sectoral-thematic
- elss
- value-fund
- dividend-yield-fund
- And more...

## Output Files

- `data/fund-mapping.json`: Unique funds by scheme code (used by URL resolver)
- `data/all-funds.json`: All fund entries including duplicates (for reference)

## Integration

The URL resolver (`moneycontrol-url-resolver.ts`) automatically uses this mapping:

1. First tries to get URL from the mapping
2. Falls back to other methods if not found
3. Caches results for performance

## Tools Installed

- **poppler**: PDF text extraction (`pdftotext` command)
- **pdf-parse**: Node.js PDF parsing library (fallback)
- **cheerio**: HTML parsing for web scraping
- **axios**: HTTP client for robust requests
- **puppeteer**: Headless browser (for JavaScript-heavy pages)

## Performance

- PDF extraction: ~1-2 seconds per PDF
- Page scraping: ~2-3 seconds per page (with delays to avoid rate limiting)
- Total time: ~5-10 minutes for complete build (depending on number of categories)

## Caching

- Mapping is cached in `data/fund-mapping.json`
- In-memory cache for 24 hours
- File cache persists across restarts

## Next Steps

1. Run `npm run build-fund-mapping` to build the complete mapping
2. The URL resolver will automatically use it
3. All fund scraping will now have accurate URLs!



## Overview

This system extracts fund links from **all PDFs** and **scrapes all performance tracker pages** to build a comprehensive mapping of scheme codes to Moneycontrol URLs.

## What It Does

1. **Extracts from PDFs**: Uses `pdftotext` (from poppler) to extract text from all "Historic Returns" PDFs
2. **Scrapes Performance Tracker Pages**: Scrapes all category pages (large-cap, mid-cap, small-cap, etc.)
3. **Builds Complete Mapping**: Combines both sources into one comprehensive mapping
4. **Saves to File**: Persists the mapping to `data/fund-mapping.json` for future use

## How to Use

### Option 1: Run the Script

```bash
npm run build-fund-mapping
```

### Option 2: Use the API

```bash
# Check if mapping exists
curl http://localhost:3000/api/build-mapping

# Build new mapping
curl -X POST http://localhost:3000/api/build-mapping
```

### Option 3: Programmatic

```typescript
import { getOrBuildFundMapping } from '@/lib/utils/build-fund-mapping';

const fundMap = await getOrBuildFundMapping();
const fund = fundMap.get('MAG725');
console.log(fund.url); // https://www.moneycontrol.com/mutual-funds/nav/...
```

## Data Sources

### PDFs (11 files found)
- Historic Returns - large cap fund
- Historic Returns - mid cap fund
- Historic Returns - small cap fund
- Historic Returns - large & mid cap fund
- Historic Returns - multi-cap fund
- Historic Returns - flexi cap fund
- Historic Returns - sectoral_thematic
- Historic Returns - elss
- Historic Returns - value fund
- Historic Returns - dividend yield fund
- moneycontrol.com_mutual-funds_performance-tracker_returns_multi-cap-fund.html.pdf

### Performance Tracker Pages
All categories are scraped from:
`https://www.moneycontrol.com/mutual-funds/performance-tracker/returns/{category}.html`

Categories include:
- large-cap-fund
- mid-cap-fund
- small-cap-fund
- large-and-mid-cap-fund
- multi-cap-fund
- flexi-cap-fund
- sectoral-thematic
- elss
- value-fund
- dividend-yield-fund
- And more...

## Output Files

- `data/fund-mapping.json`: Unique funds by scheme code (used by URL resolver)
- `data/all-funds.json`: All fund entries including duplicates (for reference)

## Integration

The URL resolver (`moneycontrol-url-resolver.ts`) automatically uses this mapping:

1. First tries to get URL from the mapping
2. Falls back to other methods if not found
3. Caches results for performance

## Tools Installed

- **poppler**: PDF text extraction (`pdftotext` command)
- **pdf-parse**: Node.js PDF parsing library (fallback)
- **cheerio**: HTML parsing for web scraping
- **axios**: HTTP client for robust requests
- **puppeteer**: Headless browser (for JavaScript-heavy pages)

## Performance

- PDF extraction: ~1-2 seconds per PDF
- Page scraping: ~2-3 seconds per page (with delays to avoid rate limiting)
- Total time: ~5-10 minutes for complete build (depending on number of categories)

## Caching

- Mapping is cached in `data/fund-mapping.json`
- In-memory cache for 24 hours
- File cache persists across restarts

## Next Steps

1. Run `npm run build-fund-mapping` to build the complete mapping
2. The URL resolver will automatically use it
3. All fund scraping will now have accurate URLs!


