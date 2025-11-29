// Indian Stock Market API client
// Using NSE India API (free, no API key required)
// Alternative: Can use stock-nse-india npm package

const NSE_BASE_URL = 'https://www.nseindia.com/api';
const NSE_QUOTE_URL = 'https://www.nseindia.com/api/quote-equity';

export interface StockQuote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
  marketCap?: number;
  peRatio?: number;
  sector?: string;
}

interface NSEQuoteResponse {
  info: {
    symbol: string;
    companyName: string;
    industry: string;
  };
  priceInfo: {
    lastPrice: number;
    change: number;
    pChange: number;
    previousClose: number;
    open: number;
    intraDayHighLow: {
      max: number;
      min: number;
    };
    totalTradedVolume: number;
  };
  metadata: {
    marketCap?: number;
    pe?: number;
  };
}

/**
 * Get stock quote - Multi-source with intelligent fallback
 * Uses multiple sources: NSE, Yahoo Finance, Moneycontrol, BSE, TradingView
 */
export async function getStockQuote(symbol: string, exchange: 'NSE' | 'BSE' = 'NSE'): Promise<StockQuote | null> {
  // Import multi-source fetcher
  const { getStockQuoteMultiSource } = await import('./stocks/multi-source');
  return getStockQuoteMultiSource(symbol);
}



/**
 * Search stocks - Multi-source
 */
export async function searchStocks(query: string): Promise<StockQuote[]> {
  const { searchStocksMultiSource } = await import('./stocks/multi-source');
  return searchStocksMultiSource(query);
}

/**
 * Get top gainers from NSE
 */
export async function getTopGainers(): Promise<StockQuote[]> {
  try {
    // NSE gainers endpoint (may require backend proxy)
    const response = await fetch('https://www.nseindia.com/api/live-analysis-variations?index=gainers', {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0',
        'Referer': 'https://www.nseindia.com/',
      },
      next: { revalidate: 300 } // Cache for 5 minutes
    });
    
    if (!response.ok) {
      return [];
    }
    
    const data = await response.json();
    // Transform and return data based on actual API response structure
    return [];
  } catch (error) {
    console.error('Error fetching top gainers:', error);
    return [];
  }
}

/**
 * Get top losers from NSE
 */
export async function getTopLosers(): Promise<StockQuote[]> {
  try {
    // Similar to gainers
    return [];
  } catch (error) {
    console.error('Error fetching top losers:', error);
    return [];
  }
}
