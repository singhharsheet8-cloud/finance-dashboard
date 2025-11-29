// Metric definitions utility - client-side version

export interface MetricDefinition {
  metric: string;
  definition: string;
  purpose: string;
  interpretation?: string;
  goodRange?: string;
  category: 'returns' | 'risk' | 'allocation' | 'ratio' | 'other';
}

// Comprehensive metric definitions
const METRIC_DEFINITIONS: Record<string, MetricDefinition> = {
  // Returns
  'returns1M': {
    metric: '1 Month Returns',
    definition: 'The percentage change in NAV/price over the past 1 month.',
    purpose: 'Shows short-term performance and recent movement.',
    category: 'returns',
  },
  'returns3M': {
    metric: '3 Month Returns',
    definition: 'The percentage change in NAV/price over the past 3 months.',
    purpose: 'Indicates short-term performance trend.',
    category: 'returns',
  },
  'returns6M': {
    metric: '6 Month Returns',
    definition: 'The percentage change in NAV/price over the past 6 months.',
    purpose: 'Shows medium-term performance.',
    category: 'returns',
  },
  'returns1Y': {
    metric: '1 Year Returns',
    definition: 'The annualized percentage return over the past 1 year.',
    purpose: 'Key metric for evaluating yearly performance.',
    category: 'returns',
  },
  'returns3Y': {
    metric: '3 Year Returns',
    definition: 'The annualized percentage return over the past 3 years.',
    purpose: 'Important for assessing medium-term performance consistency.',
    category: 'returns',
  },
  'returns5Y': {
    metric: '5 Year Returns',
    definition: 'The annualized percentage return over the past 5 years.',
    purpose: 'Critical metric for long-term performance evaluation.',
    category: 'returns',
  },
  'returns10Y': {
    metric: '10 Year Returns',
    definition: 'The annualized percentage return over the past 10 years.',
    purpose: 'Shows long-term performance and consistency.',
    category: 'returns',
  },
  // Risk Ratios
  'sharpeRatio': {
    metric: 'Sharpe Ratio',
    definition: 'Measures risk-adjusted returns. Higher is better.',
    purpose: 'Evaluates return per unit of risk taken.',
    goodRange: '> 1.0 is good, > 2.0 is excellent',
    category: 'risk',
  },
  'beta': {
    metric: 'Beta',
    definition: 'Measures sensitivity to market movements. 1.0 = market average.',
    purpose: 'Assesses market risk and volatility relative to benchmark.',
    goodRange: '0.7-1.3 for balanced funds',
    category: 'risk',
  },
  'volatility': {
    metric: 'Volatility',
    definition: 'Standard deviation of returns, measures price fluctuation.',
    purpose: 'Indicates how much the price/NAV fluctuates.',
    goodRange: 'Lower is generally better for stability',
    category: 'risk',
  },
  'sortinoRatio': {
    metric: 'Sortino Ratio',
    definition: 'Measures risk-adjusted returns considering only downside risk.',
    purpose: 'Better than Sharpe for evaluating downside protection.',
    goodRange: '> 1.0 is good',
    category: 'risk',
  },
  // Allocations
  'largeCapAllocation': {
    metric: 'Large Cap Allocation',
    definition: 'Percentage of portfolio invested in large-cap stocks.',
    purpose: 'Shows portfolio composition and risk profile.',
    category: 'allocation',
  },
  'midCapAllocation': {
    metric: 'Mid Cap Allocation',
    definition: 'Percentage of portfolio invested in mid-cap stocks.',
    purpose: 'Indicates growth potential and risk level.',
    category: 'allocation',
  },
  'smallCapAllocation': {
    metric: 'Small Cap Allocation',
    definition: 'Percentage of portfolio invested in small-cap stocks.',
    purpose: 'Shows higher risk/higher return potential.',
    category: 'allocation',
  },
  // Other
  'aum': {
    metric: 'Assets Under Management',
    definition: 'Total value of assets managed by the fund.',
    purpose: 'Indicates fund size and popularity.',
    category: 'other',
  },
  'expenseRatio': {
    metric: 'Expense Ratio',
    definition: 'Annual fees as percentage of AUM.',
    purpose: 'Lower is better - impacts net returns.',
    goodRange: '< 1.5% for equity funds',
    category: 'ratio',
  },
  'peRatio': {
    metric: 'P/E Ratio',
    definition: 'Price to Earnings ratio. Lower may indicate undervaluation.',
    purpose: 'Valuation metric for stocks.',
    goodRange: '10-25 for most stocks',
    category: 'ratio',
  },
  'roe': {
    metric: 'Return on Equity',
    definition: 'Profitability metric showing efficiency of equity usage.',
    purpose: 'Higher indicates better profitability.',
    goodRange: '> 15% is good',
    category: 'ratio',
  },
};

export function getMetricDefinitions(): Record<string, MetricDefinition> {
  return METRIC_DEFINITIONS;
}

export function getMetricDefinition(key: string): MetricDefinition | undefined {
  return METRIC_DEFINITIONS[key];
}
