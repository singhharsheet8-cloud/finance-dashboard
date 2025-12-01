'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Sparkles } from 'lucide-react';
import AddToWatchlistButton from '@/components/dashboard/AddToWatchlistButton';
import MetricCardWithTooltip from '@/components/metrics/MetricCardWithTooltip';
import ReturnsChart from '@/components/charts/ReturnsChart';
import RiskRatiosChart from '@/components/charts/RiskRatiosChart';
import AllocationsChart from '@/components/charts/AllocationsChart';
import AIInsightCard from '@/components/insights/AIInsightCard';
import { getMetricDefinitions } from '@/lib/utils/metric-definitions';

export default function MFDetailPage() {
  const params = useParams();
  const router = useRouter();
  const schemeCode = params.schemeCode as string;
  
  const [mfData, setMfData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showAIInsights, setShowAIInsights] = useState(false);

  useEffect(() => {
    fetchMFData();
  }, [schemeCode]);

  const fetchMFData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/mf/detailed?schemeCode=${schemeCode}`);
      if (response.ok) {
        const data = await response.json();
        setMfData(data);
      }
    } catch (error) {
      console.error('Error fetching MF data:', error);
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

  if (!mfData) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <p className="text-text-secondary">Mutual Fund not found</p>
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

  const metricDefinitions = getMetricDefinitions();

  const returnsData = {
    '1M': mfData.returns1M,
    '3M': mfData.returns3M,
    '6M': mfData.returns6M,
    '1Y': mfData.returns1Y,
    '3Y': mfData.returns3Y,
    '5Y': mfData.returns5Y,
    '10Y': mfData.returns10Y,
  };

  const riskRatiosData = {
    sharpeRatio: mfData.sharpeRatio,
    sortinoRatio: mfData.sortinoRatio,
    beta: mfData.beta,
    volatility: mfData.volatility,
    jensensAlpha: mfData.jensensAlpha,
    treynorRatio: mfData.treynorRatio,
  };

  const allocationsData = {
    largeCap: mfData.largeCapAllocation,
    midCap: mfData.midCapAllocation,
    smallCap: mfData.smallCapAllocation,
  };

  const keyMetrics = [
    { key: 'returns1Y', label: '1 Year Returns' },
    { key: 'returns3Y', label: '3 Year Returns' },
    { key: 'returns5Y', label: '5 Year Returns' },
    { key: 'sharpeRatio', label: 'Sharpe Ratio' },
    { key: 'beta', label: 'Beta' },
    { key: 'volatility', label: 'Volatility' },
    { key: 'aum', label: 'AUM' },
    { key: 'expenseRatio', label: 'Expense Ratio' },
  ].filter(m => mfData[m.key] !== undefined);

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
            type="mutual-fund"
            identifier={schemeCode}
            name={mfData.schemeName}
          />
        </div>

        {/* MF Header */}
        <div className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card mb-6">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold text-text-primary-light dark:text-text-primary-dark mb-2">
                {mfData.schemeName || 'Mutual Fund'}
              </h1>
              <p className="text-lg text-text-secondary">{mfData.category || 'N/A'}</p>
              {mfData.benchmark && (
                <p className="text-sm text-text-secondary mt-1">Benchmark: {mfData.benchmark}</p>
              )}
            </div>
            <div className="text-right">
              <p className="text-5xl font-bold text-text-primary-light dark:text-text-primary-dark mb-2">
                ₹{mfData.nav?.toFixed(2) || '0.00'}
              </p>
              <p className="text-sm text-text-secondary">NAV</p>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t border-border">
            {keyMetrics.map(metric => {
              const def = metricDefinitions[metric.key];
              const value = mfData[metric.key];
              return (
                <div key={metric.key}>
                  <p className="text-sm text-text-secondary mb-1">{metric.label}</p>
                  <p className="text-lg font-semibold">
                    {typeof value === 'number' 
                      ? (metric.key.includes('Ratio') || metric.key.includes('Return') || metric.key.includes('volatility')
                          ? `${value.toFixed(2)}${metric.key.includes('Return') || metric.key.includes('volatility') ? '%' : ''}`
                          : metric.key === 'aum'
                          ? `₹${(value / 10000).toFixed(2)} Cr`
                          : value.toFixed(2))
                      : 'N/A'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Detailed Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
          {Object.entries(mfData).filter(([key, value]) => {
            return value !== undefined && value !== null && 
                   (key.includes('return') || key.includes('Ratio') || key.includes('beta') || 
                    key.includes('volatility') || key.includes('allocation') || key.includes('Alpha'));
          }).map(([key, value]) => {
            const def = metricDefinitions[key];
            if (!def) return null;
            return (
              <MetricCardWithTooltip
                key={key}
                title={def.metric}
                value={typeof value === 'number' ? value : String(value)}
                definition={def.definition}
                purpose={def.purpose}
                interpretation={def.interpretation}
                goodRange={def.goodRange}
              />
            );
          })}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {returnsData && Object.keys(returnsData).some(k => returnsData[k as keyof typeof returnsData]) && (
            <div className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card">
              <h3 className="text-xl font-bold mb-4 text-text-primary-light dark:text-text-primary-dark">
                Returns Performance
              </h3>
              <ReturnsChart data={returnsData} type="mutual-fund" />
            </div>
          )}

          {riskRatiosData && Object.keys(riskRatiosData).some(k => riskRatiosData[k as keyof typeof riskRatiosData]) && (
            <div className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card">
              <h3 className="text-xl font-bold mb-4 text-text-primary-light dark:text-text-primary-dark">
                Risk Ratios
              </h3>
              <RiskRatiosChart data={riskRatiosData} />
            </div>
          )}

          {allocationsData && Object.keys(allocationsData).some(k => allocationsData[k as keyof typeof allocationsData]) && (
            <div className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card">
              <h3 className="text-xl font-bold mb-4 text-text-primary-light dark:text-text-primary-dark">
                Portfolio Allocations
              </h3>
              <AllocationsChart data={allocationsData} />
            </div>
          )}
        </div>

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
              type="mutual-fund"
              identifier={schemeCode}
              data={mfData}
              selectedMetrics={Object.keys(mfData).filter(k => mfData[k] !== undefined && mfData[k] !== null)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
