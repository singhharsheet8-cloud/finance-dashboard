// Financial data types for Indian market

export interface Stock {
  symbol: string;
  name: string;
  exchange: 'NSE' | 'BSE';
  currentPrice: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  
  // Price Metrics
  high?: number;
  low?: number;
  open?: number;
  previousClose?: number;
  high52Week: number;
  low52Week: number;
  
  // Fundamental Ratios
  peRatio?: number;
  pbRatio?: number;
  dividendYield?: number;
  bookValue?: number;
  faceValue?: number;
  eps?: number;
  pegRatio?: number;
  priceToSales?: number;
  evEbitda?: number;
  
  // Financial Ratios
  roe?: number;
  roce?: number;
  debtToEquity?: number;
  currentRatio?: number;
  quickRatio?: number;
  interestCoverage?: number;
  operatingMargin?: number;
  netMargin?: number;
  assetTurnover?: number;
  
  // Ownership
  promoterHolding?: number;
  fiiHolding?: number;
  diiHolding?: number;
  publicHolding?: number;
  
  // Company Info
  sector?: string;
  industry?: string;
  description?: string;
  listingDate?: string;
  isin?: string;
  bseCode?: string;
  nseCode?: string;
  
  // Financials
  revenue?: number;
  profit?: number;
}

export interface MutualFund {
  schemeCode: string;
  schemeName: string;
  category: string;
  nav: number;
  navDate: string;
  benchmark?: string;
  
  // Returns
  returns1M?: number;
  returns3M?: number;
  returns6M?: number;
  returns1Y?: number;
  returns3Y?: number;
  returns5Y?: number;
  returns10Y?: number;
  
  // SIP Returns (XIRR)
  sipReturns3Y?: number;
  sipReturns5Y?: number;
  sipReturns10Y?: number;
  
  // Risk Ratios (all 3Y unless specified)
  beta?: number; // Beta (3Y)
  sharpeRatio?: number; // Sharpe Ratio (3Y)
  sortinoRatio?: number; // Sortino Ratio (3Y)
  jensensAlpha?: number; // Jensen's Alpha (3Y)
  treynorRatio?: number; // Treynor Ratio (3Y)
  informationRatio?: number; // Information Ratio (3Y)
  volatility?: number; // Volatility (Std Dev %) (3Y)
  maximumDrawdown?: number; // Maximum Drawdown (3Y %)
  
  // Capture Ratios
  upsideCaptureRatio?: number; // 3Y
  downsideCaptureRatio?: number; // 3Y
  
  // Allocations
  largeCapAllocation?: number; // %
  midCapAllocation?: number; // %
  smallCapAllocation?: number; // %
  top10HoldingsConcentration?: number; // %
  
  // Fund Details
  expenseRatio?: number; // Expense Ratio (TER %)
  exitLoad?: number;
  exitLoadDescription?: string; // Full exit load description
  fundManager?: string;
  aum?: number; // AUM (₹ Cr)
  shareOfCategoryAUM?: number; // % Share of Category AUM
  turnoverRatio?: number; // Turnover Ratio (%)
  fundType?: string; // Open Ended, Close Ended, etc.
  isin?: string; // ISIN code
  minimumSIPAmount?: number; // Minimum SIP investment amount
  minimumInvestmentAmount?: number; // Minimum one-time investment amount
  
  // Additional Returns (if available)
  returns1M?: number;
  returns3M?: number;
  returns6M?: number;
  returns1Y?: number;
  
  // Sector Allocations
  topSectors?: Array<{
    name: string;
    weight: number; // %
  }>;
  
  // Top Holdings (detailed)
  topHoldings?: Array<{
    name: string;
    weight: number; // %
  }>;
}

export interface IPO {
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
}

export interface AIInsight {
  type: 'analysis' | 'recommendation' | 'trend' | 'risk';
  title: string;
  content: string;
  confidence?: number;
  timestamp: string;
}

