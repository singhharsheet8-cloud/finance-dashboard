'use client';

import { useState, useEffect } from 'react';
import { Sparkles, Loader2, AlertTriangle } from 'lucide-react';

interface AIInsightCardProps {
  type: 'mutual-fund' | 'stock' | 'ipo';
  identifier: string;
  data: any;
  selectedMetrics: string[];
}

export default function AIInsightCard({
  type,
  identifier,
  data,
  selectedMetrics,
}: AIInsightCardProps) {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchInsight();
  }, [type, identifier, selectedMetrics]);

  const fetchInsight = async () => {
    setLoading(true);
    setError(null);

    try {
      const endpoint = type === 'mutual-fund' 
        ? `/api/insights/mf?schemeCode=${identifier}`
        : type === 'stock'
        ? `/api/insights/stock?symbol=${identifier}`
        : `/api/insights/ipo?companyName=${identifier}`;

      const response = await fetch(endpoint);
      if (!response.ok) {
        throw new Error('Failed to fetch insights');
      }

      const result = await response.json();
      setInsight(result.insight || result.summary || 'No insights available');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load insights');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-6 border border-blue-200 dark:border-blue-800">
        <div className="flex items-center gap-3 mb-4">
          <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
          <h3 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark">
            Generating AI Insights...
          </h3>
        </div>
        <p className="text-sm text-text-secondary">Analyzing metrics and generating recommendations...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-6 border border-red-200 dark:border-red-800">
        <div className="flex items-center gap-3 mb-2">
          <AlertTriangle className="w-5 h-5 text-red-600" />
          <h3 className="text-lg font-semibold text-red-900 dark:text-red-200">Analysis Unavailable</h3>
        </div>
        <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
        <button
          onClick={fetchInsight}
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
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-6 border border-blue-200 dark:border-blue-800">
      <div className="flex items-center gap-3 mb-4">
        <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        <h3 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark">
          AI-Powered Analysis
        </h3>
      </div>
      <div className="prose prose-sm max-w-none">
        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
          {insight}
        </p>
      </div>
    </div>
  );
}

