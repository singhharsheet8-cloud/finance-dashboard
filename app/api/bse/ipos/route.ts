// BSE IPO data API route

import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // BSE IPO page
    const url = 'https://www.bseindia.com/corporates/List_Scrips.aspx';
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'Accept': 'text/html',
      },
      next: { revalidate: 3600 },
    });
    
    if (!response.ok) {
      throw new Error(`BSE returned ${response.status}`);
    }
    
    const html = await response.text();
    
    // Parse BSE IPO HTML
    // This would need proper HTML parsing - simplified for now
    const ipos: any[] = [];
    
    // Extract IPO data from HTML table
    // Adjust parsing logic based on actual BSE structure
    
    return NextResponse.json(ipos);
  } catch (error) {
    console.error('BSE IPO API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch IPOs from BSE' },
      { status: 500 }
    );
  }
}
