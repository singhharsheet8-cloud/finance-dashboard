// API route to fetch comprehensive MF metrics from Moneycontrol

import { NextRequest, NextResponse } from 'next/server';
import { validateSchemeCode } from '@/lib/utils/validation';
import { checkRateLimit, RATE_LIMITS } from '@/lib/utils/rate-limiter';
import { fetchWithRetry } from '@/lib/utils/retry';
import { logger } from '@/lib/utils/logger';
import { getCachedOrFetch, generateCacheKey } from '@/lib/utils/cache';
import { parseMoneycontrolMF } from '@/lib/utils/html-parser';
import { calculateMissingMFMetrics } from '@/lib/utils/mf-metrics-calculator';
import type { MutualFund } from '@/lib/types';

export async function GET(request: NextRequest) {
  const startTime = Date.now();
  const searchParams = request.nextUrl.searchParams;
  const schemeCode = searchParams.get('schemeCode');
  
  if (!schemeCode) {
    return NextResponse.json(
      { error: 'Scheme code is required' },
      { status: 400 }
    );
  }
  
  // Validate input
  if (!validateSchemeCode(schemeCode)) {
    return NextResponse.json(
      { error: 'Invalid scheme code format' },
      { status: 400 }
    );
  }
  
  // Check rate limit
  const rateLimitKey = `moneycontrol:mf:detailed:${schemeCode}`;
  const rateLimitCheck = checkRateLimit(rateLimitKey, RATE_LIMITS.MONEYCONTROL);
  
  if (!rateLimitCheck.allowed) {
    return NextResponse.json(
      {
        error: 'Rate limit exceeded',
        retryAfter: rateLimitCheck.retryAfter,
      },
      {
        status: 429,
        headers: {
          'Retry-After': Math.ceil((rateLimitCheck.retryAfter || 0) / 1000).toString(),
        },
      }
    );
  }
  
  try {
    // Check cache first (cache for 6 hours since detailed metrics don't change frequently)
    const cacheKey = generateCacheKey('moneycontrol:mf:detailed', schemeCode);
    const mfData = await getCachedOrFetch(
      cacheKey,
      async () => {
        // Try to get fund name from multiple sources for URL generation
        let fundName: string | undefined;
        
        // Try MFAPI.in first
        try {
          const mfapiResponse = await fetch(`https://api.mfapi.in/mf/${schemeCode}`, {
            signal: AbortSignal.timeout(5000),
          });
          if (mfapiResponse.ok) {
            const mfapiData = await mfapiResponse.json();
            fundName = mfapiData.meta?.scheme_name;
          }
        } catch (error) {
          // Continue - MFAPI.in might not have alphanumeric codes
        }
        
        // If no fund name from MFAPI.in, try searching Moneycontrol
        if (!fundName) {
          // For alphanumeric codes, we'll try Moneycontrol directly
          // The scraper will handle URL generation
        }
        
        // Use COMPREHENSIVE scraper that fetches ALL pages (NAV, Risk Ratios, Portfolio)
        const { scrapeMoneycontrolComprehensive } = await import('@/lib/utils/moneycontrol-comprehensive-scraper');
        let parsed;
        
        try {
          // Try comprehensive scraper (fetches NAV, Risk Ratios, and Portfolio pages)
          parsed = await scrapeMoneycontrolComprehensive(schemeCode, fundName);
          
          // Step 2: Skip Morningstar (user confirmed it's okay if it doesn't work)
          // GPT web search will be used as fallback for any missing metrics
          logger.debug(`Skipping Morningstar scraper - using GPT web search as fallback for missing metrics`);
          
          // If comprehensive scraper didn't get NAV, try aggressive as fallback
          if (!parsed.nav || parsed.nav === 0) {
            logger.warn(`Comprehensive scraper didn't get NAV for ${schemeCode}, trying aggressive scraper`);
            const { getMFDataAggressive } = await import('@/lib/utils/moneycontrol-aggressive-scraper');
            const aggressiveData = await getMFDataAggressive(schemeCode, fundName);
            // Merge aggressive data (has NAV) with comprehensive data (has detailed metrics)
            parsed = { ...parsed, ...aggressiveData };
          }
          
          // If we still don't have a fund name, try to extract it from Moneycontrol URL
          if (!parsed.schemeName || parsed.schemeName === `MF ${schemeCode}`) {
            // Try one more time with a search-based approach
            logger.debug(`Trying to get fund name for ${schemeCode} from Moneycontrol search`);
          }
        } catch (error) {
          // Fallback: use MFAPI.in data only
          logger.warn(`Aggressive scraper failed for ${schemeCode}, using MFAPI.in only`, error as Error);
          try {
            const mfapiResponse = await fetch(`https://api.mfapi.in/mf/${schemeCode}`, {
              signal: AbortSignal.timeout(10000),
            });
            if (mfapiResponse.ok) {
              const mfapiData = await mfapiResponse.json();
              parsed = {
                schemeCode,
                schemeName: mfapiData.meta?.scheme_name || fundName || `MF ${schemeCode}`,
                category: mfapiData.meta?.scheme_category || 'Unknown',
                nav: mfapiData.data?.[0] ? parseFloat(mfapiData.data[0].nav) : 0,
                navDate: mfapiData.data?.[0]?.date || new Date().toISOString().split('T')[0],
              };
            } else {
              throw new Error(`MFAPI.in returned ${mfapiResponse.status}`);
            }
          } catch (fallbackError) {
            // Final fallback - minimal data
            logger.error(`All data sources failed for ${schemeCode}`, fallbackError as Error);
            parsed = {
              schemeCode,
              schemeName: fundName || `MF ${schemeCode}`,
              category: 'Unknown',
              nav: 0,
              navDate: new Date().toISOString().split('T')[0],
            };
          }
        }
        
        if (!parsed.nav || parsed.nav === 0) {
          // Try to get at least basic NAV from alternative sources
          logger.warn(`Could not extract NAV from Moneycontrol for ${schemeCode}`);
        }
        
        // Map parsed data to MutualFund type (matching CSV structure)
        const mfData: Partial<MutualFund> = {
          schemeCode: parsed.schemeCode || schemeCode,
          schemeName: parsed.entityName || parsed.schemeName || `MF ${schemeCode}`,
          category: parsed.categoryName || parsed.category || 'Unknown',
          nav: parsed.nav || 0,
          navDate: parsed.navDate || new Date().toISOString().split('T')[0],
          benchmark: parsed.benchmarkName || parsed.benchmark,
          aum: parsed.aum,
          shareOfCategoryAUM: parsed.shareOfCategoryAUM,
          expenseRatio: parsed.expenseRatio,
          
          // Returns (Annualized) - All periods
          returns1M: parsed.returns1M || parsed.returns?.returns1M,
          returns3M: parsed.returns3M || parsed.returns?.returns3M,
          returns6M: parsed.returns6M || parsed.returns?.returns6M,
          returns1Y: parsed.returns1Y || parsed.returns?.returns1Y,
          returns3Y: parsed.returns3Y || parsed.returns?.returns3Y,
          returns5Y: parsed.returns5Y || parsed.returns?.returns5Y,
          returns10Y: parsed.returns10Y || parsed.returns?.returns10Y,
          
          // SIP Returns (XIRR %)
          sipReturns3Y: parsed.sipReturns3Y || parsed.sipReturns?.sipReturns3Y,
          sipReturns5Y: parsed.sipReturns5Y || parsed.sipReturns?.sipReturns5Y,
          sipReturns10Y: parsed.sipReturns10Y || parsed.sipReturns?.sipReturns10Y,
          
          // Risk Ratios (3Y)
          beta: parsed.beta,
          sharpeRatio: parsed.sharpeRatio,
          sortinoRatio: parsed.sortinoRatio,
          jensensAlpha: parsed.jensensAlpha,
          treynorRatio: parsed.treynorRatio,
          informationRatio: parsed.informationRatio,
          volatility: parsed.volatility,
          maximumDrawdown: parsed.maximumDrawdown,
          
          // Capture Ratios (3Y)
          upsideCaptureRatio: parsed.upsideCaptureRatio,
          downsideCaptureRatio: parsed.downsideCaptureRatio,
          
          // Allocations
          largeCapAllocation: parsed.largeCapAllocation,
          midCapAllocation: parsed.midCapAllocation,
          smallCapAllocation: parsed.smallCapAllocation,
          top10HoldingsConcentration: parsed.top10HoldingsConcentration,
          turnoverRatio: parsed.turnoverRatio,
          
          // Sector Allocations (Top 5)
          topSectors: parsed.topSectors,
          
          // Additional fields
          fundManager: parsed.fundManager,
          launchDate: parsed.launchDate,
          exitLoad: parsed.exitLoad,
          minimumSIPAmount: parsed.minimumSIPAmount,
          minimumInvestmentAmount: parsed.minimumInvestmentAmount,
          topHoldings: parsed.topHoldings,
        };
        
        // Step: Calculate missing metrics using GPT if needed (ALWAYS try if metrics are missing)
        let gptCalculatedMetrics: string[] = [];
        try {
          logger.info(`Checking for missing metrics for ${schemeCode}...`);
          const missingMetrics = await calculateMissingMFMetrics(mfData, parsed);
          
          if (Object.keys(missingMetrics).length > 0) {
            Object.assign(mfData, missingMetrics);
            gptCalculatedMetrics = Object.keys(missingMetrics);
            logger.info(`✅ GPT calculated ${gptCalculatedMetrics.length} missing metrics: ${gptCalculatedMetrics.join(', ')}`);
          } else {
            logger.info(`All metrics available, no GPT calculation needed for ${schemeCode}`);
          }
        } catch (gptError) {
          // GPT calculation failed, but continue with scraped data
          logger.warn(`GPT calculation failed for ${schemeCode}, continuing with scraped data`, gptError as Error);
        }
        
        // Add GPT calculation info to response
        if (gptCalculatedMetrics.length > 0) {
          (mfData as any).gptCalculated = gptCalculatedMetrics;
        }
        
        logger.info(`Comprehensive MF data scraped for ${schemeCode}`, {
          schemeCode,
          metricsCount: Object.keys(mfData).length,
          hasRiskRatios: !!(mfData.beta || mfData.sharpeRatio),
          hasAllocations: !!(mfData.largeCapAllocation || mfData.midCapAllocation),
          gptCalculated: gptCalculatedMetrics.length > 0 ? gptCalculatedMetrics : undefined,
        });
        
        return mfData;
      },
      21600000 // Cache for 6 hours (detailed metrics don't change frequently)
    );
    
    const duration = Date.now() - startTime;
    logger.debug(`Detailed MF API request completed`, {
      schemeCode,
      duration: `${duration}ms`,
      metricsExtracted: Object.keys(mfData).length,
    });
    
    return NextResponse.json(mfData, {
      headers: {
        'Cache-Control': 'public, s-maxage=21600, stale-while-revalidate=43200',
        'X-Response-Time': `${duration}ms`,
      },
    });
  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorStack = error instanceof Error ? error.stack : undefined;
    
    logger.error(`Error fetching detailed MF data for ${schemeCode}`, error as Error, {
      schemeCode,
      duration: `${duration}ms`,
      errorMessage,
      errorStack: errorStack?.substring(0, 500), // First 500 chars of stack
    });
    
    return NextResponse.json(
      {
        error: 'Failed to fetch detailed MF data',
        message: errorMessage,
        ...(process.env.NODE_ENV === 'development' && { stack: errorStack }),
      },
      { status: 500 }
    );
  }
}
