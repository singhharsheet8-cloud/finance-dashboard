// Comprehensive metric definitions for tooltips

export interface MetricDefinition {
  term: string;
  definition: string;
  purpose: string;
  interpretation: {
    good?: string;
    bad?: string;
    neutral?: string;
  };
  category: 'returns' | 'risk' | 'allocation' | 'financial' | 'ratio';
}

export const METRIC_DEFINITIONS: Record<string, MetricDefinition> = {
  // Returns
  'returns3Y': {
    term: '3-Year Return (Annualized)',
    definition: 'The average annual return of the fund over the past 3 years, calculated on a compounded basis.',
    purpose: 'Measures long-term performance and helps compare funds over a standard time period.',
    interpretation: {
      good: 'Higher returns indicate better performance, but should be compared with risk metrics.',
      bad: 'Lower returns may indicate underperformance or higher risk-adjusted returns.',
    },
    category: 'returns',
  },
  'returns5Y': {
    term: '5-Year Return (Annualized)',
    definition: 'The average annual return of the fund over the past 5 years, showing longer-term performance trends.',
    purpose: 'Provides insight into fund consistency and ability to generate returns across market cycles.',
    interpretation: {
      good: 'Consistent 5Y returns show fund stability and good fund management.',
    },
    category: 'returns',
  },
  'returns10Y': {
    term: '10-Year Return (Annualized)',
    definition: 'The average annual return over 10 years, representing long-term wealth creation potential.',
    purpose: 'Best indicator of fund\'s ability to create wealth over multiple market cycles.',
    interpretation: {
      good: 'Strong 10Y returns indicate excellent long-term fund management.',
    },
    category: 'returns',
  },
  'sipReturns3Y': {
    term: '3-Year SIP Return (XIRR)',
    definition: 'The actual return you would have earned if you invested via SIP (Systematic Investment Plan) over 3 years, calculated using XIRR.',
    purpose: 'Shows real-world returns for regular investors who invest monthly via SIP.',
    interpretation: {
      good: 'Higher SIP returns mean better rupee-cost averaging benefits.',
    },
    category: 'returns',
  },
  
  // Risk Ratios
  'beta': {
    term: 'Beta (3Y)',
    definition: 'Measures the fund\'s sensitivity to market movements. Beta of 1 means the fund moves with the market.',
    purpose: 'Helps understand fund volatility relative to the benchmark. Lower beta = less volatile.',
    interpretation: {
      good: 'Beta < 1: Less volatile than market (defensive). Beta > 1: More volatile (aggressive).',
      neutral: 'Beta = 1: Moves in line with market.',
    },
    category: 'risk',
  },
  'sharpeRatio': {
    term: 'Sharpe Ratio (3Y)',
    definition: 'Measures risk-adjusted returns. Higher Sharpe ratio means better returns per unit of risk.',
    purpose: 'Best metric to compare funds - shows which fund gives better returns for the risk taken.',
    interpretation: {
      good: 'Sharpe > 1: Excellent. Sharpe > 0.7: Good. Higher is always better.',
      bad: 'Sharpe < 0.5: Poor risk-adjusted returns.',
    },
    category: 'risk',
  },
  'sortinoRatio': {
    term: 'Sortino Ratio (3Y)',
    definition: 'Similar to Sharpe ratio but only considers downside risk (negative returns).',
    purpose: 'Better than Sharpe for investors who care more about avoiding losses than volatility.',
    interpretation: {
      good: 'Higher Sortino = better downside protection. Sortino > 1 is excellent.',
    },
    category: 'risk',
  },
  'jensensAlpha': {
    term: 'Jensen\'s Alpha (3Y)',
    definition: 'Measures fund manager\'s skill - returns above what the market would give for the same risk.',
    purpose: 'Shows if the fund manager is adding value beyond market returns.',
    interpretation: {
      good: 'Positive alpha = skilled fund manager. Alpha > 3% is excellent.',
      bad: 'Negative alpha = underperforming the market for the risk taken.',
    },
    category: 'risk',
  },
  'treynorRatio': {
    term: 'Treynor Ratio (3Y)',
    definition: 'Risk-adjusted return using beta instead of volatility. Measures returns per unit of market risk.',
    purpose: 'Useful for comparing funds with different market risk exposures.',
    interpretation: {
      good: 'Higher Treynor = better returns for market risk. > 0.1 is good.',
    },
    category: 'risk',
  },
  'informationRatio': {
    term: 'Information Ratio (3Y)',
    definition: 'Measures fund manager\'s consistency in outperforming the benchmark.',
    purpose: 'Shows how consistently the fund beats its benchmark - higher is better.',
    interpretation: {
      good: 'IR > 0.5: Consistent outperformance. Higher = more reliable.',
    },
    category: 'risk',
  },
  'volatility': {
    term: 'Volatility (Standard Deviation %)',
    definition: 'Measures how much the fund\'s returns fluctuate. Higher volatility = more ups and downs.',
    purpose: 'Helps assess risk tolerance. High volatility means you need to be comfortable with large swings.',
    interpretation: {
      good: 'Lower volatility = smoother returns, less stress.',
      bad: 'High volatility (>15%) = significant price swings, requires strong risk tolerance.',
    },
    category: 'risk',
  },
  'maximumDrawdown': {
    term: 'Maximum Drawdown (3Y %)',
    definition: 'The largest peak-to-trough decline in fund value over 3 years.',
    purpose: 'Shows worst-case scenario - how much you could have lost at the fund\'s lowest point.',
    interpretation: {
      good: 'Lower drawdown = better downside protection. < 20% is good.',
      bad: 'High drawdown (>30%) = significant losses possible during market downturns.',
    },
    category: 'risk',
  },
  
  // Capture Ratios
  'upsideCaptureRatio': {
    term: 'Upside Capture Ratio (3Y)',
    definition: 'Shows how much of the market\'s gains the fund captures when market goes up.',
    purpose: 'Measures fund\'s ability to participate in market rallies.',
    interpretation: {
      good: '> 100%: Captures more than market gains (excellent). 80-100%: Good participation.',
      bad: '< 80%: Misses market rallies.',
    },
    category: 'risk',
  },
  'downsideCaptureRatio': {
    term: 'Downside Capture Ratio (3Y)',
    definition: 'Shows how much of the market\'s losses the fund experiences when market falls.',
    purpose: 'Measures downside protection - lower is better.',
    interpretation: {
      good: '< 80%: Better downside protection than market.',
      bad: '> 100%: Loses more than market during downturns.',
    },
    category: 'risk',
  },
  
  // Allocations
  'largeCapAllocation': {
    term: 'Large Cap Allocation (%)',
    definition: 'Percentage of fund invested in large-cap stocks (top 100 companies by market cap).',
    purpose: 'Shows fund\'s exposure to stable, established companies.',
    interpretation: {
      good: 'High allocation (>70%) = stable, lower risk. Good for conservative investors.',
    },
    category: 'allocation',
  },
  'midCapAllocation': {
    term: 'Mid Cap Allocation (%)',
    definition: 'Percentage invested in mid-cap stocks (companies ranked 101-250 by market cap).',
    purpose: 'Shows growth potential - mid-caps can grow faster but are riskier.',
    interpretation: {
      good: 'Moderate allocation (10-30%) = balanced growth and risk.',
    },
    category: 'allocation',
  },
  'smallCapAllocation': {
    term: 'Small Cap Allocation (%)',
    definition: 'Percentage invested in small-cap stocks (companies beyond top 250).',
    purpose: 'Shows aggressive growth exposure - highest risk but highest potential.',
    interpretation: {
      good: 'Small allocation (<10%) = conservative. Higher = more aggressive.',
    },
    category: 'allocation',
  },
  'top10HoldingsConcentration': {
    term: 'Top 10 Holdings Concentration (%)',
    definition: 'Percentage of fund invested in its top 10 holdings.',
    purpose: 'Shows diversification - lower concentration = better diversification.',
    interpretation: {
      good: '< 40%: Well diversified. > 60%: Concentrated risk.',
      bad: 'Very high concentration (>70%) = high risk if top holdings fall.',
    },
    category: 'allocation',
  },
  
  // Financial Metrics
  'aum': {
    term: 'AUM (Assets Under Management)',
    definition: 'Total value of money invested in the fund, in Crores (₹ Cr).',
    purpose: 'Shows fund size - larger AUM often means more resources and stability.',
    interpretation: {
      good: 'Large AUM (>5000 Cr) = established fund, good liquidity.',
      neutral: 'Very large AUM (>50000 Cr) may limit flexibility.',
    },
    category: 'financial',
  },
  'expenseRatio': {
    term: 'Expense Ratio (TER %)',
    definition: 'Annual fee charged by the fund as percentage of AUM. Includes management and operational costs.',
    purpose: 'Directly impacts your returns - lower is better. 0.5-1% is typical for equity funds.',
    interpretation: {
      good: '< 1%: Low cost. Lower expense ratio = more money in your pocket.',
      bad: '> 1.5%: High cost, eats into returns significantly.',
    },
    category: 'financial',
  },
  'turnoverRatio': {
    term: 'Turnover Ratio (%)',
    definition: 'Measures how frequently the fund buys and sells stocks. Higher turnover = more trading.',
    purpose: 'High turnover may indicate active management but also higher costs.',
    interpretation: {
      good: 'Lower turnover (<50%) = tax-efficient, lower costs.',
      bad: 'Very high turnover (>100%) = frequent trading, higher costs and taxes.',
    },
    category: 'financial',
  },
  'shareOfCategoryAUM': {
    term: '% Share of Category AUM',
    definition: 'Fund\'s share of total assets in its category. Shows fund\'s popularity and market position.',
    purpose: 'Higher share often indicates investor trust and fund quality.',
    interpretation: {
      good: 'High share (>10%) = popular, trusted fund.',
    },
    category: 'financial',
  },
  
  // Stock Metrics
  'peRatio': {
    term: 'P/E Ratio (Price-to-Earnings)',
    definition: 'Stock price divided by earnings per share. Shows how expensive a stock is relative to earnings.',
    purpose: 'Lower P/E often means better value, but compare with industry average.',
    interpretation: {
      good: 'P/E < 20: Reasonable valuation. Compare with industry average.',
      bad: 'Very high P/E (>30) = expensive, may be overvalued.',
    },
    category: 'ratio',
  },
  'pbRatio': {
    term: 'P/B Ratio (Price-to-Book)',
    definition: 'Stock price divided by book value per share. Measures market value vs accounting value.',
    purpose: 'Lower P/B suggests better value. < 3 is generally good.',
    interpretation: {
      good: 'P/B < 2: Good value. P/B < 1: Undervalued (rare).',
    },
    category: 'ratio',
  },
  'roe': {
    term: 'ROE (Return on Equity)',
    definition: 'Company\'s profitability relative to shareholder equity. Shows how efficiently company uses capital.',
    purpose: 'Higher ROE = more efficient use of capital. > 15% is good.',
    interpretation: {
      good: 'ROE > 20%: Excellent. ROE > 15%: Good.',
      bad: 'ROE < 10%: Poor efficiency.',
    },
    category: 'ratio',
  },
  'roce': {
    term: 'ROCE (Return on Capital Employed)',
    definition: 'Measures company\'s profitability on all capital (equity + debt).',
    purpose: 'Better than ROE for companies with debt. > 15% is good.',
    interpretation: {
      good: 'ROCE > 20%: Excellent capital efficiency.',
    },
    category: 'ratio',
  },
  'debtToEquity': {
    term: 'Debt-to-Equity Ratio',
    definition: 'Company\'s total debt divided by shareholder equity. Shows financial leverage.',
    purpose: 'Lower is generally better. < 1 is conservative, > 2 is aggressive.',
    interpretation: {
      good: 'D/E < 1: Low debt, financially stable.',
      bad: 'D/E > 2: High debt, higher risk.',
    },
    category: 'ratio',
  },
};

/**
 * Get metric definition by key
 */
export function getMetricDefinition(key: string): MetricDefinition | undefined {
  return METRIC_DEFINITIONS[key];
}

/**
 * Get all definitions for a category
 */
export function getDefinitionsByCategory(category: MetricDefinition['category']): MetricDefinition[] {
  return Object.values(METRIC_DEFINITIONS).filter(def => def.category === category);
}



