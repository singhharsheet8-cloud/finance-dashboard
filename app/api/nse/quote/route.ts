// NSE India stock quote API route - Production ready

import { NextRequest, NextResponse } from 'next/server';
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
  const rateLimitKey = `nse:${symbol}`;
  const rateLimitCheck = checkRateLimit(rateLimitKey, RATE_LIMITS.NSE);
  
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
    const cacheKey = generateCacheKey('nse:quote', symbol);
    const stockData = await getCachedOrFetch(
      cacheKey,
      async () => {
        // NSE API endpoint
        const url = `https://www.nseindia.com/api/quote-equity?symbol=${symbol}`;
        const response = await fetchWithRetry(url, {
          headers: {
            'Accept': 'application/json',
            'User-Agent': 'Mozilla/5.0',
            'Referer': 'https://www.nseindia.com/',
          },
          retry: { maxRetries: 2, initialDelay: 1000 },
        });
        
        if (!response.ok) {
          throw new Error(`NSE returned ${response.status}`);
        }
        
        return await response.json();
      },
      3600000
    );
    
    return NextResponse.json(stockData);
  } catch (error) {
    logger.error('NSE quote error', error as Error);
    return NextResponse.json(
      { error: 'Failed to fetch NSE quote' },
      { status: 500 }
    );
  }
}
