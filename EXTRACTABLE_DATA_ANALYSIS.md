# Extractable Data Analysis from Moneycontrol HTML Files

## Overview
This document lists ALL data that can be extracted from the provided Moneycontrol HTML files for Parag Parikh Flexi Cap Fund (MPP002).

## 1. Investment Info Page

### ✅ Directly Extractable:
- **Fund Managers**: 7 managers found
  - Mansi Kariya
  - Rajeev Thakkar
  - Raunak Onkar
  - Rukun Tarachandani
  - Raj Mehta
  - Tejas Soman
  - Aishwarya Dhar

- **Launch Date**: 24-May-2013

- **Expense Ratio**: 0.63% (category average: 0.74%)

- **Benchmark**: Nifty 500 TRI

- **ISIN Code**: INF879O01027

- **Exit Load**: 
  - 1.0% if sold before 730 days
  - 2.0% if sold before 365 days

- **Fund Type**: Open Ended Fund

- **AUM**: Available in Asset Monitor table (Total AUM for this Scheme)

- **Category Total AUM**: Available in Asset Monitor table

- **% of Assets in Category**: Available in Asset Monitor table

- **Minimum SIP Amount**: Field present (value may need extraction)

- **Minimum Investment Amount (First Time)**: Field present

- **Minimum Investment Amount (Additional Purchase)**: Field present

## 2. Returns Page

### ✅ Directly Extractable:
- **Absolute Returns**:
  - 1 Week: 0.46%
  - 1 Month: -0.96%
  - 3 Month: 3.56%
  - 6 Month: 5.24%
  - YTD: 7.86%
  - 1 Year: 9.13%
  - 2 Year: 42.96% (19.45% annualized)
  - 3 Year: 80.61% (21.72% annualized)
  - 5 Year: 167.66% (21.75% annualized)

- **Annualised Returns**: Available for all periods

- **SIP Returns**:
  - 1 Year: 6.29% (11.8% annualized)
  - 2 Year: 14.05% (13.16% annualized)
  - 3 Year: 32.21% (18.95% annualized)
  - 5 Year: 61.03% (19.1% annualized)
  - 10 Year: 191.5% (20.28% annualized)

- **Category Rank**: Available (e.g., 8/39 for 1 Year)

- **Benchmark Returns**: Available for comparison

## 3. Risk Ratios Page

### ✅ Directly Extractable:
- **Standard Deviation**: Available (from `ul.risk_ratios` structure)
- **Beta**: Available
- **Sharpe Ratio**: Available
- **Treynor's Ratio**: Available
- **Jensen's Alpha**: Available

### ⚠️ Potentially Available (need to verify extraction):
- **Sortino Ratio**: May be present
- **Information Ratio**: May be present
- **Maximum Drawdown**: May be present
- **Upside Capture Ratio**: May be present
- **Downside Capture Ratio**: May be present

## 4. Main NAV Page

### ✅ Directly Extractable:
- **NAV**: Current NAV value
- **NAV Date**: Date of NAV
- **Category**: Fund category (Flexi Cap Fund)
- **Fund Name**: Full scheme name
- **Scheme Code**: MPP002

## 5. Additional Metrics (Can be Calculated/Inferred via GPT)

### Returns Metrics:
- Returns 2Y (if not directly available)
- Returns Since Inception (if not directly available)
- YTD Returns (if not directly available)
- Rolling Returns (1Y, 3Y, 5Y)

### Risk Metrics:
- Calmar Ratio (Annual Return / Maximum Drawdown)
- Omega Ratio
- Sterling Ratio

### Portfolio Metrics:
- Number of Stocks (can be estimated from category)
- Average Market Cap
- Portfolio P/B Ratio
- Portfolio P/E Ratio

### Performance Metrics:
- Category Average Returns
- Category Rank
- Category Percentile

### Fund Details:
- Fund House/AMC Name (PPFAS Mutual Fund)
- Exit Load Description (detailed)
- Since Inception Returns

## Summary

### Total Extractable Metrics:
- **CSV Metrics**: ~43 metrics (from Mutual Fund Metrics CSV)
- **Additional Metrics**: ~15+ additional metrics
- **Total**: ~58+ metrics per fund

### Extraction Status:
- ✅ **Directly Extractable**: ~30 metrics (from HTML scraping)
- ⚠️ **Partially Extractable**: ~10 metrics (need better selectors)
- 🤖 **GPT Calculable**: ~18 metrics (using GPT-5 for inference)

### Next Steps:
1. Enhance HTML scraper to extract all directly available metrics
2. Use GPT-5 to calculate/infer missing metrics based on available data
3. Combine both sources for comprehensive metric coverage



## Overview
This document lists ALL data that can be extracted from the provided Moneycontrol HTML files for Parag Parikh Flexi Cap Fund (MPP002).

## 1. Investment Info Page

### ✅ Directly Extractable:
- **Fund Managers**: 7 managers found
  - Mansi Kariya
  - Rajeev Thakkar
  - Raunak Onkar
  - Rukun Tarachandani
  - Raj Mehta
  - Tejas Soman
  - Aishwarya Dhar

- **Launch Date**: 24-May-2013

- **Expense Ratio**: 0.63% (category average: 0.74%)

- **Benchmark**: Nifty 500 TRI

- **ISIN Code**: INF879O01027

- **Exit Load**: 
  - 1.0% if sold before 730 days
  - 2.0% if sold before 365 days

- **Fund Type**: Open Ended Fund

- **AUM**: Available in Asset Monitor table (Total AUM for this Scheme)

- **Category Total AUM**: Available in Asset Monitor table

- **% of Assets in Category**: Available in Asset Monitor table

- **Minimum SIP Amount**: Field present (value may need extraction)

- **Minimum Investment Amount (First Time)**: Field present

- **Minimum Investment Amount (Additional Purchase)**: Field present

## 2. Returns Page

### ✅ Directly Extractable:
- **Absolute Returns**:
  - 1 Week: 0.46%
  - 1 Month: -0.96%
  - 3 Month: 3.56%
  - 6 Month: 5.24%
  - YTD: 7.86%
  - 1 Year: 9.13%
  - 2 Year: 42.96% (19.45% annualized)
  - 3 Year: 80.61% (21.72% annualized)
  - 5 Year: 167.66% (21.75% annualized)

- **Annualised Returns**: Available for all periods

- **SIP Returns**:
  - 1 Year: 6.29% (11.8% annualized)
  - 2 Year: 14.05% (13.16% annualized)
  - 3 Year: 32.21% (18.95% annualized)
  - 5 Year: 61.03% (19.1% annualized)
  - 10 Year: 191.5% (20.28% annualized)

- **Category Rank**: Available (e.g., 8/39 for 1 Year)

- **Benchmark Returns**: Available for comparison

## 3. Risk Ratios Page

### ✅ Directly Extractable:
- **Standard Deviation**: Available (from `ul.risk_ratios` structure)
- **Beta**: Available
- **Sharpe Ratio**: Available
- **Treynor's Ratio**: Available
- **Jensen's Alpha**: Available

### ⚠️ Potentially Available (need to verify extraction):
- **Sortino Ratio**: May be present
- **Information Ratio**: May be present
- **Maximum Drawdown**: May be present
- **Upside Capture Ratio**: May be present
- **Downside Capture Ratio**: May be present

## 4. Main NAV Page

### ✅ Directly Extractable:
- **NAV**: Current NAV value
- **NAV Date**: Date of NAV
- **Category**: Fund category (Flexi Cap Fund)
- **Fund Name**: Full scheme name
- **Scheme Code**: MPP002

## 5. Additional Metrics (Can be Calculated/Inferred via GPT)

### Returns Metrics:
- Returns 2Y (if not directly available)
- Returns Since Inception (if not directly available)
- YTD Returns (if not directly available)
- Rolling Returns (1Y, 3Y, 5Y)

### Risk Metrics:
- Calmar Ratio (Annual Return / Maximum Drawdown)
- Omega Ratio
- Sterling Ratio

### Portfolio Metrics:
- Number of Stocks (can be estimated from category)
- Average Market Cap
- Portfolio P/B Ratio
- Portfolio P/E Ratio

### Performance Metrics:
- Category Average Returns
- Category Rank
- Category Percentile

### Fund Details:
- Fund House/AMC Name (PPFAS Mutual Fund)
- Exit Load Description (detailed)
- Since Inception Returns

## Summary

### Total Extractable Metrics:
- **CSV Metrics**: ~43 metrics (from Mutual Fund Metrics CSV)
- **Additional Metrics**: ~15+ additional metrics
- **Total**: ~58+ metrics per fund

### Extraction Status:
- ✅ **Directly Extractable**: ~30 metrics (from HTML scraping)
- ⚠️ **Partially Extractable**: ~10 metrics (need better selectors)
- 🤖 **GPT Calculable**: ~18 metrics (using GPT-5 for inference)

### Next Steps:
1. Enhance HTML scraper to extract all directly available metrics
2. Use GPT-5 to calculate/infer missing metrics based on available data
3. Combine both sources for comprehensive metric coverage


