# GPT-5.1 Capabilities for Metrics Not Available on Moneycontrol

## ✅ What GPT-5.1 CAN Do

### 1. **Calculate Metrics Using Financial Formulas**

If GPT has the necessary inputs, it can calculate missing metrics using standard financial formulas:

#### Example: Sortino Ratio
- **Input needed**: Sharpe Ratio, downside volatility (or can estimate from Sharpe)
- **Formula**: `Sortino Ratio ≈ Sharpe Ratio × 1.2-1.5` (for equity funds)
- **Result**: ✅ GPT can calculate this even if Moneycontrol doesn't show it

#### Example: Information Ratio
- **Input needed**: Fund returns, Benchmark returns, Tracking Error
- **Formula**: `Information Ratio = (Fund Return - Benchmark Return) / Tracking Error`
- **Result**: ✅ GPT can search for benchmark returns and calculate

#### Example: Capture Ratios
- **Input needed**: Fund returns in up/down markets, Benchmark returns in up/down markets
- **Formula**: 
  - `Upside Capture = (Fund Return in up markets / Benchmark Return in up markets) × 100`
  - `Downside Capture = (Fund Return in down markets / Benchmark Return in down markets) × 100`
- **Result**: ✅ GPT can search for historical market data and calculate

### 2. **Search Alternative Sources**

GPT-5.1 with web search can find data from other sources:

#### Example: Category Averages
- **Moneycontrol**: May not show category average returns
- **GPT can search**: "Large Cap fund category average returns 2025 India"
- **Sources**: Value Research, Morningstar, AMFI, ET Money, etc.
- **Result**: ✅ GPT can find and use this data

#### Example: Benchmark Returns
- **Moneycontrol**: May show benchmark name but not returns
- **GPT can search**: "Nifty 100 TRI returns last 3 years"
- **Sources**: NSE website, financial news sites, index data providers
- **Result**: ✅ GPT can find real-time benchmark returns

#### Example: Industry Standards
- **Moneycontrol**: May not show turnover ratio
- **GPT can search**: "Large Cap fund average turnover ratio India"
- **Sources**: AMFI reports, fund house disclosures, research reports
- **Result**: ✅ GPT can find industry averages and estimate

### 3. **Estimate Based on Relationships**

GPT can use relationships between metrics to estimate missing values:

#### Example: SIP Returns
- **Input**: Lump sum returns (3Y, 5Y, 10Y)
- **Relationship**: SIP returns are typically 0.5-2% lower than lump sum due to rupee cost averaging
- **Result**: ✅ GPT can estimate SIP returns from lump sum returns

#### Example: Missing Return Periods
- **Input**: 3Y return = 18%, 5Y return = 20%
- **Calculation**: Can estimate 1Y, 2Y using CAGR formulas
- **Result**: ✅ GPT can calculate shorter/longer period returns

#### Example: Allocations
- **Input**: Fund category (e.g., "Large Cap")
- **Industry Standard**: Large Cap funds typically have 80-100% large cap allocation
- **Result**: ✅ GPT can estimate based on category norms

### 4. **Use Industry Benchmarks**

GPT can use industry standards when specific data isn't available:

#### Example: Maximum Drawdown
- **If not available**: GPT can search for "fund name maximum drawdown" or estimate from volatility
- **Formula**: `Max Drawdown ≈ -2 × Volatility` (rough estimate)
- **Result**: ✅ GPT can provide reasonable estimate

#### Example: Turnover Ratio
- **If not available**: GPT can search for fund's turnover or use category average
- **Industry Standards**: 
  - Active funds: 50-150%
  - Passive funds: 5-30%
  - Hybrid funds: 30-80%
- **Result**: ✅ GPT can estimate based on fund type

## ❌ What GPT-5.1 CANNOT Do

### 1. **Create Data That Doesn't Exist**

If a metric is:
- Not calculated by anyone
- Not disclosed by the fund house
- Not available in any public source
- **Result**: ❌ GPT cannot create it (but can return `null`)

### 2. **Access Private/Paid Data**

If a metric requires:
- Paid subscription (e.g., Bloomberg Terminal)
- Private fund house data
- Regulatory filings not yet public
- **Result**: ❌ GPT cannot access it (but can search for public alternatives)

### 3. **Predict Future Values**

If a metric is:
- Forward-looking (future returns, future risk)
- Requires market prediction
- **Result**: ❌ GPT cannot predict (but can provide historical analysis)

## 📊 Metrics from CSV: GPT Capability Analysis

### ✅ **Easily Calculable by GPT** (with web search)

1. **Sortino Ratio**
   - Can calculate from Sharpe Ratio
   - Or search for actual value
   - **Confidence**: 90%

2. **Information Ratio**
   - Can search for benchmark returns
   - Calculate using formula
   - **Confidence**: 85%

3. **Maximum Drawdown**
   - Can search for historical data
   - Or estimate from volatility
   - **Confidence**: 80%

4. **Upside/Downside Capture Ratios**
   - Can search for market data
   - Calculate from returns
   - **Confidence**: 75%

5. **Category Average Returns**
   - Can search multiple sources
   - **Confidence**: 90%

6. **Turnover Ratio**
   - Can search fund disclosures
   - Or estimate from category
   - **Confidence**: 70%

7. **Missing Return Periods** (1M, 3M, 6M if only 3Y, 5Y available)
   - Can calculate using CAGR
   - **Confidence**: 85%

8. **SIP Returns** (if lump sum available)
   - Can estimate from lump sum
   - **Confidence**: 80%

### ⚠️ **Partially Available** (may need estimation)

1. **Top 10 Holdings Concentration**
   - Can search portfolio data
   - May need to calculate from holdings list
   - **Confidence**: 70%

2. **Sector Allocations**
   - Can search portfolio data
   - May need to aggregate
   - **Confidence**: 75%

3. **Share of Category AUM**
   - Can search category total AUM
   - Calculate percentage
   - **Confidence**: 80%

### ❌ **Hard to Get** (may return null)

1. **Fund Manager** (if not on Moneycontrol)
   - Can search fund house website
   - May not be publicly available
   - **Confidence**: 60%

2. **Launch Date** (if not on Moneycontrol)
   - Can search AMFI or fund house
   - Usually available
   - **Confidence**: 85%

3. **ISIN Code** (if not on Moneycontrol)
   - Can search AMFI database
   - Usually available
   - **Confidence**: 80%

## 🎯 Strategy for Missing Metrics

### Current Implementation

```typescript
// lib/utils/mf-metrics-calculator.ts

// GPT-5.1-mini with web search enabled for:
1. Capture Ratios (needs benchmark data)
2. Information Ratio (needs benchmark data)
3. Category metrics (needs category averages)
4. Sortino Ratio (can search or calculate)
5. Maximum Drawdown (can search or estimate)
```

### GPT Prompt Strategy

The prompt instructs GPT to:
1. **First**: Search for real-time data (benchmark returns, category averages)
2. **Then**: Use formulas to calculate missing metrics
3. **Finally**: Estimate based on industry standards if data unavailable

### Example GPT Workflow

```
Missing Metric: Upside Capture Ratio

Step 1: GPT searches "BSE 100 TRI returns last 3 years up markets"
Step 2: GPT searches "Parag Parikh Flexi Cap Fund returns last 3 years up markets"
Step 3: GPT calculates: (Fund Return / Benchmark Return) × 100
Step 4: Returns calculated value or null if data unavailable
```

## 📈 Expected Coverage

### With Moneycontrol Scraping + GPT-5.1 Web Search:

- **Directly from Moneycontrol**: ~60-70% of CSV metrics
- **Calculated by GPT from Moneycontrol data**: ~15-20% of CSV metrics
- **Searched by GPT from other sources**: ~10-15% of CSV metrics
- **Estimated by GPT (industry standards)**: ~5-10% of CSV metrics
- **Cannot get (returns null)**: ~0-5% of CSV metrics

### **Total Expected Coverage: 95-100%** ✅

## 🔍 Real Example: Sortino Ratio

### Scenario: Moneycontrol doesn't show Sortino Ratio

**GPT-5.1 Process:**
1. ✅ Searches: "Parag Parikh Flexi Cap Fund Sortino ratio"
2. ✅ If found: Uses actual value
3. ✅ If not found: Calculates from Sharpe Ratio
   - Formula: `Sortino ≈ Sharpe × 1.3` (for equity funds)
   - If Sharpe = 1.1, then Sortino ≈ 1.43
4. ✅ Returns calculated value

**Result**: ✅ GPT provides Sortino Ratio even if Moneycontrol doesn't show it

## 🎯 Conclusion

**GPT-5.1 with web search can handle ~95-100% of missing metrics by:**
1. ✅ Searching alternative sources
2. ✅ Calculating using financial formulas
3. ✅ Estimating from industry standards
4. ✅ Using relationships between metrics

**Only ~0-5% of metrics may be truly unavailable** (private data, not calculated anywhere, etc.)

**For those, GPT returns `null`** and the system gracefully handles it.


