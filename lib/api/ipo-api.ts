// IPO data API client
// Using NSE IPO data (may require scraping or alternative API)
// Alternative: IPO Alerts API (https://ipoalerts.in)

const NSE_IPO_URL = 'https://www.nseindia.com/api/ipo-current-issue';

export interface IPOData {
  companyName: string;
  symbol?: string;
  issueSize: number;
  priceRange: {
    min: number;
    max: number;
  };
  openDate: string;
  closeDate: string;
  listingDate?: string;
  subscription?: {
    qib?: number;
    hni?: number;
    retail?: number;
    total?: number;
  };
  greyMarketPremium?: number;
  listingGain?: number;
  currentPrice?: number;
  status: 'upcoming' | 'open' | 'closed' | 'listed';
  sector?: string;
}

interface NSEIPOResponse {
  data: Array<{
    symbol: string;
    companyName: string;
    issueSize: number;
    priceRange: {
      min: number;
      max: number;
    };
    openDate: string;
    closeDate: string;
    listingDate?: string;
    subscription?: {
      qib?: number;
      hni?: number;
      retail?: number;
      total?: number;
    };
    status: string;
    sector?: string;
  }>;
}

/**
 * Get upcoming IPOs - Multi-source (combines all sources)
 */
export async function getUpcomingIPOs(): Promise<IPOData[]> {
  const { getIPOsMultiSource } = await import('./ipos/multi-source');
  return getIPOsMultiSource('upcoming');
}


/**
 * Get past IPOs - Multi-source
 */
export async function getPastIPOs(limit: number = 20): Promise<IPOData[]> {
  const { getIPOsMultiSource } = await import('./ipos/multi-source');
  const ipos = await getIPOsMultiSource('past');
  return ipos.slice(0, limit);
}

/**
 * Get IPO by symbol
 */
export async function getIPOBySymbol(symbol: string): Promise<IPOData | null> {
  try {
    const upcoming = await getUpcomingIPOs();
    const past = await getPastIPOs();
    const all = [...upcoming, ...past];
    return all.find(ipo => ipo.symbol === symbol) || null;
  } catch (error) {
    console.error('Error fetching IPO:', error);
    return null;
  }
}

// Mock data functions (fallback)
function getMockUpcomingIPOs(): IPOData[] {
  return [
    {
      companyName: 'TechCorp India Ltd',
      symbol: 'TECHCORP',
      issueSize: 500,
      priceRange: { min: 200, max: 210 },
      openDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      closeDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      listingDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'upcoming' as const,
      sector: 'Technology',
    },
  ];
}

function getMockPastIPOs(limit: number): IPOData[] {
  return [
    {
      companyName: 'FinTech Innovations Ltd',
      symbol: 'FINTECH',
      issueSize: 400,
      priceRange: { min: 180, max: 190 },
      openDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      closeDate: new Date(Date.now() - 57 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      listingDate: new Date(Date.now() - 50 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      subscription: {
        qib: 45.2,
        hni: 38.5,
        retail: 12.3,
        total: 32.0,
      },
      listingGain: 25.5,
      currentPrice: 238.50,
      status: 'listed' as const,
      sector: 'Financial Services',
    },
  ].slice(0, limit);
}
