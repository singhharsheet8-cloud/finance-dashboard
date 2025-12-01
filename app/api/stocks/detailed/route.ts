// API route to fetch comprehensive stock metrics from Moneycontrol

import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, RATE_LIMITS } from '@/lib/utils/rate-limiter';
import { logger } from '@/lib/utils/logger';
import { getCachedOrFetch, generateCacheKey } from '@/lib/utils/cache';
import { scrapeMoneycontrolStockComprehensive } from '@/lib/utils/moneycontrol-stock-comprehensive-scraper';
import { getStockURLFromMapping } from '@/lib/utils/stock-url-extractor';
import type { Stock } from '@/lib/types';

export async function GET(request: NextRequest) {
  const startTime = Date.now();
  const searchParams = request.nextUrl.searchParams;
  const symbol = searchParams.get('symbol');
  const companyName = searchParams.get('companyName');
  const sector = searchParams.get('sector');
  
  if (!symbol) {
    return NextResponse.json(
      { error: 'Symbol is required' },
      { status: 400 }
    );
  }
  
  // Check rate limit
  const rateLimitKey = `moneycontrol:stock:detailed:${symbol}`;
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
    // Check cache first (cache for 1 hour)
    const cacheKey = generateCacheKey('moneycontrol:stock:detailed', symbol, companyName || undefined, sector || undefined);
    const stockData = await getCachedOrFetch(
      cacheKey,
      async () => {
        // Try to get URL from mapping first
        let url: string | null = null;
        try {
          url = await getStockURLFromMapping(symbol);
        } catch (error) {
          logger.debug(`Stock mapping not available for ${symbol}`);
        }
        
        // Scrape comprehensive stock data
        const data = await scrapeMoneycontrolStockComprehensive(
          symbol,
          companyName || undefined,
          sector || undefined
        );
        
        logger.info(`Comprehensive stock data scraped for ${symbol}`, {
          symbol,
          metricsCount: Object.keys(data).length,
        });
        
        return data;
      },
      3600000 // Cache for 1 hour
    );
    
    const duration = Date.now() - startTime;
    logger.debug(`Detailed Stock API request completed`, {
      symbol,
      duration: `${duration}ms`,
      metricsExtracted: Object.keys(stockData).length,
    });
    
    return NextResponse.json(stockData, {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200',
        'X-Response-Time': `${duration}ms`,
      },
    });
  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorStack = error instanceof Error ? error.stack : undefined;
    
    logger.error(`Error fetching detailed stock data for ${symbol}`, error as Error, {
      symbol,
      duration: `${duration}ms`,
      errorMessage,
    });
    
    return NextResponse.json(
      {
        error: 'Failed to fetch detailed stock data',
        message: errorMessage,
        ...(process.env.NODE_ENV === 'development' && { stack: errorStack }),
      },
      { status: 500 }
    );
  }
}
