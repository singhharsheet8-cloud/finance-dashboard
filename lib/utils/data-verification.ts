// Data verification and testing utility for scraping

import { logger } from './logger';

export interface DataSourceVerification {
  source: string;
  url: string;
  accessible: boolean;
  dataPoints: {
    [key: string]: {
      found: boolean;
      selector?: string;
      method: 'scrape' | 'api' | 'regex';
      notes?: string;
    };
  };
  lastVerified?: string;
}

/**
 * Verify Moneycontrol MF page structure
 */
export async function verifyMoneycontrolMF(schemeCode: string): Promise<DataSourceVerification> {
  const verification: DataSourceVerification = {
    source: 'Moneycontrol',
    url: `https://www.moneycontrol.com/mutual-funds/nav/${schemeCode}`,
    accessible: false,
    dataPoints: {},
    lastVerified: new Date().toISOString(),
  };
  
  try {
    const response = await fetch(verification.url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      signal: AbortSignal.timeout(10000),
    });
    
    verification.accessible = response.ok;
    
    if (response.ok) {
      const html = await response.text();
      
      // Check for key data points
      verification.dataPoints = {
        nav: {
          found: /NAV[:\s]*₹?\s*[\d,]+/i.test(html),
          method: 'regex',
          notes: 'NAV value extraction',
        },
        fundName: {
          found: /<h1[^>]*>/.test(html) || /fund-name/i.test(html),
          method: 'scrape',
          notes: 'Fund name from h1 or class',
        },
        category: {
          found: /Category/i.test(html),
          method: 'scrape',
          notes: 'Category information',
        },
        returns: {
          found: /(?:3Y|5Y|10Y|1Y)[\s:]*[\d.]+%/i.test(html),
          method: 'regex',
          notes: 'Returns data (3Y, 5Y, 10Y)',
        },
        riskRatios: {
          found: /(?:Beta|Sharpe|Sortino|Alpha|Treynor)/i.test(html),
          method: 'scrape',
          notes: 'Risk ratios (Beta, Sharpe, etc.)',
        },
        allocations: {
          found: /(?:Large Cap|Mid Cap|Small Cap)/i.test(html),
          method: 'scrape',
          notes: 'Market cap allocations',
        },
        aum: {
          found: /AUM/i.test(html) || /Assets Under Management/i.test(html),
          method: 'scrape',
          notes: 'AUM information',
        },
        expenseRatio: {
          found: /Expense Ratio/i.test(html) || /TER/i.test(html),
          method: 'scrape',
          notes: 'Total Expense Ratio',
        },
        benchmark: {
          found: /Benchmark/i.test(html),
          method: 'scrape',
          notes: 'Benchmark index',
        },
        sipReturns: {
          found: /SIP/i.test(html) && /XIRR/i.test(html),
          method: 'scrape',
          notes: 'SIP returns (XIRR)',
        },
        sectorAllocation: {
          found: /Sector/i.test(html) && /Allocation/i.test(html),
          method: 'scrape',
          notes: 'Sector-wise allocation',
        },
        topHoldings: {
          found: /Top 10/i.test(html) || /Holdings/i.test(html),
          method: 'scrape',
          notes: 'Top 10 holdings',
        },
      };
    }
  } catch (error) {
    logger.error('Moneycontrol verification failed', error as Error);
  }
  
  return verification;
}

/**
 * List of all Indian financial data sources to verify
 */
export const INDIAN_FINANCIAL_SOURCES = {
  MUTUAL_FUNDS: [
    {
      name: 'Moneycontrol',
      baseUrl: 'https://www.moneycontrol.com/mutual-funds',
      type: 'scrape',
      dataAvailable: [
        'NAV', 'Returns (1Y, 3Y, 5Y, 10Y)', 'SIP Returns', 'Risk Ratios',
        'AUM', 'Expense Ratio', 'Category', 'Benchmark', 'Allocations',
        'Sector Allocation', 'Top Holdings', 'Fund Manager', 'Launch Date',
      ],
    },
    {
      name: 'Value Research Online',
      baseUrl: 'https://www.valueresearchonline.com/funds',
      type: 'scrape',
      dataAvailable: [
        'NAV', 'Returns', 'Risk Ratios (Sharpe, Sortino, Beta, Alpha)',
        'Volatility', 'Maximum Drawdown', 'Capture Ratios', 'AUM',
        'Expense Ratio', 'Category', 'Benchmark', 'Fund Manager',
        'Portfolio Holdings', 'Sector Allocation', 'Asset Allocation',
      ],
    },
    {
      name: 'Groww',
      baseUrl: 'https://groww.in/mutual-funds',
      type: 'scrape',
      dataAvailable: [
        'NAV', 'Returns', 'AUM', 'Expense Ratio', 'Category',
        'Risk Level', 'Fund Manager', 'Launch Date',
      ],
    },
    {
      name: 'AMFI',
      baseUrl: 'https://www.amfiindia.com',
      type: 'scrape',
      dataAvailable: [
        'NAV', 'Scheme Details', 'Fund House', 'Category',
      ],
    },
    {
      name: 'MFAPI.in',
      baseUrl: 'https://api.mfapi.in',
      type: 'api',
      dataAvailable: [
        'NAV History', 'Scheme Details', 'Historical Data',
      ],
    },
  ],
  STOCKS: [
    {
      name: 'NSE India',
      baseUrl: 'https://www.nseindia.com',
      type: 'api',
      dataAvailable: [
        'Real-time Price', 'Volume', 'High/Low', '52W High/Low',
        'Market Cap', 'P/E Ratio', 'Dividend Yield', 'Company Info',
        'Financials', 'Corporate Actions',
      ],
    },
    {
      name: 'BSE India',
      baseUrl: 'https://www.bseindia.com',
      type: 'scrape',
      dataAvailable: [
        'Real-time Price', 'Volume', 'High/Low', 'Market Cap',
        'P/E Ratio', 'Company Info', 'Financials',
      ],
    },
    {
      name: 'Moneycontrol',
      baseUrl: 'https://www.moneycontrol.com',
      type: 'scrape',
      dataAvailable: [
        'Real-time Price', 'Volume', 'High/Low', '52W High/Low',
        'Market Cap', 'P/E Ratio', 'P/B Ratio', 'Dividend Yield',
        'ROE', 'ROCE', 'Debt-to-Equity', 'Company Info', 'Financials',
        'News', 'Analyst Ratings',
      ],
    },
    {
      name: 'Yahoo Finance',
      baseUrl: 'https://query1.finance.yahoo.com',
      type: 'api',
      dataAvailable: [
        'Real-time Price', 'Historical Data', 'Volume', 'Market Cap',
        'P/E Ratio', 'Company Info',
      ],
    },
  ],
  IPOS: [
    {
      name: 'NSE IPO Calendar',
      baseUrl: 'https://www.nseindia.com/api/ipo-current-issue',
      type: 'api',
      dataAvailable: [
        'Upcoming IPOs', 'Open IPOs', 'Issue Size', 'Price Range',
        'Dates', 'Subscription Status',
      ],
    },
    {
      name: 'BSE IPO Calendar',
      baseUrl: 'https://www.bseindia.com',
      type: 'scrape',
      dataAvailable: [
        'Upcoming IPOs', 'Open IPOs', 'Issue Details', 'Dates',
      ],
    },
    {
      name: 'Moneycontrol IPO',
      baseUrl: 'https://www.moneycontrol.com/ipo',
      type: 'scrape',
      dataAvailable: [
        'Upcoming IPOs', 'Open IPOs', 'Issue Size', 'Price Range',
        'Dates', 'Grey Market Premium', 'Subscription Status',
        'Listing Gains', 'Company Details',
      ],
    },
    {
      name: 'IPO Alerts',
      baseUrl: 'https://ipoalerts.in',
      type: 'scrape',
      dataAvailable: [
        'Upcoming IPOs', 'Open IPOs', 'Issue Details', 'Dates',
        'Subscription Status', 'Grey Market Premium',
      ],
    },
    {
      name: 'Chittorgarh',
      baseUrl: 'https://www.chittorgarh.com/ipo',
      type: 'scrape',
      dataAvailable: [
        'Upcoming IPOs', 'Open IPOs', 'Issue Details', 'Dates',
        'Subscription Status', 'Listing Performance',
      ],
    },
  ],
} as const;


