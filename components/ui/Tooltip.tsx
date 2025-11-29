'use client';

import { useState, useRef, useEffect } from 'react';
import { Info } from 'lucide-react';
import type { MetricDefinition } from '@/lib/data/metric-definitions';

interface TooltipProps {
  metricKey: string;
  definition?: MetricDefinition;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}

export default function Tooltip({
  metricKey,
  definition,
  children,
  position = 'top',
  className = '',
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isVisible && triggerRef.current && tooltipRef.current) {
      const triggerRect = triggerRef.current.getBoundingClientRect();
      const tooltipRect = tooltipRef.current.getBoundingClientRect();
      const scrollY = window.scrollY;
      const scrollX = window.scrollX;

      let top = 0;
      let left = 0;

      switch (position) {
        case 'top':
          top = triggerRect.top + scrollY - tooltipRect.height - 8;
          left = triggerRect.left + scrollX + (triggerRect.width - tooltipRect.width) / 2;
          break;
        case 'bottom':
          top = triggerRect.bottom + scrollY + 8;
          left = triggerRect.left + scrollX + (triggerRect.width - tooltipRect.width) / 2;
          break;
        case 'left':
          top = triggerRect.top + scrollY + (triggerRect.height - tooltipRect.height) / 2;
          left = triggerRect.left + scrollX - tooltipRect.width - 8;
          break;
        case 'right':
          top = triggerRect.top + scrollY + (triggerRect.height - tooltipRect.height) / 2;
          left = triggerRect.right + scrollX + 8;
          break;
      }

      // Keep tooltip within viewport
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      if (left < 8) left = 8;
      if (left + tooltipRect.width > viewportWidth - 8) {
        left = viewportWidth - tooltipRect.width - 8;
      }
      if (top < scrollY + 8) top = scrollY + 8;
      if (top + tooltipRect.height > scrollY + viewportHeight - 8) {
        top = scrollY + viewportHeight - tooltipRect.height - 8;
      }

      setTooltipPosition({ top, left });
    }
  }, [isVisible, position]);

  if (!definition) {
    return <>{children}</>;
  }

  return (
    <div
      ref={triggerRef}
      className={`relative inline-block ${className}`}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      
      {isVisible && (
        <div
          ref={tooltipRef}
          className="fixed z-50 w-80 bg-gray-900 text-white rounded-lg shadow-xl p-4 text-sm pointer-events-none"
          style={{
            top: `${tooltipPosition.top}px`,
            left: `${tooltipPosition.left}px`,
          }}
        >
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 mt-0.5 text-blue-400 flex-shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold text-white mb-2">{definition.term}</h4>
              
              <div className="space-y-2 text-gray-300">
                <div>
                  <p className="font-medium text-gray-200 mb-1">What it means:</p>
                  <p className="text-xs leading-relaxed">{definition.definition}</p>
                </div>
                
                <div>
                  <p className="font-medium text-gray-200 mb-1">Why it matters:</p>
                  <p className="text-xs leading-relaxed">{definition.purpose}</p>
                </div>
                
                {definition.interpretation.good && (
                  <div className="mt-2 pt-2 border-t border-gray-700">
                    <p className="text-xs text-green-400">
                      <span className="font-medium">✓ Good:</span> {definition.interpretation.good}
                    </p>
                  </div>
                )}
                
                {definition.interpretation.bad && (
                  <div className="mt-1">
                    <p className="text-xs text-red-400">
                      <span className="font-medium">⚠ Watch out:</span> {definition.interpretation.bad}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Arrow */}
          <div
            className={`absolute w-2 h-2 bg-gray-900 transform rotate-45 ${
              position === 'top' ? 'bottom-[-4px] left-1/2 -translate-x-1/2' :
              position === 'bottom' ? 'top-[-4px] left-1/2 -translate-x-1/2' :
              position === 'left' ? 'right-[-4px] top-1/2 -translate-y-1/2' :
              'left-[-4px] top-1/2 -translate-y-1/2'
            }`}
          />
        </div>
      )}
    </div>
  );
}



import { useState, useRef, useEffect } from 'react';
import { Info } from 'lucide-react';
import type { MetricDefinition } from '@/lib/data/metric-definitions';

interface TooltipProps {
  metricKey: string;
  definition?: MetricDefinition;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}

export default function Tooltip({
  metricKey,
  definition,
  children,
  position = 'top',
  className = '',
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isVisible && triggerRef.current && tooltipRef.current) {
      const triggerRect = triggerRef.current.getBoundingClientRect();
      const tooltipRect = tooltipRef.current.getBoundingClientRect();
      const scrollY = window.scrollY;
      const scrollX = window.scrollX;

      let top = 0;
      let left = 0;

      switch (position) {
        case 'top':
          top = triggerRect.top + scrollY - tooltipRect.height - 8;
          left = triggerRect.left + scrollX + (triggerRect.width - tooltipRect.width) / 2;
          break;
        case 'bottom':
          top = triggerRect.bottom + scrollY + 8;
          left = triggerRect.left + scrollX + (triggerRect.width - tooltipRect.width) / 2;
          break;
        case 'left':
          top = triggerRect.top + scrollY + (triggerRect.height - tooltipRect.height) / 2;
          left = triggerRect.left + scrollX - tooltipRect.width - 8;
          break;
        case 'right':
          top = triggerRect.top + scrollY + (triggerRect.height - tooltipRect.height) / 2;
          left = triggerRect.right + scrollX + 8;
          break;
      }

      // Keep tooltip within viewport
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      if (left < 8) left = 8;
      if (left + tooltipRect.width > viewportWidth - 8) {
        left = viewportWidth - tooltipRect.width - 8;
      }
      if (top < scrollY + 8) top = scrollY + 8;
      if (top + tooltipRect.height > scrollY + viewportHeight - 8) {
        top = scrollY + viewportHeight - tooltipRect.height - 8;
      }

      setTooltipPosition({ top, left });
    }
  }, [isVisible, position]);

  if (!definition) {
    return <>{children}</>;
  }

  return (
    <div
      ref={triggerRef}
      className={`relative inline-block ${className}`}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      
      {isVisible && (
        <div
          ref={tooltipRef}
          className="fixed z-50 w-80 bg-gray-900 text-white rounded-lg shadow-xl p-4 text-sm pointer-events-none"
          style={{
            top: `${tooltipPosition.top}px`,
            left: `${tooltipPosition.left}px`,
          }}
        >
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 mt-0.5 text-blue-400 flex-shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold text-white mb-2">{definition.term}</h4>
              
              <div className="space-y-2 text-gray-300">
                <div>
                  <p className="font-medium text-gray-200 mb-1">What it means:</p>
                  <p className="text-xs leading-relaxed">{definition.definition}</p>
                </div>
                
                <div>
                  <p className="font-medium text-gray-200 mb-1">Why it matters:</p>
                  <p className="text-xs leading-relaxed">{definition.purpose}</p>
                </div>
                
                {definition.interpretation.good && (
                  <div className="mt-2 pt-2 border-t border-gray-700">
                    <p className="text-xs text-green-400">
                      <span className="font-medium">✓ Good:</span> {definition.interpretation.good}
                    </p>
                  </div>
                )}
                
                {definition.interpretation.bad && (
                  <div className="mt-1">
                    <p className="text-xs text-red-400">
                      <span className="font-medium">⚠ Watch out:</span> {definition.interpretation.bad}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Arrow */}
          <div
            className={`absolute w-2 h-2 bg-gray-900 transform rotate-45 ${
              position === 'top' ? 'bottom-[-4px] left-1/2 -translate-x-1/2' :
              position === 'bottom' ? 'top-[-4px] left-1/2 -translate-x-1/2' :
              position === 'left' ? 'right-[-4px] top-1/2 -translate-y-1/2' :
              'left-[-4px] top-1/2 -translate-y-1/2'
            }`}
          />
        </div>
      )}
    </div>
  );
}

