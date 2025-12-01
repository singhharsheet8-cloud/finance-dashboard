// API route for scraping IPO data from Moneycontrol - Production ready

import { NextRequest, NextResponse } from 'next/server';
import { parseMoneycontrolIPOs } from '@/lib/utils/html-parser';
import { checkRateLimit, RATE_LIMITS } from '@/lib/utils/rate-limiter';
import { fetchWithRetry } from '@/lib/utils/retry';
import { logger } from '@/lib/utils/logger';
import { getCachedOrFetch, generateCacheKey } from '@/lib/utils/cache';

export async function GET(request: NextRequest) {
  const startTime = Date.now();
  
  // Check rate limit
  const rateLimitKey = 'moneycontrol:ipo:list';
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
    // Check cache first
    const cacheKey = generateCacheKey('moneycontrol:ipo');
    const ipos = await getCachedOrFetch(
      cacheKey,
      async () => {
        const urlPatterns = [
          'https://www.moneycontrol.com/ipo/ipo-calendar',
          'https://www.moneycontrol.com/ipo',
        ];
        
        for (const url of urlPatterns) {
          try {
            const response = await fetchWithRetry(url, {
              retry: { maxRetries: 2, initialDelay: 1000 },
            });
            const html = await response.text();
            const parsed = parseMoneycontrolIPOs(html);
            if (parsed && parsed.length > 0) {
              return parsed;
            }
          } catch (error) {
            logger.debug(`Failed to scrape ${url}`, error as Error);
            continue;
          }
        }
        
        return [];
      },
      3600000
    );
    
    return NextResponse.json(ipos);
  } catch (error) {
    logger.error('IPO scrape error', error as Error);
    return NextResponse.json(
      { error: 'Failed to scrape IPO data' },
      { status: 500 }
    );
  }
}
