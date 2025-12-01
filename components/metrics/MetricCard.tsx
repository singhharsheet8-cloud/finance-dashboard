'use client';

import { TrendingUp, TrendingDown } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: number;
  changePercent?: number;
  icon?: React.ReactNode;
  className?: string;
}

export default function MetricCard({
  title,
  value,
  change,
  changePercent,
  icon,
  className = '',
}: MetricCardProps) {
  const isPositive = change !== undefined ? change >= 0 : changePercent !== undefined ? changePercent >= 0 : null;
  const hasChange = change !== undefined || changePercent !== undefined;

  return (
    <div className={`bg-white dark:bg-surface-dark rounded-card p-6 shadow-card card-hover ${className}`}>
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm text-text-secondary font-medium">{title}</p>
        {icon && <div className="text-text-secondary">{icon}</div>}
      </div>
      
      <div className="flex items-baseline space-x-2">
        <h3 className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
          {typeof value === 'number' ? value.toLocaleString('en-IN') : value}
        </h3>
        
        {hasChange && (
          <div className={`flex items-center space-x-1 ${
            isPositive ? 'text-primary-green' : 'text-primary-red'
          }`}>
            {isPositive ? (
              <TrendingUp size={16} />
            ) : (
              <TrendingDown size={16} />
            )}
            <span className="text-sm font-semibold">
              {changePercent !== undefined 
                ? `${Math.abs(changePercent).toFixed(2)}%`
                : change !== undefined
                ? `${isPositive ? '+' : ''}${change.toFixed(2)}`
                : ''}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

