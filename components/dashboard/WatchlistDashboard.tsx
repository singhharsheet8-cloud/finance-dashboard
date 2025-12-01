'use client';

import { useState, useEffect } from 'react';
import { X, TrendingUp, PieChart, Building2, Sparkles } from 'lucide-react';
import type { WatchlistItem } from '@/lib/types/watchlist';
import WatchlistItemCard from './WatchlistItemCard';
import OverallAIInsights from '../insights/OverallAIInsights';

interface WatchlistDashboardProps {
  items: WatchlistItem[];
  selectedMetrics: string[];
  onRemoveItem: (itemId: string) => void;
}

export default function WatchlistDashboard({
  items,
  selectedMetrics,
  onRemoveItem,
}: WatchlistDashboardProps) {
  const [itemData, setItemData] = useState<Map<string, any>>(new Map());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAllItemData();
  }, [items]);

  const loadAllItemData = async () => {
    setLoading(true);
    const dataMap = new Map();

    for (const item of items) {
      try {
        let data: any = null;

        if (item.type === 'mutual-fund' && item.schemeCode) {
          const response = await fetch(`/api/mf/detailed?schemeCode=${item.schemeCode}`);
          if (response.ok) {
            data = await response.json();
          }
        } else if (item.type === 'stock' && item.symbol) {
          const response = await fetch(`/api/stocks/detailed?symbol=${item.symbol}`);
          if (response.ok) {
            data = await response.json();
          }
        } else if (item.type === 'ipo' && item.companyName) {
          // IPO data would come from IPO API
          // For now, placeholder
          data = { companyName: item.companyName, type: 'ipo' };
        }

        if (data) {
          dataMap.set(item.id, data);
        }
      } catch (error) {
        console.error(`Error loading data for ${item.id}:`, error);
      }
    }

    setItemData(dataMap);
    setLoading(false);
  };

  const mfItems = items.filter(i => i.type === 'mutual-fund');
  const stockItems = items.filter(i => i.type === 'stock');
  const ipoItems = items.filter(i => i.type === 'ipo');

  if (loading) {
    return (
      <div className="space-y-6">
        {items.map(item => (
          <div key={item.id} className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card animate-pulse">
            <div className="h-64 bg-surface-light dark:bg-surface-dark rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Overall AI Insights */}
      {items.length > 0 && (
        <OverallAIInsights items={items} itemData={itemData} selectedMetrics={selectedMetrics} />
      )}

      {/* Mutual Funds Section */}
      {mfItems.length > 0 && (
        <section>
          <div className="flex items-center space-x-2 mb-4">
            <PieChart size={24} className="text-primary-green" />
            <h2 className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
              Mutual Funds ({mfItems.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-6">
            {mfItems.map(item => (
              <WatchlistItemCard
                key={item.id}
                item={item}
                data={itemData.get(item.id)}
                selectedMetrics={selectedMetrics}
                onRemove={() => onRemoveItem(item.id)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Stocks Section */}
      {stockItems.length > 0 && (
        <section>
          <div className="flex items-center space-x-2 mb-4">
            <TrendingUp size={24} className="text-primary-green" />
            <h2 className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
              Stocks ({stockItems.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-6">
            {stockItems.map(item => (
              <WatchlistItemCard
                key={item.id}
                item={item}
                data={itemData.get(item.id)}
                selectedMetrics={selectedMetrics}
                onRemove={() => onRemoveItem(item.id)}
              />
            ))}
          </div>
        </section>
      )}

      {/* IPOs Section */}
      {ipoItems.length > 0 && (
        <section>
          <div className="flex items-center space-x-2 mb-4">
            <Building2 size={24} className="text-primary-green" />
            <h2 className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
              IPOs ({ipoItems.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-6">
            {ipoItems.map(item => (
              <WatchlistItemCard
                key={item.id}
                item={item}
                data={itemData.get(item.id)}
                selectedMetrics={selectedMetrics}
                onRemove={() => onRemoveItem(item.id)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}


