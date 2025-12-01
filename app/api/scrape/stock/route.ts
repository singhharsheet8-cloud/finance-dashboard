// Next.js API route for scraping stock data from Moneycontrol (server-side) - Production ready

import { NextRequest, NextResponse } from 'next/server';
import { parseMoneycontrolStock } from '@/lib/utils/html-parser';
import { validateStockSymbol } from '@/lib/utils/validation';
import { checkRateLimit, RATE_LIMITS } from '@/lib/utils/rate-limiter';
import { fetchWithRetry } from '@/lib/utils/retry';
import { logger } from '@/lib/utils/logger';
import { getCachedOrFetch, generateCacheKey } from '@/lib/utils/cache';

export async function GET(request: NextRequest) {
  const startTime = Date.now();
  const searchParams = request.nextUrl.searchParams;
  const symbol = searchParams.get('symbol');
  
  if (!symbol) {
    return NextResponse.json(
      { error: 'Symbol is required' },
      { status: 400 }
    );
  }
  
  // Validate input
  if (!validateStockSymbol(symbol)) {
    return NextResponse.json(
      { error: 'Invalid stock symbol format' },
      { status: 400 }
    );
  }
  
  // Check rate limit
  const rateLimitKey = `moneycontrol:stock:${symbol}`;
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
    const cacheKey = generateCacheKey('moneycontrol:stock:scrape', symbol);
    const stockData = await getCachedOrFetch(
      cacheKey,
      async () => {
        const url = `https://www.moneycontrol.com/india/stockpricequote/${symbol}`;
        const response = await fetchWithRetry(url, {
          retry: { maxRetries: 2, initialDelay: 1000 },
        });
        const html = await response.text();
        return parseMoneycontrolStock(html, symbol);
      },
      3600000
    );
    
    return NextResponse.json(stockData);
  } catch (error) {
    logger.error('Stock scrape error', error as Error);
    return NextResponse.json(
      { error: 'Failed to scrape stock data' },
      { status: 500 }
    );
  }
}
