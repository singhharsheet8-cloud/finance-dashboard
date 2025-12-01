'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { TrendingUp, TrendingDown, ArrowLeft, Sparkles } from 'lucide-react';
import AddToWatchlistButton from '@/components/dashboard/AddToWatchlistButton';
import MetricCardWithTooltip from '@/components/metrics/MetricCardWithTooltip';
import ReturnsChart from '@/components/charts/ReturnsChart';
import AIInsightCard from '@/components/insights/AIInsightCard';

export default function StockDetailPage() {
  const params = useParams();
  const router = useRouter();
  const symbol = params.symbol as string;
  
  const [stockData, setStockData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showAIInsights, setShowAIInsights] = useState(false);

  useEffect(() => {
    fetchStockData();
  }, [symbol]);

  const fetchStockData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/stocks/detailed?symbol=${symbol}`);
      if (response.ok) {
        const data = await response.json();
        setStockData(data);
      }
    } catch (error) {
      console.error('Error fetching stock data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-12 bg-surface-light dark:bg-surface-dark rounded-card"></div>
            <div className="h-64 bg-surface-light dark:bg-surface-dark rounded-card"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!stockData) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <p className="text-text-secondary">Stock not found</p>
            <button
              onClick={() => router.back()}
              className="mt-4 text-primary-green hover:underline"
            >
              Go back
            </button>
          </div>
        </div>
      </div>
    );
  }

  const returnsData = {
    '1D': stockData.changePercent,
    '1W': stockData.returns1W,
    '1M': stockData.returns1M,
    '3M': stockData.returns3M,
    '1Y': stockData.returns1Y,
  };

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => router.back()}
            className="flex items-center space-x-2 text-text-secondary hover:text-text-primary-light dark:hover:text-text-primary-dark"
          >
            <ArrowLeft size={20} />
            <span>Back</span>
          </button>
          <AddToWatchlistButton
            type="stock"
            identifier={symbol}
            name={stockData.name}
          />
        </div>

        {/* Stock Header */}
        <div className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card mb-6">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold text-text-primary-light dark:text-text-primary-dark mb-2">
                {stockData.name}
              </h1>
              <p className="text-lg text-text-secondary">{symbol}</p>
              {stockData.sector && (
                <span className="inline-block mt-2 px-3 py-1 text-sm font-medium bg-surface-light dark:bg-surface-dark rounded-full text-text-secondary">
                  {stockData.sector}
                </span>
              )}
            </div>
            <div className="text-right">
              <p className="text-5xl font-bold text-text-primary-light dark:text-text-primary-dark mb-2">
                ₹{stockData.currentPrice?.toFixed(2) || '0.00'}
              </p>
              {stockData.changePercent !== undefined && (
                <div className={`flex items-center space-x-2 justify-end ${
                  stockData.changePercent >= 0 ? 'text-primary-green' : 'text-primary-red'
                }`}>
                  {stockData.changePercent >= 0 ? (
                    <TrendingUp size={24} />
                  ) : (
                    <TrendingDown size={24} />
                  )}
                  <span className="text-2xl font-semibold">
                    {stockData.changePercent >= 0 ? '+' : ''}{stockData.changePercent.toFixed(2)}%
                  </span>
                  <span className="text-sm">
                    ({stockData.change >= 0 ? '+' : ''}₹{stockData.change?.toFixed(2) || '0.00'})
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Price Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t border-border">
            <div>
              <p className="text-sm text-text-secondary mb-1">Open</p>
              <p className="text-lg font-semibold">₹{stockData.open?.toFixed(2) || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-text-secondary mb-1">High</p>
              <p className="text-lg font-semibold text-primary-green">₹{stockData.high?.toFixed(2) || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-text-secondary mb-1">Low</p>
              <p className="text-lg font-semibold text-primary-red">₹{stockData.low?.toFixed(2) || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-text-secondary mb-1">Previous Close</p>
              <p className="text-lg font-semibold">₹{stockData.previousClose?.toFixed(2) || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-text-secondary mb-1">52W High</p>
              <p className="text-lg font-semibold text-primary-green">₹{stockData.high52Week?.toFixed(2) || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-text-secondary mb-1">52W Low</p>
              <p className="text-lg font-semibold text-primary-red">₹{stockData.low52Week?.toFixed(2) || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-text-secondary mb-1">Volume</p>
              <p className="text-lg font-semibold">
                {stockData.volume ? (stockData.volume / 1000000).toFixed(2) + 'M' : 'N/A'}
              </p>
            </div>
            <div>
              <p className="text-sm text-text-secondary mb-1">Market Cap</p>
              <p className="text-lg font-semibold">
                {stockData.marketCap ? `₹${(stockData.marketCap / 10000).toFixed(2)} Cr` : 'N/A'}
              </p>
            </div>
          </div>
        </div>

        {/* Fundamental Ratios */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {stockData.peRatio !== undefined && (
            <MetricCardWithTooltip
              title="P/E Ratio"
              value={stockData.peRatio}
              definition="Price to Earnings ratio. Lower may indicate undervaluation."
              purpose="Valuation metric for stocks."
              goodRange="10-25 for most stocks"
            />
          )}
          {stockData.pbRatio !== undefined && (
            <MetricCardWithTooltip
              title="P/B Ratio"
              value={stockData.pbRatio}
              definition="Price to Book ratio. Compares market price to book value."
              purpose="Valuation metric."
            />
          )}
          {stockData.roe !== undefined && (
            <MetricCardWithTooltip
              title="ROE"
              value={`${stockData.roe}%`}
              definition="Return on Equity. Profitability metric."
              purpose="Shows efficiency of equity usage."
              goodRange="> 15% is good"
            />
          )}
          {stockData.roce !== undefined && (
            <MetricCardWithTooltip
              title="ROCE"
              value={`${stockData.roce}%`}
              definition="Return on Capital Employed."
              purpose="Overall profitability metric."
            />
          )}
        </div>

        {/* Charts */}
         {returnsData && Object.keys(returnsData).some(k => returnsData[k as keyof typeof returnsData]) && (
          <div className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card mb-6">
            <h3 className="text-xl font-bold mb-4 text-text-primary-light dark:text-text-primary-dark">
              Returns Performance
            </h3>
            <ReturnsChart data={returnsData} type="stock" />
          </div>
        )}

        {/* AI Insights - On Demand */}
        <div className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card">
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
            <AIInsightCard
              type="stock"
              identifier={symbol}
              data={stockData}
              selectedMetrics={Object.keys(stockData).filter(k => stockData[k] !== undefined && stockData[k] !== null)}
            />
          )}
        </div>
      </div>
    </div>
  );
}

