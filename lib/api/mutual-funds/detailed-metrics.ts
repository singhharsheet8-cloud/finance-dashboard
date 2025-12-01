// Fetch detailed mutual fund metrics (Sharpe, Sortino, Beta, etc.)
// Sources: Value Research, Moneycontrol, AMFI

import type { MutualFund } from '@/lib/types';
import { fetchWithRetry } from '@/lib/utils/retry';
import { logger } from '@/lib/utils/logger';
import { getCachedOrFetch, generateCacheKey } from '@/lib/utils/cache';

/**
 * Fetch detailed MF metrics from Value Research
 * Value Research has comprehensive risk metrics
 */
async function fetchFromValueResearch(schemeCode: string): Promise<Partial<MutualFund> | null> {
  try {
    // Value Research URL pattern
    const url = `https://www.valueresearchonline.com/funds/${schemeCode}`;
    
    const response = await fetchWithRetry(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      signal: AbortSignal.timeout(15000),
      retry: { maxRetries: 2, initialDelay: 1000 },
    });
    
    if (response.ok) {
      const html = await response.text();
      return parseValueResearchMetrics(html);
    }
  } catch (error) {
    logger.error(`Value Research fetch failed for ${schemeCode}`, error as Error);
  }
  return null;
}

/**
 * Parse Value Research HTML for metrics
 */
function parseValueResearchMetrics(html: string): Partial<MutualFund> {
  const metrics: Partial<MutualFund> = {};
  
  // Extract metrics using regex patterns (Value Research specific)
  // These patterns would need to be adjusted based on actual HTML structure
  
  // Sharpe Ratio
  const sharpeMatch = html.match(/Sharpe Ratio[^>]*>([\d.]+)/i);
  if (sharpeMatch) {
    metrics.sharpeRatio = parseFloat(sharpeMatch[1]);
  }
  
  // Sortino Ratio
  const sortinoMatch = html.match(/Sortino Ratio[^>]*>([\d.]+)/i);
  if (sortinoMatch) {
    metrics.sortinoRatio = parseFloat(sortinoMatch[1]);
  }
  
  // Beta
  const betaMatch = html.match(/Beta[^>]*>([\d.]+)/i);
  if (betaMatch) {
    metrics.beta = parseFloat(betaMatch[1]);
  }
  
  // Jensen's Alpha
  const alphaMatch = html.match(/Alpha[^>]*>([\d.]+)/i);
  if (alphaMatch) {
    metrics.jensensAlpha = parseFloat(alphaMatch[1]);
  }
  
  // Volatility (Standard Deviation)
  const volatilityMatch = html.match(/Volatility[^>]*>([\d.]+)%/i);
  if (volatilityMatch) {
    metrics.volatility = parseFloat(volatilityMatch[1]);
  }
  
  // Maximum Drawdown
  const drawdownMatch = html.match(/Maximum Drawdown[^>]*>([\d.-]+)%/i);
  if (drawdownMatch) {
    metrics.maximumDrawdown = parseFloat(drawdownMatch[1]);
  }
  
  return metrics;
}

/**
 * Fetch detailed metrics from Moneycontrol
 */
async function fetchFromMoneycontrolDetailed(schemeCode: string): Promise<Partial<MutualFund> | null> {
  try {
    const url = `https://www.moneycontrol.com/mutual-funds/nav/${schemeCode}`;
    
    const response = await fetchWithRetry(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      signal: AbortSignal.timeout(15000),
      retry: { maxRetries: 2, initialDelay: 1000 },
    });
    
    if (response.ok) {
      const html = await response.text();
      return parseMoneycontrolDetailedMetrics(html);
    }
  } catch (error) {
    logger.error(`Moneycontrol detailed fetch failed for ${schemeCode}`, error as Error);
  }
  return null;
}

/**
 * Parse Moneycontrol detailed metrics
 */
function parseMoneycontrolDetailedMetrics(html: string): Partial<MutualFund> {
  const metrics: Partial<MutualFund> = {};
  
  // Extract allocations
  const largeCapMatch = html.match(/Large Cap[^>]*>([\d.]+)%/i);
  if (largeCapMatch) {
    metrics.largeCapAllocation = parseFloat(largeCapMatch[1]);
  }
  
  const midCapMatch = html.match(/Mid Cap[^>]*>([\d.]+)%/i);
  if (midCapMatch) {
    metrics.midCapAllocation = parseFloat(midCapMatch[1]);
  }
  
  const smallCapMatch = html.match(/Small Cap[^>]*>([\d.]+)%/i);
  if (smallCapMatch) {
    metrics.smallCapAllocation = parseFloat(smallCapMatch[1]);
  }
  
  // Top 10 Holdings Concentration
  const top10Match = html.match(/Top 10 Holdings[^>]*>([\d.]+)%/i);
  if (top10Match) {
    metrics.top10HoldingsConcentration = parseFloat(top10Match[1]);
  }
  
  return metrics;
}

/**
 * Get comprehensive MF metrics from multiple sources
 */
export async function getDetailedMFMetrics(schemeCode: string): Promise<Partial<MutualFund>> {
  const cacheKey = generateCacheKey('mf:detailed', schemeCode);
  
  return getCachedOrFetch(
    cacheKey,
    async () => {
      // Try multiple sources in parallel
      const [valueResearch, moneycontrol] = await Promise.allSettled([
        fetchFromValueResearch(schemeCode),
        fetchFromMoneycontrolDetailed(schemeCode),
      ]);
      
      const metrics: Partial<MutualFund> = {};
      
      // Merge results from all sources
      if (valueResearch.status === 'fulfilled' && valueResearch.value) {
        Object.assign(metrics, valueResearch.value);
      }
      
      if (moneycontrol.status === 'fulfilled' && moneycontrol.value) {
        Object.assign(metrics, moneycontrol.value);
      }
      
      logger.info(`Detailed metrics fetched for ${schemeCode}`, {
        schemeCode,
        metricsCount: Object.keys(metrics).length,
      });
      
      return metrics;
    },
    3600000 // Cache for 1 hour
  );
}

/**
 * Calculate additional metrics from NAV history
 */
export function calculateMetricsFromNavHistory(
  navHistory: Array<{ date: string; nav: number }>
): Partial<MutualFund> {
  if (navHistory.length < 2) {
    return {};
  }
  
  const metrics: Partial<MutualFund> = {};
  const navs = navHistory.map(h => h.nav);
  
  // Calculate volatility (standard deviation of returns)
  const returns = [];
  for (let i = 1; i < navs.length; i++) {
    const dailyReturn = (navs[i] - navs[i - 1]) / navs[i - 1];
    returns.push(dailyReturn);
  }
  
  if (returns.length > 0) {
    const meanReturn = returns.reduce((a, b) => a + b, 0) / returns.length;
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - meanReturn, 2), 0) / returns.length;
    metrics.volatility = Math.sqrt(variance) * Math.sqrt(252) * 100; // Annualized volatility
  }
  
  // Calculate maximum drawdown
  let maxNav = navs[0];
  let maxDrawdown = 0;
  
  for (const nav of navs) {
    if (nav > maxNav) {
      maxNav = nav;
    }
    const drawdown = ((maxNav - nav) / maxNav) * 100;
    if (drawdown > maxDrawdown) {
      maxDrawdown = drawdown;
    }
  }
  
  metrics.maximumDrawdown = maxDrawdown;
  
  return metrics;
}


