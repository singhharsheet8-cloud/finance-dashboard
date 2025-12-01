// BSE IPO data API route

import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/utils/logger';
import { getCachedOrFetch, generateCacheKey } from '@/lib/utils/cache';
import { fetchWithRetry } from '@/lib/utils/retry';
import { parseBSEIPOs } from '@/lib/utils/html-parser';

export async function GET(request: NextRequest) {
  try {
    // Check cache first
    const cacheKey = generateCacheKey('bse:ipos');
    const ipos = await getCachedOrFetch(
      cacheKey,
      async () => {
        // BSE IPO pages - try multiple URLs
        const urls = [
          'https://www.bseindia.com/corporates/List_Scrips.aspx',
          'https://www.bseindia.com/markets/publicIssues/ipo/ipo_index.aspx',
        ];
        
        for (const url of urls) {
          try {
            const response = await fetchWithRetry(url, {
              headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5',
                'Referer': 'https://www.bseindia.com/',
              },
              retry: { maxRetries: 2, initialDelay: 1000 },
              signal: AbortSignal.timeout(15000),
            });
            
            if (response.ok) {
              const html = await response.text();
              const parsed = parseBSEIPOs(html);
              if (parsed && parsed.length > 0) {
                return parsed;
              }
            }
          } catch (error) {
            logger.debug(`Failed to fetch from ${url}`, error as Error);
            continue;
          }
        }
        
        return [];
      },
      3600000 // Cache for 1 hour
    );
    
    return NextResponse.json(ipos);
  } catch (error) {
    logger.error('BSE IPO API error', error as Error);
    return NextResponse.json(
      { error: 'Failed to fetch IPOs from BSE', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
