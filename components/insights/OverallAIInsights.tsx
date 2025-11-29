'use client';

import { useState, useEffect } from 'react';
import { Sparkles, Loader2, AlertTriangle, TrendingUp } from 'lucide-react';
import type { WatchlistItem } from '@/lib/types/watchlist';

interface OverallAIInsightsProps {
  items: WatchlistItem[];
  itemData: Map<string, any>;
  selectedMetrics: string[];
}

export default function OverallAIInsights({
  items,
  itemData,
  selectedMetrics,
}: OverallAIInsightsProps) {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showInsights, setShowInsights] = useState(false);

  const generateOverallInsight = async () => {
    setLoading(true);
    setError(null);

    try {
      // Prepare data for AI analysis
      const watchlistData = items.map(item => {
        const data = itemData.get(item.id);
        return {
          type: item.type,
          identifier: item.type === 'mutual-fund' ? item.schemeCode : item.type === 'stock' ? item.symbol : item.companyName,
          name: data?.schemeName || data?.name || data?.companyName || item.schemeCode || item.symbol || item.companyName,
          metrics: selectedMetrics.reduce((acc, metric) => {
            if (data && data[metric] !== undefined) {
              acc[metric] = data[metric];
            }
            return acc;
          }, {} as Record<string, any>),
        };
      }).filter(item => Object.keys(item.metrics).length > 0);

      if (watchlistData.length === 0) {
        setError('No data available for analysis');
        setLoading(false);
        return;
      }

      // Call AI insights API
      const response = await fetch('/api/insights', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'watchlist',
          data: watchlistData,
          selectedMetrics,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate insights');
      }

      const result = await response.json();
      setInsight(result.insight || result.summary || 'No overall insights available');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate insights');
    } finally {
      setLoading(false);
    }
  };

  if (!showInsights) {
    return (
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-card p-6 border border-purple-200 dark:border-purple-800 mb-8">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Sparkles className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              <h3 className="text-xl font-semibold text-text-primary-light dark:text-text-primary-dark">
                Overall Portfolio Analysis
              </h3>
            </div>
            <p className="text-sm text-text-secondary">
              Get AI-powered insights on your entire watchlist portfolio
            </p>
          </div>
          <button
            onClick={() => {
              setShowInsights(true);
              generateOverallInsight();
            }}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-smooth font-semibold"
          >
            Generate Insights
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-card p-6 border border-purple-200 dark:border-purple-800 mb-8">
        <div className="flex items-center gap-3 mb-4">
          <Loader2 className="w-5 h-5 text-purple-600 animate-spin" />
          <h3 className="text-xl font-semibold text-text-primary-light dark:text-text-primary-dark">
            Generating Overall Portfolio Insights...
          </h3>
        </div>
        <p className="text-sm text-text-secondary">Analyzing all watchlist items and selected metrics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 rounded-card p-6 border border-red-200 dark:border-red-800 mb-8">
        <div className="flex items-center gap-3 mb-2">
          <AlertTriangle className="w-5 h-5 text-red-600" />
          <h3 className="text-xl font-semibold text-red-900 dark:text-red-200">Insights Unavailable</h3>
        </div>
        <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
        <button
          onClick={() => {
            setError(null);
            generateOverallInsight();
          }}
          className="mt-4 text-sm text-red-600 hover:text-red-700 underline"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!insight) {
    return null;
  }

  return (
    <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-card p-6 border border-purple-200 dark:border-purple-800 mb-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Sparkles className="w-6 h-6 text-purple-600 dark:text-purple-400" />
          <h3 className="text-xl font-semibold text-text-primary-light dark:text-text-primary-dark">
            Overall Portfolio Analysis
          </h3>
        </div>
        <button
          onClick={() => setShowInsights(false)}
          className="text-sm text-text-secondary hover:text-text-primary-light dark:hover:text-text-primary-dark"
        >
          Hide
        </button>
      </div>
      <div className="prose prose-sm max-w-none">
        <p className="text-base text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
          {insight}
        </p>
      </div>
      <div className="mt-4 flex items-center space-x-2 text-sm text-text-secondary">
        <TrendingUp size={16} />
        <span>Based on {items.length} item{items.length !== 1 ? 's' : ''} and {selectedMetrics.length} selected metric{selectedMetrics.length !== 1 ? 's' : ''}</span>
      </div>
    </div>
  );
}

