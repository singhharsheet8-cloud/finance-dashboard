// AMFI NAV data route

import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const schemeCode = searchParams.get('schemeCode');
  
  if (!schemeCode) {
    return NextResponse.json({ error: 'Scheme code is required' }, { status: 400 });
  }
  
  try {
    // AMFI provides NAV data in text format
    // URL: https://www.amfiindia.com/spages/NAVAll.txt
    const navUrl = 'https://www.amfiindia.com/spages/NAVAll.txt';
    
    const response = await fetch(navUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'Accept': 'text/plain',
      },
      next: { revalidate: 3600 },
    });
    
    if (!response.ok) {
      throw new Error(`AMFI returned ${response.status}`);
    }
    
    const text = await response.text();
    
    // Parse AMFI NAV text format
    // Format: Scheme Code;ISIN Div Payout/ ISIN Growth;ISIN Div Reinvestment;Scheme Name;Net Asset Value;Date
    const lines = text.split('\n');
    
    for (const line of lines) {
      if (line.startsWith(schemeCode)) {
        const parts = line.split(';');
        if (parts.length >= 5) {
          return NextResponse.json({
            schemeCode,
            schemeName: parts[3] || parts[4],
            nav: parseFloat(parts[4] || parts[5]) || 0,
            navDate: parts[5] || parts[6] || new Date().toISOString().split('T')[0],
          });
        }
      }
    }
    
    return NextResponse.json(
      { error: 'Scheme code not found' },
      { status: 404 }
    );
  } catch (error) {
    console.error('AMFI API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch NAV from AMFI' },
      { status: 500 }
    );
  }
}

