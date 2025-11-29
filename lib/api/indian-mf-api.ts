// Indian Mutual Fund API client - Using MFAPI.in (free, no API key required)
// Documentation: https://www.mfapi.in/

const MF_API_BASE = 'https://api.mfapi.in/mf';

export interface MFData {
  schemeCode: string;
  schemeName: string;
  category: string;
  nav: number;
  navDate: string;
  returns?: {
    '1M'?: number;
    '3M'?: number;
    '6M'?: number;
    '1Y'?: number;
    '3Y'?: number;
    '5Y'?: number;
  };
  expenseRatio?: number;
  exitLoad?: number;
  fundManager?: string;
  aum?: number;
}

interface MFAPIResponse {
  meta: {
    scheme_code: string;
    scheme_name: string;
    fund_house?: string;
    scheme_type?: string;
    scheme_category?: string;
  };
  data: Array<{
    date: string;
    nav: string;
  }>;
}

/**
 * Get mutual fund list - Multi-source
 */
export async function getMFList(category?: string): Promise<MFData[]> {
  const { getMFListMultiSource } = await import('./mutual-funds/multi-source');
  const mfs = await getMFListMultiSource(category);
  
  if (category && category !== 'all') {
    return mfs.filter(mf => 
      mf.category.toLowerCase().includes(category.toLowerCase().replace('equity - ', ''))
    );
  }
  
  return mfs;
}

/**
 * Get mutual fund details by scheme code - Multi-source
 */
export async function getMFDetails(schemeCode: string): Promise<MFData | null> {
  const { getMFDataMultiSource } = await import('./mutual-funds/multi-source');
  const mf = await getMFDataMultiSource(schemeCode);
  
  // If we got basic data, try to enrich with historical data for returns
  if (mf) {
    try {
      const response = await fetch(`${MF_API_BASE}/${schemeCode}`, {
        next: { revalidate: 3600 },
      });
      
      if (response.ok) {
        const data: MFAPIResponse = await response.json();
        
        if (data.data && data.data.length > 0) {
          const returns: MFData['returns'] = {};
          const dataLength = data.data.length;
          
          if (dataLength > 20) returns['1M'] = calculateReturn(data.data, 20);
          if (dataLength > 60) returns['3M'] = calculateReturn(data.data, 60);
          if (dataLength > 120) returns['6M'] = calculateReturn(data.data, 120);
          if (dataLength > 250) returns['1Y'] = calculateReturn(data.data, 250);
          if (dataLength > 750) returns['3Y'] = calculateReturn(data.data, 750);
          if (dataLength > 1250) returns['5Y'] = calculateReturn(data.data, 1250);
          
          mf.returns = Object.keys(returns).length > 0 ? returns : mf.returns;
        }
      }
    } catch (error) {
      // Ignore errors in enrichment
    }
  }
  
  return mf;
}


/**
 * Calculate return percentage from historical NAV data
 */
function calculateReturn(data: Array<{ date: string; nav: string }>, days: number): number {
  if (data.length < days) return 0;
  
  const currentNav = parseFloat(data[0].nav);
  const pastNav = parseFloat(data[Math.min(days, data.length - 1)].nav);
  
  if (pastNav === 0) return 0;
  
  return ((currentNav - pastNav) / pastNav) * 100;
}

/**
 * Get NAV history for a mutual fund
 * Endpoint: https://api.mfapi.in/mf/{schemeCode}
 */
export async function getMFNavHistory(schemeCode: string, days: number = 30): Promise<Array<{ date: string; nav: number }>> {
  try {
    const response = await fetch(`${MF_API_BASE}/${schemeCode}`, {
      next: { revalidate: 3600 } // Cache for 1 hour
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch NAV history: ${response.status}`);
    }
    
    const data: MFAPIResponse = await response.json();
    
    if (!data.data) {
      return [];
    }
    
    // Return last N days of data
    return data.data
      .slice(0, days)
      .map(item => ({
        date: item.date,
        nav: parseFloat(item.nav),
      }))
      .reverse(); // Reverse to show oldest first
  } catch (error) {
    console.error('Error fetching NAV history:', error);
    return [];
  }
}
