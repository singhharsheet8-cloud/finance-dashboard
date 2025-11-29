// Chittorgarh IPO scraping route

import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const url = 'https://www.chittorgarh.com/ipo/ipo_list.asp';
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'Accept': 'text/html',
      },
      next: { revalidate: 3600 },
    });
    
    if (!response.ok) {
      throw new Error(`Chittorgarh returned ${response.status}`);
    }
    
    const html = await response.text();
    
    // Parse Chittorgarh HTML
    const ipos: any[] = [];
    
    // Extract IPO data from HTML table
    // Adjust parsing logic based on actual structure
    
    return NextResponse.json(ipos);
  } catch (error) {
    console.error('Chittorgarh API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch from Chittorgarh' },
      { status: 500 }
    );
  }
}
