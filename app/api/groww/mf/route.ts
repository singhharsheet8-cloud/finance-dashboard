// Groww mutual fund scraping route

import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const schemeCode = searchParams.get('schemeCode');
  
  if (!schemeCode) {
    return NextResponse.json({ error: 'Scheme code is required' }, { status: 400 });
  }
  
  try {
    // Groww MF URL format
    const url = `https://groww.in/mutual-funds/${schemeCode}`;
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'Accept': 'text/html',
      },
      next: { revalidate: 3600 },
    });
    
    if (!response.ok) {
      throw new Error(`Groww returned ${response.status}`);
    }
    
    const html = await response.text();
    
    // Parse Groww HTML
    // Extract NAV, returns, expense ratio, etc.
    
    return NextResponse.json({
      schemeCode,
      nav: null, // Extract from HTML
      navDate: new Date().toISOString().split('T')[0],
    });
  } catch (error) {
    console.error('Groww API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch data from Groww' },
      { status: 500 }
    );
  }
}

