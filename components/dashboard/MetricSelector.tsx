'use client';

import { useState, useEffect } from 'react';
import { X, Check, Search } from 'lucide-react';
import { getMetricDefinitions } from '@/lib/utils/metric-definitions';

interface MetricSelectorProps {
  selectedMetrics: string[];
  onClose: () => void;
  onSave: (metrics: string[]) => void;
}

export default function MetricSelector({ selectedMetrics, onSave, onClose }: MetricSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [localSelected, setLocalSelected] = useState<string[]>(selectedMetrics);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const metricDefinitions = getMetricDefinitions();
  const allMetrics = Object.keys(metricDefinitions);

  const categories = ['all', 'returns', 'risk', 'allocation', 'ratio', 'other'];

  const filteredMetrics = allMetrics.filter(metric => {
    const def = metricDefinitions[metric];
    const matchesSearch = def.metric.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         metric.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || def.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const toggleMetric = (metric: string) => {
    if (localSelected.includes(metric)) {
      setLocalSelected(localSelected.filter(m => m !== metric));
    } else {
      setLocalSelected([...localSelected, metric]);
    }
  };

  const handleSave = () => {
    onSave(localSelected);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-surface-dark rounded-card shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
              Customize Metrics
            </h2>
            <p className="text-sm text-text-secondary mt-1">
              Select which metrics to display on your dashboard
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-surface-light dark:hover:bg-surface-dark rounded-lg transition-smooth"
          >
            <X size={24} className="text-text-secondary" />
          </button>
        </div>

        {/* Search and Filters */}
        <div className="p-6 border-b border-border space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary" size={20} />
            <input
              type="text"
              placeholder="Search metrics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-border bg-white dark:bg-surface-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary-green"
            />
          </div>
          <div className="flex items-center space-x-2 overflow-x-auto">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setCategoryFilter(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-smooth ${
                  categoryFilter === category
                    ? 'bg-primary-green text-white'
                    : 'bg-surface-light dark:bg-surface-dark text-text-secondary hover:bg-surface-dark dark:hover:bg-surface-light'
                }`}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Metrics List */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-2">
            {filteredMetrics.map(metric => {
              const def = metricDefinitions[metric];
              const isSelected = localSelected.includes(metric);
              
              return (
                <button
                  key={metric}
                  onClick={() => toggleMetric(metric)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-smooth ${
                    isSelected
                      ? 'border-primary-green bg-green-50 dark:bg-green-900/20'
                      : 'border-border hover:border-primary-green/50 hover:bg-surface-light dark:hover:bg-surface-dark'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-semibold text-text-primary-light dark:text-text-primary-dark">
                          {def.metric}
                        </h4>
                        <span className="text-xs px-2 py-1 bg-surface-light dark:bg-surface-dark rounded-full text-text-secondary">
                          {def.category}
                        </span>
                      </div>
                      <p className="text-sm text-text-secondary">{def.definition}</p>
                      {def.purpose && (
                        <p className="text-xs text-text-secondary mt-1 italic">Purpose: {def.purpose}</p>
                      )}
                    </div>
                    <div className={`ml-4 p-2 rounded-lg ${
                      isSelected ? 'bg-primary-green text-white' : 'bg-surface-light dark:bg-surface-dark'
                    }`}>
                      {isSelected && <Check size={20} />}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-border">
          <div className="text-sm text-text-secondary">
            {localSelected.length} metric{localSelected.length !== 1 ? 's' : ''} selected
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="px-6 py-2 rounded-lg border border-border hover:bg-surface-light dark:hover:bg-surface-dark transition-smooth"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2 rounded-lg bg-primary-green text-white hover:opacity-90 transition-smooth"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


