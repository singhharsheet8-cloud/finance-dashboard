'use client';

import { useState } from 'react';
import { Info } from 'lucide-react';

interface MetricCardWithTooltipProps {
  title: string;
  value: string | number;
  definition?: string;
  purpose?: string;
  interpretation?: string;
  goodRange?: string;
  className?: string;
}

export default function MetricCardWithTooltip({
  title,
  value,
  definition,
  purpose,
  interpretation,
  goodRange,
  className = '',
}: MetricCardWithTooltipProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  const formattedValue = typeof value === 'number' 
    ? value.toLocaleString('en-IN', { maximumFractionDigits: 2 })
    : value;

  return (
    <div className={`relative bg-white dark:bg-surface-dark rounded-lg p-4 border border-border hover:shadow-md transition-smooth ${className}`}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center space-x-2 flex-1">
          <h4 className="text-sm font-semibold text-text-primary-light dark:text-text-primary-dark">
            {title}
          </h4>
          {(definition || purpose) && (
            <div
              className="relative"
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
            >
              <Info size={16} className="text-text-secondary cursor-help" />
              {showTooltip && (definition || purpose) && (
                <div className="absolute z-50 bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-64 p-3 bg-gray-900 text-white text-xs rounded-lg shadow-xl">
                  {definition && (
                    <p className="mb-2">
                      <strong>Definition:</strong> {definition}
                    </p>
                  )}
                  {purpose && (
                    <p className="mb-2">
                      <strong>Purpose:</strong> {purpose}
                    </p>
                  )}
                  {interpretation && (
                    <p className="mb-2">
                      <strong>Interpretation:</strong> {interpretation}
                    </p>
                  )}
                  {goodRange && (
                    <p>
                      <strong>Good Range:</strong> {goodRange}
                    </p>
                  )}
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full">
                    <div className="border-4 border-transparent border-t-gray-900"></div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <p className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
        {formattedValue}
        {typeof value === 'number' && (title.includes('Ratio') || title.includes('%')) && '%'}
      </p>
    </div>
  );
}

