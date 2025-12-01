// Application constants

export const APP_CONFIG = {
  name: 'Finance Dashboard',
  version: '1.0.0',
  description: 'Indian Market Insights - IPOs, Mutual Funds, and Stocks',
} as const;

export const CACHE_TTL = {
  STOCK_QUOTE: 60000, // 1 minute
  MF_NAV: 3600000, // 1 hour
  IPO_LIST: 3600000, // 1 hour
  AI_INSIGHT: 3600000, // 1 hour
} as const;

export const REQUEST_TIMEOUT = {
  DEFAULT: 10000, // 10 seconds
  SCRAPING: 15000, // 15 seconds
  API: 8000, // 8 seconds
} as const;

export const COMMON_STOCK_SYMBOLS = [
  'RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK',
  'HINDUNILVR', 'SBIN', 'BHARTIARTL', 'ITC', 'KOTAKBANK',
  'LT', 'AXISBANK', 'ASIANPAINT', 'MARUTI', 'TITAN',
  'ULTRACEMCO', 'NESTLEIND', 'BAJFINANCE', 'WIPRO', 'ONGC',
] as const;

export const COMMON_MF_SCHEME_CODES = [
  '120503', // SBI Bluechip Fund
  '120504', // HDFC Top 100 Fund
  '120505', // ICICI Prudential Bluechip Fund
  '120506', // Axis Bluechip Fund
  '120507', // Kotak Bluechip Fund
  '120508', // Franklin India Bluechip Fund
  '120509', // DSP Top 100 Equity Fund
  '120510', // Invesco India Growth Opportunities Fund
  '120511', // Mirae Asset Large Cap Fund
  '120512', // Canara Robeco Bluechip Equity Fund
] as const;



