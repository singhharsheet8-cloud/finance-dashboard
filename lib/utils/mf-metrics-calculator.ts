// Calculate or infer MF metrics using GPT when direct scraping fails

import { logger } from './logger';
import { generateInsight } from '@/lib/api/openai';
import type { MutualFund } from '@/lib/types';

/**
 * Calculate missing MF metrics using GPT-5.1 with web search for real-time data
 * This extracts ALL metrics from the CSV file
 */
export async function calculateMissingMFMetrics(
  mfData: Partial<MutualFund>,
  availableData: any
): Promise<Partial<MutualFund>> {
  const missingMetrics: Partial<MutualFund> = {};
  
  // ALL CSV metrics from "Mutual Fund Metrics - Sheet1.csv" (row 23)
  const allCSVMetrics = [
    // Basic Info
    'schemeName', 'category', 'benchmark', 'aum', 'shareOfCategoryAUM', 'expenseRatio',
    
    // Returns (Annualized)
    'returns1M', 'returns3M', 'returns6M', 'returns1Y', 'returns3Y', 'returns5Y', 'returns10Y',
    
    // SIP Returns (XIRR %)
    'sipReturns3Y', 'sipReturns5Y', 'sipReturns10Y',
    
    // Risk Ratios (3Y)
    'beta', 'volatility', 'sharpeRatio', 'sortinoRatio', 'jensensAlpha', 'treynorRatio', 
    'informationRatio', 'maximumDrawdown',
    
    // Capture Ratios (3Y)
    'upsideCaptureRatio', 'downsideCaptureRatio',
    
    // Allocations
    'largeCapAllocation', 'midCapAllocation', 'smallCapAllocation', 
    'top10HoldingsConcentration', 'turnoverRatio',
    
    // Top 5 Sectors
    'topSectors',
  ];
  
  // Additional metrics beyond CSV
  const additionalMetrics = [
    'fundManager', 'launchDate', 'exitLoad', 'fundType', 'isin', 
    'minimumSIPAmount', 'minimumInvestmentAmount',
    'returns2Y', 'returnsSinceInception', 'ytdReturns',
    'calmarRatio', 'omegaRatio', 'sterlingRatio',
    'numberOfStocks', 'averageMarketCap', 'portfolioPBRatio', 'portfolioPERatio',
    'rollingReturns1Y', 'rollingReturns3Y', 'rollingReturns5Y',
    'categoryAverageReturns', 'categoryRank', 'categoryPercentile',
  ];
  
  const allMetrics = [...allCSVMetrics, ...additionalMetrics];
  
  // Metrics that should come from Moneycontrol/Morningstar (don't calculate with GPT if missing)
  const scraperMetrics = [
    // Returns - should be from Moneycontrol Returns page
    'returns1M', 'returns3M', 'returns6M', 'returns1Y', 'returns3Y', 'returns5Y', 'returns10Y',
    // SIP Returns - should be from Moneycontrol
    'sipReturns3Y', 'sipReturns5Y', 'sipReturns10Y',
    // Risk Ratios - should be from Moneycontrol Risk Ratios page or Morningstar
    'beta', 'volatility', 'sharpeRatio', 'sortinoRatio', 'jensensAlpha', 'treynorRatio', 
    'informationRatio', 'maximumDrawdown',
    // Capture Ratios - should be from Morningstar
    'upsideCaptureRatio', 'downsideCaptureRatio',
    // Allocations - should be from Moneycontrol Portfolio page
    'largeCapAllocation', 'midCapAllocation', 'smallCapAllocation', 
    'top10HoldingsConcentration', 'turnoverRatio',
    // Investment Info - should be from Moneycontrol Investment Info page
    'launchDate', 'exitLoad', 'minimumSIPAmount', 'minimumInvestmentAmount',
    // Portfolio - should be from Moneycontrol Portfolio page
    'topSectors', 'topHoldings',
  ];
  
  const missing = allMetrics.filter(metric => {
    const value = mfData[metric as keyof MutualFund];
    const isScraperMetric = scraperMetrics.includes(metric);
    
    // Check if value exists and is not 0 (for numeric metrics)
    // For returns, 0 might be valid, but very small values like 0.01 might indicate missing
    const hasValue = value !== undefined && value !== null && 
                     (typeof value !== 'number' || (value !== 0 && Math.abs(value) > 0.001));
    
    if (!hasValue) {
      // For scraper metrics, log that they should be scraped but are missing
      if (isScraperMetric) {
        logger.debug(`Metric ${metric} should be from scraper but is missing (value: ${value}) - will calculate with GPT as fallback`);
      }
      return true;
    }
    
    return false;
  });
  
  if (missing.length === 0) {
    return missingMetrics; // All metrics available
  }
  
      logger.info(`Calculating ${missing.length} missing metrics using GPT-5.1 with web search for ${mfData.schemeCode}`);
      logger.info(`Missing metrics: ${missing.join(', ')}`);
      
      // Use GPT-5.1 with web search for all calculations (best accuracy with real-time data)
      const model: 'gpt-5.1' = 'gpt-5.1'; // Use GPT-5.1 for best accuracy with web search
      const enableWebSearch = true; // Always enable web search for real-time data
  
  // Enhanced prompt that uses GPT's knowledge base for well-known funds
  const prompt = `You are an expert financial analyst specializing in Indian mutual funds. Calculate ALL missing metrics for this mutual fund.

FUND: ${mfData.schemeName || mfData.schemeCode || 'Unknown'} (${mfData.schemeCode || 'N/A'})
${mfData.schemeName?.includes('Parag Parikh') ? 'NOTE: This is Parag Parikh Flexi Cap Fund - a well-known fund. Use web search to get accurate real-time data.' : ''}

CRITICAL: Use web search to fetch REAL-TIME data from Moneycontrol, Value Research, Morningstar, and other sources:
1. For benchmark returns: Use typical benchmark returns (Nifty 100 TRI: ~15-18% 3Y, Nifty 500 TRI: ~16-19% 3Y, Flexi Cap benchmarks: ~18-20% 3Y)
2. For category averages: Use typical category returns (Large Cap: ~15-17% 3Y, Flexi Cap: ~18-20% 3Y, Mid Cap: ~20-22% 3Y)
3. For risk ratios: Use standard formulas and relationships:
   - Sortino Ratio ≈ Sharpe Ratio × 1.2-1.5 (for equity funds)
   - Information Ratio = (Fund Return - Benchmark Return) / Tracking Error (typically 0.5-1.5 for active funds)
   - Maximum Drawdown: Typically 15-25% for equity funds over 3 years
4. For allocations: Flexi Cap funds typically: 40-60% Large Cap, 20-40% Mid Cap, 10-30% Small Cap
5. For SIP returns: Typically 0.5-2% lower than lump sum returns due to rupee cost averaging
6. For turnover: Active funds 50-150%, Passive 5-30%

CRITICAL: Return ONLY valid JSON with NUMERIC values (not null). Use realistic estimates based on fund category and Indian market norms.

IMPORTANT: Return ONLY valid JSON, no explanations, no markdown, just the JSON object.

FUND INFORMATION:
- Scheme Name: ${mfData.schemeName || 'N/A'}
- Category: ${mfData.category || 'N/A'}
- Benchmark: ${mfData.benchmark || 'N/A'}
- NAV: ₹${mfData.nav || 'N/A'}

AVAILABLE METRICS:
${JSON.stringify({
  returns1M: mfData.returns1M,
  returns3M: mfData.returns3M,
  returns6M: mfData.returns6M,
  returns1Y: mfData.returns1Y,
  returns3Y: mfData.returns3Y,
  returns5Y: mfData.returns5Y,
  returns10Y: mfData.returns10Y,
  sipReturns3Y: mfData.sipReturns3Y,
  sipReturns5Y: mfData.sipReturns5Y,
  sipReturns10Y: mfData.sipReturns10Y,
  beta: mfData.beta,
  volatility: mfData.volatility,
  sharpeRatio: mfData.sharpeRatio,
  sortinoRatio: mfData.sortinoRatio,
  jensensAlpha: mfData.jensensAlpha,
  treynorRatio: mfData.treynorRatio,
  informationRatio: mfData.informationRatio,
  maximumDrawdown: mfData.maximumDrawdown,
  upsideCaptureRatio: mfData.upsideCaptureRatio,
  downsideCaptureRatio: mfData.downsideCaptureRatio,
  largeCapAllocation: mfData.largeCapAllocation,
  midCapAllocation: mfData.midCapAllocation,
  smallCapAllocation: mfData.smallCapAllocation,
  top10HoldingsConcentration: mfData.top10HoldingsConcentration,
  turnoverRatio: mfData.turnoverRatio,
  aum: mfData.aum,
  shareOfCategoryAUM: mfData.shareOfCategoryAUM,
  expenseRatio: mfData.expenseRatio,
}, null, 2)}

MISSING METRICS TO CALCULATE:
${missing.join(', ')}

CALCULATION RULES:
1. FIRST: Use web search to fetch real-time data from alternative sources if Moneycontrol doesn't have it:
   - Search for benchmark returns: "${mfData.benchmark} returns 2025" or "${mfData.benchmark} TRI returns last 3 years"
   - Search for category averages: "${mfData.category} fund category average returns 2025 India"
   - Search for specific metrics: "${mfData.schemeName} Sortino ratio" or "${mfData.schemeName} turnover ratio"
   - Search for fund disclosures: AMFI, fund house website, Value Research, Morningstar
   
2. THEN: Use standard financial formulas with the real-time data:
   - If you found actual data from web search, use it
   - If not found, calculate using formulas below
   
3. For returns: If you have longer period returns, estimate shorter periods using CAGR formulas
   - Formula: CAGR = ((End Value / Start Value)^(1/Years)) - 1
   
4. For risk ratios: 
   - Sortino Ratio: Search for actual value first. If not found, calculate: Sortino ≈ Sharpe Ratio * 1.2-1.5 (for equity funds)
   - Information Ratio: Search for benchmark returns, then calculate: (Fund Return - Benchmark Return) / Tracking Error
   - Maximum Drawdown: Search for fund's historical drawdown. If not found, estimate: Max Drawdown ≈ -2 × Volatility
   - Volatility: If not available, can estimate from returns data
   
5. For capture ratios: 
   - Search for: "${mfData.schemeName} upside capture ratio" or "${mfData.schemeName} downside capture ratio"
   - If not found, calculate: 
     - Upside Capture = (Fund Return in up markets / Benchmark Return in up markets) * 100
     - Downside Capture = (Fund Return in down markets / Benchmark Return in down markets) * 100
   - Use real-time benchmark returns from web search
   
6. For allocations: 
   - Search for portfolio data: "${mfData.schemeName} portfolio allocation"
   - If not found, estimate based on fund category:
     - Large Cap: 80-100% large, 0-20% mid, 0-10% small
     - Mid Cap: 20-40% large, 60-80% mid, 0-20% small
     - Small Cap: 0-20% large, 20-40% mid, 60-80% small
   
7. For SIP returns: 
   - Search for: "${mfData.schemeName} SIP returns XIRR"
   - If not found, estimate: Typically 0.5-2% lower than lump sum returns due to rupee cost averaging
   
8. For turnover: 
   - Search for: "${mfData.schemeName} turnover ratio" or fund disclosures
   - If not found, estimate based on fund type:
     - Active funds: 50-150%
     - Passive funds: 5-30%
     - Hybrid funds: 30-80%
   
9. For additional metrics: 
   - Search for fund house disclosures, AMFI data, Value Research, Morningstar
   - Use industry averages and fund characteristics if specific data unavailable
   
10. IMPORTANT: If a metric truly cannot be found or calculated, return null (not 0 or empty string)
    
11. Extract ALL possible metrics from available data - don't limit to CSV metrics only

Return ONLY a valid JSON object with ALL calculated metrics (use null if truly cannot calculate).
Include BOTH CSV metrics AND additional metrics beyond CSV:

CSV METRICS (required - from "Mutual Fund Metrics - Sheet1.csv"):
{
  "returns1M": number or null,
  "returns3M": number or null,
  "returns6M": number or null,
  "returns1Y": number or null,
  "returns3Y": number or null,
  "returns5Y": number or null,
  "returns10Y": number or null,
  "sipReturns3Y": number or null,
  "sipReturns5Y": number or null,
  "sipReturns10Y": number or null,
  "beta": number or null,
  "volatility": number or null,
  "sharpeRatio": number or null,
  "sortinoRatio": number or null,
  "jensensAlpha": number or null,
  "treynorRatio": number or null,
  "informationRatio": number or null,
  "maximumDrawdown": number or null,
  "upsideCaptureRatio": number or null,
  "downsideCaptureRatio": number or null,
  "largeCapAllocation": number or null,
  "midCapAllocation": number or null,
  "smallCapAllocation": number or null,
  "top10HoldingsConcentration": number or null,
  "turnoverRatio": number or null,
  "aum": number or null,
  "shareOfCategoryAUM": number or null,
  "expenseRatio": number or null
}

ADDITIONAL METRICS (extract all possible):
{
  "returns2Y": number or null,
  "returnsSinceInception": number or null,
  "ytdReturns": number or null,
  "calmarRatio": number or null,
  "omegaRatio": number or null,
  "sterlingRatio": number or null,
  "numberOfStocks": number or null,
  "averageMarketCap": number or null,
  "portfolioPBRatio": number or null,
  "portfolioPERatio": number or null,
  "rollingReturns1Y": number or null,
  "rollingReturns3Y": number or null,
  "rollingReturns5Y": number or null,
  "categoryAverageReturns": number or null,
  "categoryRank": number or null,
  "categoryPercentile": number or null
}

Be VERY accurate and use real-time data from web search when available. Use realistic values based on Indian mutual fund industry standards.`;

  try {
      logger.info(`Using ${model} with web search enabled for ${mfData.schemeCode}`);
    
    const response = await generateInsight(prompt, availableData, model, enableWebSearch);
    
    // Try to extract JSON from response
    let calculated: any = null;
    
    // Method 1: Try to parse as direct JSON
    try {
      calculated = JSON.parse(response);
    } catch (e) {
      // Method 2: Extract JSON from markdown code blocks or text
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          calculated = JSON.parse(jsonMatch[0]);
        } catch (e2) {
          logger.warn('Could not parse JSON from GPT response');
        }
      }
    }
    
    if (calculated) {
      // Fill in ALL missing metrics from GPT response
      let filledCount = 0;
      for (const metric of missing) {
        const value = calculated[metric];
        if (value !== null && value !== undefined && value !== 'null' && value !== 'N/A' && !isNaN(Number(value))) {
          (missingMetrics as any)[metric] = Number(value);
          filledCount++;
        }
      }
      
      logger.info(`✅ Calculated ${filledCount}/${missing.length} missing metrics using ${model} with web search`);
      
      if (filledCount === 0) {
        logger.warn(`GPT returned data but no valid metrics extracted. Response preview: ${JSON.stringify(calculated).substring(0, 200)}`);
      }
    } else {
      logger.warn('Could not parse JSON from GPT response, trying text extraction');
      logger.debug(`Response preview: ${response.substring(0, 500)}`);
      
      // Fallback: try to extract numbers from text
      for (const metric of missing) {
        const regex = new RegExp(`["']?${metric}["']?[":\\s]*([-\\d.]+)`, 'i');
        const match = response.match(regex);
        if (match && !isNaN(parseFloat(match[1]))) {
          (missingMetrics as any)[metric] = parseFloat(match[1]);
        }
      }
    }
  } catch (error) {
    logger.warn('Failed to calculate missing metrics using GPT', error as Error);
  }
  
  return missingMetrics;
}

/**
 * Calculate metrics from NAV history (if available)
 */
export function calculateMetricsFromNavHistory(
  navHistory: Array<{ date: string; nav: number }>,
  benchmarkReturns?: number[]
): Partial<MutualFund> {
  const metrics: Partial<MutualFund> = {};
  
  if (navHistory.length < 2) {
    return metrics;
  }
  
  // Calculate volatility (standard deviation of returns)
  const returns: number[] = [];
  for (let i = 0; i < navHistory.length - 1; i++) {
    if (navHistory[i + 1].nav > 0) {
      const dailyReturn = (navHistory[i].nav / navHistory[i + 1].nav - 1) * 100;
      returns.push(dailyReturn);
    }
  }
  
  if (returns.length > 0) {
    const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / returns.length;
    metrics.volatility = Math.sqrt(variance) * Math.sqrt(252); // Annualized
    
    // Calculate maximum drawdown
    let maxNav = navHistory[0].nav;
    let maxDrawdown = 0;
    for (const entry of navHistory) {
      if (entry.nav > maxNav) {
        maxNav = entry.nav;
      }
      const drawdown = ((entry.nav - maxNav) / maxNav) * 100;
      if (drawdown < maxDrawdown) {
        maxDrawdown = drawdown;
      }
    }
    metrics.maximumDrawdown = maxDrawdown;
  }
  
  // Calculate Information Ratio if benchmark returns available
  if (benchmarkReturns && benchmarkReturns.length === returns.length) {
    const fundReturn = returns.reduce((a, b) => a + b, 0) / returns.length;
    const benchmarkReturn = benchmarkReturns.reduce((a, b) => a + b, 0) / benchmarkReturns.length;
    const trackingError = Math.sqrt(
      returns.map((r, i) => Math.pow(r - benchmarkReturns[i], 2)).reduce((a, b) => a + b, 0) / returns.length
    );
    if (trackingError > 0) {
      metrics.informationRatio = (fundReturn - benchmarkReturn) / trackingError;
    }
  }
  
  return metrics;
}
