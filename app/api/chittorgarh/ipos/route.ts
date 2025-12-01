// Chittorgarh IPO scraping route

import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/utils/logger';
import { getCachedOrFetch, generateCacheKey } from '@/lib/utils/cache';
import { fetchWithRetry } from '@/lib/utils/retry';
import { parseChittorgarhIPOs } from '@/lib/utils/html-parser';

export async function GET(request: NextRequest) {
  try {
    // Check cache first
    const cacheKey = generateCacheKey('chittorgarh:ipos');
    const ipos = await getCachedOrFetch(
      cacheKey,
      async () => {
        // Chittorgarh IPO pages - try multiple URLs
        const urls = [
          'https://www.chittorgarh.com/ipo/ipo_list.asp',
          'https://www.chittorgarh.com/ipo/ipo_calendar.asp',
        ];
        
        for (const url of urls) {
          try {
            const response = await fetchWithRetry(url, {
              headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5',
                'Referer': 'https://www.chittorgarh.com/',
              },
              retry: { maxRetries: 2, initialDelay: 1000 },
              signal: AbortSignal.timeout(15000),
            });
            
            if (response.ok) {
              const html = await response.text();
              const parsed = parseChittorgarhIPOs(html);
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
    logger.error('Chittorgarh API error', error as Error);
    return NextResponse.json(
      { error: 'Failed to fetch from Chittorgarh', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
