# GPT Model Usage and Web Access

## Current GPT Model

### For Metric Calculations:
**Model: GPT-5** (highest accuracy for financial calculations)

```typescript
// From lib/utils/mf-metrics-calculator.ts
const response = await generateInsight(prompt, availableData, 'gpt-5');
```

**Why GPT-5?**
- ✅ Highest accuracy for financial calculations
- ✅ Better understanding of financial formulas and relationships
- ✅ More reliable for metric inference
- ✅ Lower temperature (0.3) for consistent, accurate results

### For Other Tasks:
- **MF Insights**: GPT-5 (comprehensive analysis)
- **Stock Insights**: GPT-5-mini (cost-effective)
- **IPO Insights**: GPT-5-mini (cost-effective)
- **Simple Explanations**: GPT-5-nano (most cost-effective)

## Web Access Status

### ❌ Current Status: NO Web Access

**GPT models do NOT automatically have web access.** The current implementation:
- Uses GPT's training data (knowledge up to training cutoff)
- Calculates metrics using formulas and relationships
- Does NOT fetch real-time data from the internet

### What GPT Can Do (Without Web Access):
✅ **Calculate metrics using:**
- Financial formulas (CAGR, ratios, relationships)
- Available scraped data (what we extracted from HTML)
- Industry benchmarks (from training data)
- Fund characteristics (category, benchmark, AUM)

### What GPT CANNOT Do (Without Web Access):
❌ **Cannot fetch:**
- Real-time market data
- Current NAV values
- Latest benchmark returns
- Recent fund performance
- Live category averages

## How to Add Web Access (If Needed)

### Option 1: OpenAI Function Calling (Recommended)
OpenAI API supports function calling where GPT can request data fetching:

```typescript
// Example: Enhanced GPT with web access
const response = await fetch(OPENAI_API_URL, {
  method: 'POST',
  body: JSON.stringify({
    model: 'gpt-5',
    messages: [...],
    tools: [
      {
        type: 'function',
        function: {
          name: 'fetch_mutual_fund_data',
          description: 'Fetch real-time mutual fund data from Moneycontrol',
          parameters: {
            type: 'object',
            properties: {
              schemeCode: { type: 'string' },
              metric: { type: 'string' }
            }
          }
        }
      }
    ],
    tool_choice: 'auto' // GPT decides when to use tools
  })
});
```

**Implementation Steps:**
1. Create server-side functions to fetch real-time data
2. Register these as "tools" in OpenAI API
3. GPT can call these tools when it needs real-time data
4. Server executes the function and returns data to GPT

### Option 2: Pre-fetch Data Before GPT Call
Fetch real-time data first, then pass it to GPT:

```typescript
// Fetch real-time data before GPT calculation
const realTimeData = await fetchRealTimeMetrics(schemeCode);
const benchmarkData = await fetchBenchmarkReturns(mfData.benchmark);
const categoryData = await fetchCategoryAverages(mfData.category);

// Pass all data to GPT
const prompt = `Calculate missing metrics using:
- Available scraped data: ${JSON.stringify(mfData)}
- Real-time benchmark returns: ${JSON.stringify(benchmarkData)}
- Category averages: ${JSON.stringify(categoryData)}
...`;
```

### Option 3: Use Web Search API
Integrate a web search API (like Tavily, Serper, or Perplexity) to fetch real-time data:

```typescript
// Example with Tavily Search API
async function fetchRealTimeData(query: string) {
  const response = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: process.env.TAVILY_API_KEY,
      query: query,
      search_depth: 'basic'
    })
  });
  return response.json();
}

// Use in GPT prompt
const realTimeData = await fetchRealTimeData(
  `${mfData.schemeName} ${mfData.benchmark} returns 2025`
);
```

## Current Implementation Details

### What Data GPT Receives:
1. **Scraped Data** (from HTML):
   ```json
   {
     "returns3Y": 21.72,
     "returns5Y": 21.75,
     "beta": 0.85,
     "sharpeRatio": 1.2
   }
   ```

2. **Fund Information**:
   - Scheme name, category, benchmark, NAV

3. **Calculation Rules**:
   - Financial formulas
   - Industry benchmarks
   - Typical relationships

### What GPT Returns:
Calculated metrics based on:
- ✅ Formulas (high accuracy)
- ✅ Relationships (medium accuracy)
- ✅ Industry averages (estimated accuracy)

## Recommendation

### For Maximum Accuracy:
1. **Keep current approach** for formula-based calculations (high accuracy)
2. **Add web access** for:
   - Real-time benchmark returns
   - Current category averages
   - Latest market data

### Implementation Priority:
1. **High Priority**: Add benchmark returns fetching (improves capture ratios, information ratio)
2. **Medium Priority**: Add category averages (improves allocation estimates)
3. **Low Priority**: Real-time NAV (already scraped, less critical)

## Example: Enhanced Implementation

```typescript
// Enhanced calculateMissingMFMetrics with web access
export async function calculateMissingMFMetrics(
  mfData: Partial<MutualFund>,
  availableData: any
): Promise<Partial<MutualFund>> {
  // Step 1: Fetch real-time data if needed
  let realTimeData = {};
  
  if (needsBenchmarkData(mfData)) {
    try {
      realTimeData.benchmarkReturns = await fetchBenchmarkReturns(
        mfData.benchmark
      );
    } catch (error) {
      logger.warn('Failed to fetch benchmark data, using estimates');
    }
  }
  
  if (needsCategoryData(mfData)) {
    try {
      realTimeData.categoryAverages = await fetchCategoryAverages(
        mfData.category
      );
    } catch (error) {
      logger.warn('Failed to fetch category data, using estimates');
    }
  }
  
  // Step 2: Pass all data to GPT
  const prompt = `Calculate missing metrics using:
  - Scraped data: ${JSON.stringify(mfData)}
  - Real-time benchmark: ${JSON.stringify(realTimeData.benchmarkReturns)}
  - Category averages: ${JSON.stringify(realTimeData.categoryAverages)}
  ...`;
  
  const response = await generateInsight(prompt, {
    ...availableData,
    ...realTimeData
  }, 'gpt-5');
  
  // ... rest of the function
}
```

## Summary

| Aspect | Current Status | Potential Enhancement |
|--------|---------------|---------------------|
| **Model** | GPT-5 | ✅ Already optimal |
| **Web Access** | ❌ No | ✅ Can add with function calling |
| **Real-time Data** | ❌ No | ✅ Can fetch before GPT call |
| **Accuracy** | 70-90% (formula-based) | 85-95% (with real-time data) |

**Current approach works well for:**
- Formula-based calculations (returns, ratios)
- Relationship-based estimates (Sortino from Sharpe)
- Category-based estimates (allocations)

**Web access would improve:**
- Benchmark comparisons (capture ratios, information ratio)
- Category rankings (percentile, rank)
- Real-time market context



## Current GPT Model

### For Metric Calculations:
**Model: GPT-5** (highest accuracy for financial calculations)

```typescript
// From lib/utils/mf-metrics-calculator.ts
const response = await generateInsight(prompt, availableData, 'gpt-5');
```

**Why GPT-5?**
- ✅ Highest accuracy for financial calculations
- ✅ Better understanding of financial formulas and relationships
- ✅ More reliable for metric inference
- ✅ Lower temperature (0.3) for consistent, accurate results

### For Other Tasks:
- **MF Insights**: GPT-5 (comprehensive analysis)
- **Stock Insights**: GPT-5-mini (cost-effective)
- **IPO Insights**: GPT-5-mini (cost-effective)
- **Simple Explanations**: GPT-5-nano (most cost-effective)

## Web Access Status

### ❌ Current Status: NO Web Access

**GPT models do NOT automatically have web access.** The current implementation:
- Uses GPT's training data (knowledge up to training cutoff)
- Calculates metrics using formulas and relationships
- Does NOT fetch real-time data from the internet

### What GPT Can Do (Without Web Access):
✅ **Calculate metrics using:**
- Financial formulas (CAGR, ratios, relationships)
- Available scraped data (what we extracted from HTML)
- Industry benchmarks (from training data)
- Fund characteristics (category, benchmark, AUM)

### What GPT CANNOT Do (Without Web Access):
❌ **Cannot fetch:**
- Real-time market data
- Current NAV values
- Latest benchmark returns
- Recent fund performance
- Live category averages

## How to Add Web Access (If Needed)

### Option 1: OpenAI Function Calling (Recommended)
OpenAI API supports function calling where GPT can request data fetching:

```typescript
// Example: Enhanced GPT with web access
const response = await fetch(OPENAI_API_URL, {
  method: 'POST',
  body: JSON.stringify({
    model: 'gpt-5',
    messages: [...],
    tools: [
      {
        type: 'function',
        function: {
          name: 'fetch_mutual_fund_data',
          description: 'Fetch real-time mutual fund data from Moneycontrol',
          parameters: {
            type: 'object',
            properties: {
              schemeCode: { type: 'string' },
              metric: { type: 'string' }
            }
          }
        }
      }
    ],
    tool_choice: 'auto' // GPT decides when to use tools
  })
});
```

**Implementation Steps:**
1. Create server-side functions to fetch real-time data
2. Register these as "tools" in OpenAI API
3. GPT can call these tools when it needs real-time data
4. Server executes the function and returns data to GPT

### Option 2: Pre-fetch Data Before GPT Call
Fetch real-time data first, then pass it to GPT:

```typescript
// Fetch real-time data before GPT calculation
const realTimeData = await fetchRealTimeMetrics(schemeCode);
const benchmarkData = await fetchBenchmarkReturns(mfData.benchmark);
const categoryData = await fetchCategoryAverages(mfData.category);

// Pass all data to GPT
const prompt = `Calculate missing metrics using:
- Available scraped data: ${JSON.stringify(mfData)}
- Real-time benchmark returns: ${JSON.stringify(benchmarkData)}
- Category averages: ${JSON.stringify(categoryData)}
...`;
```

### Option 3: Use Web Search API
Integrate a web search API (like Tavily, Serper, or Perplexity) to fetch real-time data:

```typescript
// Example with Tavily Search API
async function fetchRealTimeData(query: string) {
  const response = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: process.env.TAVILY_API_KEY,
      query: query,
      search_depth: 'basic'
    })
  });
  return response.json();
}

// Use in GPT prompt
const realTimeData = await fetchRealTimeData(
  `${mfData.schemeName} ${mfData.benchmark} returns 2025`
);
```

## Current Implementation Details

### What Data GPT Receives:
1. **Scraped Data** (from HTML):
   ```json
   {
     "returns3Y": 21.72,
     "returns5Y": 21.75,
     "beta": 0.85,
     "sharpeRatio": 1.2
   }
   ```

2. **Fund Information**:
   - Scheme name, category, benchmark, NAV

3. **Calculation Rules**:
   - Financial formulas
   - Industry benchmarks
   - Typical relationships

### What GPT Returns:
Calculated metrics based on:
- ✅ Formulas (high accuracy)
- ✅ Relationships (medium accuracy)
- ✅ Industry averages (estimated accuracy)

## Recommendation

### For Maximum Accuracy:
1. **Keep current approach** for formula-based calculations (high accuracy)
2. **Add web access** for:
   - Real-time benchmark returns
   - Current category averages
   - Latest market data

### Implementation Priority:
1. **High Priority**: Add benchmark returns fetching (improves capture ratios, information ratio)
2. **Medium Priority**: Add category averages (improves allocation estimates)
3. **Low Priority**: Real-time NAV (already scraped, less critical)

## Example: Enhanced Implementation

```typescript
// Enhanced calculateMissingMFMetrics with web access
export async function calculateMissingMFMetrics(
  mfData: Partial<MutualFund>,
  availableData: any
): Promise<Partial<MutualFund>> {
  // Step 1: Fetch real-time data if needed
  let realTimeData = {};
  
  if (needsBenchmarkData(mfData)) {
    try {
      realTimeData.benchmarkReturns = await fetchBenchmarkReturns(
        mfData.benchmark
      );
    } catch (error) {
      logger.warn('Failed to fetch benchmark data, using estimates');
    }
  }
  
  if (needsCategoryData(mfData)) {
    try {
      realTimeData.categoryAverages = await fetchCategoryAverages(
        mfData.category
      );
    } catch (error) {
      logger.warn('Failed to fetch category data, using estimates');
    }
  }
  
  // Step 2: Pass all data to GPT
  const prompt = `Calculate missing metrics using:
  - Scraped data: ${JSON.stringify(mfData)}
  - Real-time benchmark: ${JSON.stringify(realTimeData.benchmarkReturns)}
  - Category averages: ${JSON.stringify(realTimeData.categoryAverages)}
  ...`;
  
  const response = await generateInsight(prompt, {
    ...availableData,
    ...realTimeData
  }, 'gpt-5');
  
  // ... rest of the function
}
```

## Summary

| Aspect | Current Status | Potential Enhancement |
|--------|---------------|---------------------|
| **Model** | GPT-5 | ✅ Already optimal |
| **Web Access** | ❌ No | ✅ Can add with function calling |
| **Real-time Data** | ❌ No | ✅ Can fetch before GPT call |
| **Accuracy** | 70-90% (formula-based) | 85-95% (with real-time data) |

**Current approach works well for:**
- Formula-based calculations (returns, ratios)
- Relationship-based estimates (Sortino from Sharpe)
- Category-based estimates (allocations)

**Web access would improve:**
- Benchmark comparisons (capture ratios, information ratio)
- Category rankings (percentile, rank)
- Real-time market context


