'use client';

import { useState, useEffect } from 'react';
import { Plus, Settings, TrendingUp, PieChart, Building2, Sparkles, BarChart3 } from 'lucide-react';
import { getWatchlistItems, addToWatchlist, removeFromWatchlist } from '@/lib/utils/watchlist';
import type { WatchlistItem } from '@/lib/types/watchlist';
import WatchlistDashboard from '@/components/dashboard/WatchlistDashboard';
import MetricSelector from '@/components/dashboard/MetricSelector';

export default function DashboardPage() {
  const [watchlistItems, setWatchlistItems] = useState<WatchlistItem[]>([]);
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMetricSelector, setShowMetricSelector] = useState(false);

  useEffect(() => {
    loadWatchlist();
  }, []);

  const loadWatchlist = () => {
    const items = getWatchlistItems();
    setWatchlistItems(items);
    setLoading(false);
    
    // Load default metrics if none selected
    if (selectedMetrics.length === 0) {
      const defaultMetrics = [
        'returns1Y', 'returns3Y', 'returns5Y',
        'sharpeRatio', 'beta', 'volatility',
        'aum', 'expenseRatio'
      ];
      setSelectedMetrics(defaultMetrics);
    }
  };

  const handleRemoveItem = (itemId: string) => {
    removeFromWatchlist(itemId);
    loadWatchlist();
  };

  const handleMetricsChange = (metrics: string[]) => {
    setSelectedMetrics(metrics);
    // Save to localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('dashboard-selected-metrics', JSON.stringify(metrics));
    }
  };

  useEffect(() => {
    // Load saved metrics from localStorage
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('dashboard-selected-metrics');
      if (saved) {
        try {
          setSelectedMetrics(JSON.parse(saved));
        } catch (e) {
          // Ignore
        }
      }
    }
  }, []);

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

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-text-primary-light dark:text-text-primary-dark mb-2">
              My Dashboard
            </h1>
            <p className="text-text-secondary">
              Personalized view of your watchlist with AI-powered insights
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowMetricSelector(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-white dark:bg-surface-dark rounded-lg border border-border hover:bg-surface-light dark:hover:bg-surface-dark transition-smooth"
            >
              <Settings size={20} className="text-text-secondary" />
              <span className="text-sm font-medium text-text-primary-light dark:text-text-primary-dark">
                Customize Metrics
              </span>
            </button>
          </div>
        </div>

        {/* Watchlist Stats */}
        {watchlistItems.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-secondary mb-1">Watchlist Items</p>
                  <p className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark">
                    {watchlistItems.length}
                  </p>
                </div>
                <BarChart3 size={32} className="text-primary-green" />
              </div>
            </div>
            <div className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-secondary mb-1">Selected Metrics</p>
                  <p className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark">
                    {selectedMetrics.length}
                  </p>
                </div>
                <Settings size={32} className="text-primary-green" />
              </div>
            </div>
            <div className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-secondary mb-1">AI Insights</p>
                  <p className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark">
                    Active
                  </p>
                </div>
                <Sparkles size={32} className="text-primary-green" />
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {watchlistItems.length === 0 && (
          <div className="bg-white dark:bg-surface-dark rounded-card p-12 shadow-card text-center mb-8">
            <BarChart3 size={64} className="mx-auto mb-4 text-text-secondary" />
            <h3 className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark mb-2">
              Your Dashboard is Empty
            </h3>
            <p className="text-text-secondary mb-6 max-w-md mx-auto">
              Add stocks, mutual funds, or IPOs to your watchlist to see personalized insights,
              charts, and AI-powered analysis.
            </p>
            <div className="flex items-center justify-center space-x-4">
              <a
                href="/stocks"
                className="flex items-center space-x-2 px-6 py-3 bg-primary-green text-white rounded-lg hover:opacity-90 transition-smooth"
              >
                <TrendingUp size={20} />
                <span>Browse Stocks</span>
              </a>
              <a
                href="/mutual-funds"
                className="flex items-center space-x-2 px-6 py-3 bg-white dark:bg-surface-dark border border-border rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-smooth"
              >
                <PieChart size={20} />
                <span>Browse Mutual Funds</span>
              </a>
              <a
                href="/ipo"
                className="flex items-center space-x-2 px-6 py-3 bg-white dark:bg-surface-dark border border-border rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-smooth"
              >
                <Building2 size={20} />
                <span>Browse IPOs</span>
              </a>
            </div>
          </div>
        )}

        {/* Watchlist Dashboard */}
        {watchlistItems.length > 0 && (
          <WatchlistDashboard
            items={watchlistItems}
            selectedMetrics={selectedMetrics}
            onRemoveItem={handleRemoveItem}
          />
        )}

        {/* Metric Selector Modal */}
        {showMetricSelector && (
          <MetricSelector
            selectedMetrics={selectedMetrics}
            onClose={() => setShowMetricSelector(false)}
            onSave={handleMetricsChange}
          />
        )}
      </div>
    </div>
  );
}

