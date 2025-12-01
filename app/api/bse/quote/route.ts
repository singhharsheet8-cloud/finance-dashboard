// BSE India stock quote API route - Production ready

import { NextRequest, NextResponse } from 'next/server';
import { parseBSEStock } from '@/lib/utils/html-parser';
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
  const rateLimitKey = `bse:${symbol}`;
  const rateLimitCheck = checkRateLimit(rateLimitKey, RATE_LIMITS.BSE);
  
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
    const cacheKey = generateCacheKey('bse:quote', symbol);
    const stockData = await getCachedOrFetch(
      cacheKey,
      async () => {
        const url = `https://www.bseindia.com/stock-share-price/${symbol}`;
        const response = await fetchWithRetry(url, {
          retry: { maxRetries: 2, initialDelay: 1000 },
        });
        const html = await response.text();
        return parseBSEStock(html, symbol);
      },
      3600000
    );
    
    return NextResponse.json(stockData);
  } catch (error) {
    logger.error('BSE quote error', error as Error);
    return NextResponse.json(
      { error: 'Failed to fetch BSE quote' },
      { status: 500 }
    );
  }
}
