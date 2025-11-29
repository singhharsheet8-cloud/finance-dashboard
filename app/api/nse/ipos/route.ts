// NSE IPO data API route

import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // NSE IPO endpoints
    const upcomingUrl = 'https://www.nseindia.com/api/ipo-current-issue';
    const pastUrl = 'https://www.nseindia.com/api/ipo-historical';
    
    const [upcomingResponse, pastResponse] = await Promise.allSettled([
      fetch(upcomingUrl, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Mozilla/5.0',
          'Referer': 'https://www.nseindia.com/',
        },
        next: { revalidate: 3600 },
      }),
      fetch(pastUrl, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Mozilla/5.0',
          'Referer': 'https://www.nseindia.com/',
        },
        next: { revalidate: 3600 },
      }),
    ]);
    
    const ipos: any[] = [];
    
    if (upcomingResponse.status === 'fulfilled' && upcomingResponse.value.ok) {
      const data = await upcomingResponse.value.json();
      if (Array.isArray(data)) {
        ipos.push(...data.map(transformNSEIPO));
      }
    }
    
    if (pastResponse.status === 'fulfilled' && pastResponse.value.ok) {
      const data = await pastResponse.value.json();
      if (Array.isArray(data)) {
        ipos.push(...data.map(transformNSEIPO));
      }
    }
    
    return NextResponse.json(ipos);
  } catch (error) {
    console.error('NSE IPO API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch IPOs from NSE' },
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
