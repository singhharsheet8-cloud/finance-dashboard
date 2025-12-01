// Comprehensive data sources configuration
// Multiple sources with fallback strategy for maximum reliability

export const DATA_SOURCES = {
  STOCKS: {
    primary: [
      {
        name: 'NSE India Official',
        url: 'https://www.nseindia.com/api',
        type: 'api',
        free: true,
        realtime: true,
      },
      {
        name: 'BSE India Official',
        url: 'https://www.bseindia.com',
        type: 'scrape',
        free: true,
        realtime: true,
      },
      {
        name: 'Moneycontrol',
        url: 'https://www.moneycontrol.com',
        type: 'scrape',
        free: true,
        realtime: true,
      },
      {
        name: 'Yahoo Finance (via 0xramm API)',
        url: 'https://query1.finance.yahoo.com/v8/finance/chart',
        type: 'api',
        free: true,
        realtime: true,
      },
      {
        name: 'TradingView',
        url: 'https://scanner.tradingview.com',
        type: 'api',
        free: true,
        realtime: true,
      },
    ],
    fallback: [
      {
        name: 'Alpha Vantage',
        url: 'https://www.alphavantage.co/query',
        type: 'api',
        free: true,
        realtime: false,
        requiresKey: true,
      },
    ],
  },
  
  MUTUAL_FUNDS: {
    primary: [
      {
        name: 'MFAPI.in',
        url: 'https://api.mfapi.in/mf',
        type: 'api',
        free: true,
        realtime: false,
        updateFrequency: '3x daily',
      },
      {
        name: 'AMFI Official',
        url: 'https://www.amfiindia.com',
        type: 'scrape',
        free: true,
        realtime: false,
        updateFrequency: 'daily',
      },
      {
        name: 'Moneycontrol',
        url: 'https://www.moneycontrol.com/mutual-funds',
        type: 'scrape',
        free: true,
        realtime: true,
      },
      {
        name: 'Value Research',
        url: 'https://www.valueresearchonline.com',
        type: 'scrape',
        free: true,
        realtime: false,
      },
      {
        name: 'Groww',
        url: 'https://groww.in/mutual-funds',
        type: 'scrape',
        free: true,
        realtime: true,
      },
    ],
  },
  
  IPOS: {
    primary: [
      {
        name: 'NSE IPO Calendar',
        url: 'https://www.nseindia.com/api/ipo-current-issue',
        type: 'api',
        free: true,
        realtime: true,
      },
      {
        name: 'BSE IPO Calendar',
        url: 'https://www.bseindia.com',
        type: 'scrape',
        free: true,
        realtime: true,
      },
      {
        name: 'Moneycontrol IPO',
        url: 'https://www.moneycontrol.com/ipo',
        type: 'scrape',
        free: true,
        realtime: true,
      },
      {
        name: 'IPO Alerts',
        url: 'https://ipoalerts.in',
        type: 'scrape',
        free: true,
        realtime: true,
      },
      {
        name: 'Chittorgarh',
        url: 'https://www.chittorgarh.com/ipo',
        type: 'scrape',
        free: true,
        realtime: true,
      },
    ],
  },
} as const;


