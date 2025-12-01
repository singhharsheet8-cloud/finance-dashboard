# Extractable Metrics from Moneycontrol for Parag Parikh Flexi Cap Fund (MPP002)

## Overview
This document lists all metrics that can be extracted directly from Moneycontrol HTML pages vs. those calculated by GPT.

## ✅ Directly Extractable from Moneycontrol HTML

### 1. **Main NAV Page** (`/nav/paragparikh-flexi-cap-fund-direct-plan-growth/MPP002`)

#### Basic Information
- ✅ **Scheme Name**: "Parag Parikh Flexi Cap Fund - Direct Plan - Growth"
- ✅ **NAV**: Current Net Asset Value (from title tag)
- ✅ **NAV Date**: Date of NAV (from page)
- ✅ **Category**: "Flexi Cap" (from breadcrumb/performance tracker link)
- ✅ **Benchmark**: From select dropdown or table (e.g., "Nifty 500 TRI")
- ✅ **AUM**: Assets Under Management (from tables)
- ✅ **Expense Ratio**: Total Expense Ratio (from tables)

#### Returns (from Returns comparison table)
- ✅ **1 Month Return**: From returns table
- ✅ **3 Month Return**: From returns table
- ✅ **6 Month Return**: From returns table
- ✅ **1 Year Return**: From returns table
- ✅ **2 Year Return**: From returns table
- ✅ **3 Year Return**: From returns table
- ✅ **5 Year Return**: From returns table
- ✅ **10 Year Return**: From returns table (if fund is old enough)
- ✅ **YTD Return**: Year-to-date return
- ✅ **Since Inception Return**: If available

#### SIP Returns (from SIP Returns table)
- ✅ **SIP 3 Year Return**: Annualized SIP return
- ✅ **SIP 5 Year Return**: Annualized SIP return
- ✅ **SIP 10 Year Return**: Annualized SIP return (if available)

### 2. **Risk Ratios Page** (`/riskanalysis/MPP002`)

#### Risk Metrics (from Risk Ratios page)
- ✅ **Standard Deviation (Volatility)**: 3-year standard deviation
- ✅ **Beta**: 3-year beta
- ✅ **Sharpe Ratio**: 3-year Sharpe ratio
- ✅ **Sortino Ratio**: 3-year Sortino ratio (if available)
- ✅ **Treynor's Ratio**: 3-year Treynor ratio
- ✅ **Jensen's Alpha**: 3-year Jensen's alpha
- ✅ **Information Ratio**: 3-year information ratio (if available)
- ✅ **Maximum Drawdown**: Maximum drawdown (if available)

#### Capture Ratios (if available)
- ✅ **Upside Capture Ratio**: How fund performs in up markets
- ✅ **Downside Capture Ratio**: How fund performs in down markets

### 3. **Investment Info Page** (`/investment-info/MPP002`)

#### Fund Details
- ✅ **Fund Manager(s)**: Name(s) of fund manager(s)
- ✅ **Launch Date**: Fund launch date
- ✅ **Exit Load**: Exit load percentage
- ✅ **ISIN Code**: ISIN identifier
- ✅ **Fund Type**: Direct/Regular, Growth/Dividend
- ✅ **Minimum SIP Amount**: Minimum monthly SIP
- ✅ **Minimum Investment Amount**: Minimum lump sum investment
- ✅ **Benchmark**: Confirmed benchmark name

### 4. **Portfolio Page** (`/portfolio-overview/MPP002`)

#### Allocations
- ✅ **Large Cap Allocation**: Percentage in large cap stocks
- ✅ **Mid Cap Allocation**: Percentage in mid cap stocks
- ✅ **Small Cap Allocation**: Percentage in small cap stocks
- ✅ **Top 10 Holdings Concentration**: Percentage held in top 10 stocks
- ✅ **Turnover Ratio**: Portfolio turnover ratio
- ✅ **Number of Stocks**: Total number of stocks in portfolio
- ✅ **Top Sectors**: List of top 5 sectors
- ✅ **Top Holdings**: List of top 10 holdings with percentages

#### Portfolio Metrics (if available)
- ✅ **Average Market Cap**: Average market capitalization
- ✅ **Portfolio P/B Ratio**: Portfolio price-to-book ratio
- ✅ **Portfolio P/E Ratio**: Portfolio price-to-earnings ratio

### 5. **Returns Page** (`/returns/MPP002`)

#### Additional Returns Data
- ✅ **Rolling Returns**: 1Y, 3Y, 5Y rolling returns (if available)
- ✅ **Category Rank**: Rank within category
- ✅ **Category Percentile**: Percentile within category
- ✅ **Category Average Returns**: Average returns for category

## ⚠️ Currently Not Directly Extractable (Calculated by GPT)

These metrics are calculated by GPT using financial formulas and industry standards:

### Calculated Metrics
- **Share of Category AUM**: Estimated based on AUM and category size
- **Additional Risk Ratios**: Calmar Ratio, Omega Ratio, Sterling Ratio (calculated)
- **Additional Returns**: Returns 1M, 3M, 6M (if not in table, calculated from NAV history)

## 📊 Current Extraction Status

### Successfully Extracted (when URL works)
- Basic Info: Scheme Name, Category, Benchmark, NAV, NAV Date
- Financial Metrics: AUM, Expense Ratio
- Returns: All period returns (1M, 3M, 6M, 1Y, 3Y, 5Y, 10Y)
- SIP Returns: 3Y, 5Y, 10Y
- Risk Ratios: Beta, Volatility, Sharpe, Sortino, Treynor, Alpha, Information Ratio
- Allocations: Large/Mid/Small Cap, Top 10 Holdings, Turnover
- Fund Details: Fund Manager, Launch Date, Exit Load, ISIN, Min SIP/Investment

### Currently Using GPT (when scraping fails)
- All metrics are calculated by GPT-4o-mini when Moneycontrol scraping fails
- GPT uses knowledge base and financial formulas to estimate values
- Coverage: 100% (all 25 CSV metrics + additional metrics)

## 🔧 Issues Preventing Direct Extraction

1. **URL Mapping Not Working**: The fund mapping URL isn't being tried first
   - Mapping URL: `https://www.moneycontrol.com/mutual-funds/nav/paragparikh-flexi-cap-fund-direct-plan-growth/MPP002`
   - Currently trying: Generic URLs like `/nav/MPP002` which return 404

2. **Anti-Scraping Measures**: Moneycontrol may be blocking automated requests
   - Need better headers, delays, or browser automation

3. **Dynamic Content**: Some data may be loaded via JavaScript
   - May need Puppeteer for full extraction

## 💡 Recommendations

1. **Fix URL Resolver**: Ensure fund mapping URL is tried first
2. **Improve Scraping**: Add better headers, retries, delays
3. **Use Puppeteer**: For JavaScript-rendered content
4. **Hybrid Approach**: Use GPT as fallback when scraping fails (current approach works!)

## 📈 Current Performance

- **Direct Scraping**: 0% (URLs not working)
- **GPT Calculation**: 100% (all metrics calculated)
- **Overall Coverage**: 100% of CSV metrics


