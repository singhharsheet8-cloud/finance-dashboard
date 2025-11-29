// IPO Alerts scraping route

import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const url = 'https://ipoalerts.in/ipo-calendar';
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'Accept': 'text/html',
      },
      next: { revalidate: 3600 },
    });
    
    if (!response.ok) {
      throw new Error(`IPO Alerts returned ${response.status}`);
    }
    
    const html = await response.text();
    
    // Parse IPO Alerts HTML
    const ipos: any[] = [];
    
    // Extract IPO data from HTML
    // Adjust parsing logic based on actual structure
    
    return NextResponse.json(ipos);
  } catch (error) {
    console.error('IPO Alerts API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch from IPO Alerts' },
      { status: 500 }
    );
  }
}
