// NSE IPO data API route

import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/utils/logger';
import { getCachedOrFetch, generateCacheKey } from '@/lib/utils/cache';
import { fetchWithRetry } from '@/lib/utils/retry';

export async function GET(request: NextRequest) {
  try {
    // Check cache first
    const cacheKey = generateCacheKey('nse:ipos');
    const ipos = await getCachedOrFetch(
      cacheKey,
      async () => {
        // NSE IPO endpoints
        const upcomingUrl = 'https://www.nseindia.com/api/ipo-current-issue';
        const pastUrl = 'https://www.nseindia.com/api/ipo-historical';
        
        const ipos: any[] = [];
        
        // Try to fetch upcoming IPOs
        try {
          const upcomingResponse = await fetchWithRetry(upcomingUrl, {
            headers: {
              'Accept': 'application/json',
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
              'Referer': 'https://www.nseindia.com/',
              'Origin': 'https://www.nseindia.com',
            },
            retry: { maxRetries: 2, initialDelay: 1000 },
            signal: AbortSignal.timeout(10000),
          });
          
          if (upcomingResponse.ok) {
            const data = await upcomingResponse.json();
            if (Array.isArray(data)) {
              ipos.push(...data.map(transformNSEIPO));
            } else if (data.data && Array.isArray(data.data)) {
              ipos.push(...data.data.map(transformNSEIPO));
            }
          }
        } catch (error) {
          logger.warn('Failed to fetch upcoming IPOs from NSE', error as Error);
        }
        
        // Try to fetch past IPOs
        try {
          const pastResponse = await fetchWithRetry(pastUrl, {
            headers: {
              'Accept': 'application/json',
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
              'Referer': 'https://www.nseindia.com/',
              'Origin': 'https://www.nseindia.com',
            },
            retry: { maxRetries: 2, initialDelay: 1000 },
            signal: AbortSignal.timeout(10000),
          });
          
          if (pastResponse.ok) {
            const data = await pastResponse.json();
            if (Array.isArray(data)) {
              ipos.push(...data.map(transformNSEIPO));
            } else if (data.data && Array.isArray(data.data)) {
              ipos.push(...data.data.map(transformNSEIPO));
            }
          }
        } catch (error) {
          logger.warn('Failed to fetch past IPOs from NSE', error as Error);
        }
        
        return ipos;
      },
      3600000 // Cache for 1 hour
    );
    
    return NextResponse.json(ipos);
  } catch (error) {
    logger.error('NSE IPO API error', error as Error);
    return NextResponse.json(
      { error: 'Failed to fetch IPOs from NSE', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

function transformNSEIPO(ipo: any): any {
  return {
    companyName: ipo.companyName || ipo.name,
    symbol: ipo.symbol,
    issueSize: ipo.issueSize,
    priceRange: ipo.priceRange ? {
      min: ipo.priceRange.min || ipo.priceRange.minPrice,
      max: ipo.priceRange.max || ipo.priceRange.maxPrice,
    } : undefined,
    openDate: ipo.openDate || ipo.issueOpenDate,
    closeDate: ipo.closeDate || ipo.issueCloseDate,
    listingDate: ipo.listingDate,
    status: ipo.status || 'upcoming',
  };
}
