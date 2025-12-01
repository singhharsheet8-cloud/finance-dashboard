// API route for scraping mutual fund data from Moneycontrol - Production ready

import { NextRequest, NextResponse } from 'next/server';
import { parseMoneycontrolMF } from '@/lib/utils/html-parser';
import { validateSchemeCode } from '@/lib/utils/validation';
import { checkRateLimit, RATE_LIMITS } from '@/lib/utils/rate-limiter';
import { fetchWithRetry } from '@/lib/utils/retry';
import { logger } from '@/lib/utils/logger';
import { getCachedOrFetch, generateCacheKey } from '@/lib/utils/cache';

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
  const rateLimitKey = `moneycontrol:mf:${schemeCode}`;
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
    const cacheKey = generateCacheKey('moneycontrol:mf:scrape', schemeCode);
    const mfData = await getCachedOrFetch(
      cacheKey,
      async () => {
        const url = `https://www.moneycontrol.com/mutual-funds/nav/${schemeCode}`;
        const response = await fetchWithRetry(url, {
          retry: { maxRetries: 2, initialDelay: 1000 },
        });
        const html = await response.text();
        return parseMoneycontrolMF(html, schemeCode);
      },
      3600000
    );
    
    return NextResponse.json(mfData);
  } catch (error) {
    logger.error('MF scrape error', error as Error);
    return NextResponse.json(
      { error: 'Failed to scrape MF data' },
      { status: 500 }
    );
  }
}
