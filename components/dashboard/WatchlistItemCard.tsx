'use client';

import { useState } from 'react';
import { X, TrendingUp, TrendingDown, Sparkles } from 'lucide-react';
import type { WatchlistItem } from '@/lib/types/watchlist';
import MetricCardWithTooltip from '../metrics/MetricCardWithTooltip';
import ReturnsChart from '../charts/ReturnsChart';
import RiskRatiosChart from '../charts/RiskRatiosChart';
import AllocationsChart from '../charts/AllocationsChart';
import AIInsightCard from '../insights/AIInsightCard';
import { getMetricDefinitions } from '@/lib/utils/metric-definitions';

interface WatchlistItemCardProps {
  item: WatchlistItem;
  data: any;
  selectedMetrics: string[];
  onRemove: () => void;
}

export default function WatchlistItemCard({
  item,
  data,
  selectedMetrics,
  onRemove,
}: WatchlistItemCardProps) {
  const [showAIInsights, setShowAIInsights] = useState(false);

  if (!data) {
    return (
      <div className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
              {item.type === 'mutual-fund' ? item.schemeCode : item.type === 'stock' ? item.symbol : item.companyName}
            </h3>
            <p className="text-sm text-text-secondary">Loading data...</p>
          </div>
          <button
            onClick={onRemove}
            className="p-2 hover:bg-surface-light dark:hover:bg-surface-dark rounded-lg transition-smooth"
          >
            <X size={20} className="text-text-secondary" />
          </button>
        </div>
      </div>
    );
  }

  const name = data.schemeName || data.name || data.companyName || item.schemeCode || item.symbol || item.companyName;
  const category = data.category || data.sector || data.industry || '';

  // Filter metrics that exist in data
  const availableMetrics = selectedMetrics.filter(metric => {
    const value = data[metric];
    return value !== undefined && value !== null && value !== '';
  });

  // Get metric definitions
  const metricDefinitions = getMetricDefinitions();

  // Prepare chart data
  const returnsData = item.type === 'mutual-fund' ? {
    '1M': data.returns1M,
    '3M': data.returns3M,
    '6M': data.returns6M,
    '1Y': data.returns1Y,
    '3Y': data.returns3Y,
    '5Y': data.returns5Y,
    '10Y': data.returns10Y,
  } : item.type === 'stock' ? {
    '1D': data.changePercent,
    '1W': data.returns1W,
    '1M': data.returns1M,
    '3M': data.returns3M,
    '1Y': data.returns1Y,
  } : null;

  const riskRatiosData = item.type === 'mutual-fund' ? {
    sharpeRatio: data.sharpeRatio,
    sortinoRatio: data.sortinoRatio,
    beta: data.beta,
    volatility: data.volatility,
    jensensAlpha: data.jensensAlpha,
    treynorRatio: data.treynorRatio,
  } : null;

  const allocationsData = item.type === 'mutual-fund' ? {
    largeCap: data.largeCapAllocation,
    midCap: data.midCapAllocation,
    smallCap: data.smallCapAllocation,
  } : null;

  return (
    <div className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-2">
            <h3 className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
              {name}
            </h3>
            {item.type === 'mutual-fund' && data.nav && (
              <span className="text-xl font-semibold text-text-secondary">
                NAV: ₹{data.nav.toFixed(2)}
              </span>
            )}
            {item.type === 'stock' && data.currentPrice && (
              <div className="flex items-center space-x-2">
                <span className="text-xl font-semibold text-text-primary-light dark:text-text-primary-dark">
                  ₹{data.currentPrice.toFixed(2)}
                </span>
                {data.changePercent !== undefined && (
                  <span className={`text-sm font-semibold flex items-center space-x-1 ${
                    data.changePercent >= 0 ? 'text-primary-green' : 'text-primary-red'
                  }`}>
                    {data.changePercent >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                    <span>{data.changePercent >= 0 ? '+' : ''}{data.changePercent.toFixed(2)}%</span>
                  </span>
                )}
              </div>
            )}
          </div>
          {category && (
            <p className="text-sm text-text-secondary">{category}</p>
          )}
          {item.notes && (
            <p className="text-sm text-text-secondary mt-2 italic">{item.notes}</p>
          )}
        </div>
        <button
          onClick={onRemove}
          className="p-2 hover:bg-surface-light dark:hover:bg-surface-dark rounded-lg transition-smooth"
        >
          <X size={20} className="text-text-secondary" />
        </button>
      </div>

      {/* Selected Metrics Grid */}
      {availableMetrics.length > 0 && (
        <div className="mb-6">
          <h4 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark mb-4">
            Selected Metrics
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {availableMetrics.map(metric => {
              const value = data[metric];
              const definition = metricDefinitions[metric];
              
              return (
                <MetricCardWithTooltip
                  key={metric}
                  title={definition?.metric || metric}
                  value={value}
                  definition={definition?.definition || ''}
                  purpose={definition?.purpose || ''}
                  interpretation={definition?.interpretation}
                  goodRange={definition?.goodRange}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {returnsData && Object.keys(returnsData).length > 0 && (
          <div className="bg-surface-light dark:bg-surface-dark rounded-lg p-4">
            <h4 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark mb-4">
              Returns Performance
            </h4>
            <ReturnsChart data={returnsData} type={item.type} />
          </div>
        )}

        {riskRatiosData && Object.keys(riskRatiosData).length > 0 && (
          <div className="bg-surface-light dark:bg-surface-dark rounded-lg p-4">
            <h4 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark mb-4">
              Risk Ratios
            </h4>
            <RiskRatiosChart data={riskRatiosData} />
          </div>
        )}

        {allocationsData && Object.keys(allocationsData).length > 0 && (
          <div className="bg-surface-light dark:bg-surface-dark rounded-lg p-4">
            <h4 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark mb-4">
              Portfolio Allocations
            </h4>
            <AllocationsChart data={allocationsData} />
          </div>
        )}
      </div>

      {/* AI Insights - On Demand */}
      <div className="mt-6">
        {!showAIInsights ? (
          <button
            onClick={() => setShowAIInsights(true)}
            className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-lg hover:from-blue-100 hover:to-indigo-100 dark:hover:from-blue-900/30 dark:hover:to-indigo-900/30 transition-smooth"
          >
            <Sparkles size={20} className="text-blue-600 dark:text-blue-400" />
            <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
              Generate AI Insights
            </span>
          </button>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Sparkles size={20} className="text-primary-green" />
                <h4 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark">
                  AI-Powered Insights
                </h4>
              </div>
              <button
                onClick={() => setShowAIInsights(false)}
                className="text-sm text-text-secondary hover:text-text-primary-light dark:hover:text-text-primary-dark"
              >
                Hide
              </button>
            </div>
            <AIInsightCard
              type={item.type}
              identifier={item.type === 'mutual-fund' ? item.schemeCode || '' : item.type === 'stock' ? item.symbol || '' : item.companyName || ''}
              data={data}
              selectedMetrics={availableMetrics}
            />
          </div>
        )}
      </div>
    </div>
  );
}

