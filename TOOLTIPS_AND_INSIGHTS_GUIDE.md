# Tooltips & AI Insights Guide

## Overview
The application now includes intelligent tooltips for all metrics and enhanced AI-powered insights to make financial data more accessible and actionable.

## Features

### 1. Smart Tooltips
- **Hover over any metric** to see:
  - Simple definition
  - Purpose in analysis
  - What good/bad values mean
  - Interpretation guidelines

### 2. Enhanced AI Insights
- **Structured analysis** with:
  - Summary
  - Strengths & Risks
  - Clear recommendation (Buy/Hold/Sell/Avoid/Consider)
  - Actionable items
  - Target investor profile
  - Confidence score

## Usage

### Adding Tooltips to Metrics

```tsx
import Tooltip from '@/components/ui/Tooltip';
import { getMetricDefinition } from '@/lib/data/metric-definitions';

// Simple usage
<Tooltip metricKey="sharpeRatio" position="top">
  <div className="metric-value">1.2</div>
</Tooltip>

// With custom definition
const definition = getMetricDefinition('sharpeRatio');
<Tooltip metricKey="sharpeRatio" definition={definition}>
  <MetricCard title="Sharpe Ratio" value={1.2} />
</Tooltip>
```

### Using Metric Card with Tooltip

```tsx
import MetricCardWithTooltip from '@/components/metrics/MetricCardWithTooltip';

<MetricCardWithTooltip
  title="Sharpe Ratio"
  value={1.2}
  metricKey="sharpeRatio"
  changePercent={5.2}
/>
```

### Displaying AI Insights

```tsx
'use client';

import { useState, useEffect } from 'react';
import AIInsightCard from '@/components/insights/AIInsightCard';
import type { Insight } from '@/lib/api/openai';

export default function StockDetailPage({ stock }) {
  const [insight, setInsight] = useState<Insight | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchInsight = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'stock',
          data: stock,
        }),
      });
      
      if (response.ok) {
        const data = await response.json();
        setInsight(data);
      }
    } catch (error) {
      console.error('Failed to fetch insight:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (stock) {
      fetchInsight();
    }
  }, [stock]);

  return (
    <div>
      {/* Stock details */}
      <AIInsightCard
        insight={insight}
        loading={loading}
        title="Stock Analysis"
        onRefresh={fetchInsight}
      />
    </div>
  );
}
```

## Available Metric Keys

### Returns
- `returns3Y`, `returns5Y`, `returns10Y`
- `sipReturns3Y`, `sipReturns5Y`, `sipReturns10Y`

### Risk Ratios
- `beta`, `sharpeRatio`, `sortinoRatio`
- `jensensAlpha`, `treynorRatio`, `informationRatio`
- `volatility`, `maximumDrawdown`

### Capture Ratios
- `upsideCaptureRatio`, `downsideCaptureRatio`

### Allocations
- `largeCapAllocation`, `midCapAllocation`, `smallCapAllocation`
- `top10HoldingsConcentration`

### Financial Metrics
- `aum`, `expenseRatio`, `turnoverRatio`
- `shareOfCategoryAUM`

### Stock Ratios
- `peRatio`, `pbRatio`, `roe`, `roce`, `debtToEquity`

## AI Insights API

### Endpoint
`POST /api/insights`

### Request Body
```json
{
  "type": "stock" | "mutual-fund" | "ipo",
  "data": {
    // Stock/MF/IPO data object
  }
}
```

### Response
```json
{
  "summary": "Brief overview...",
  "strengths": ["strength1", "strength2"],
  "risks": ["risk1", "risk2"],
  "recommendation": "Buy" | "Hold" | "Sell" | "Avoid" | "Consider",
  "reasoning": "Detailed explanation...",
  "actionItems": ["action1", "action2"],
  "targetInvestor": "Long-term investors",
  "confidence": 0.85
}
```

## Examples

### Example 1: MF Detail Page with Tooltips

```tsx
import MetricCardWithTooltip from '@/components/metrics/MetricCardWithTooltip';

<div className="grid grid-cols-3 gap-4">
  <MetricCardWithTooltip
    title="3Y Return"
    value={`${mf.returns3Y}%`}
    metricKey="returns3Y"
  />
  
  <MetricCardWithTooltip
    title="Sharpe Ratio"
    value={mf.sharpeRatio}
    metricKey="sharpeRatio"
  />
  
  <MetricCardWithTooltip
    title="AUM"
    value={`₹${mf.aum}Cr`}
    metricKey="aum"
  />
</div>
```

### Example 2: Stock Analysis with AI Insights

```tsx
import AIInsightCard from '@/components/insights/AIInsightCard';

<AIInsightCard
  insight={stockInsight}
  loading={loadingInsight}
  title="AI Stock Analysis"
  onRefresh={fetchInsight}
/>
```

## Best Practices

1. **Always provide metricKey** when using tooltips
2. **Use MetricCardWithTooltip** for consistent UX
3. **Show AI insights** for key investment decisions
4. **Cache insights** to reduce API calls
5. **Handle loading states** gracefully
6. **Provide refresh option** for insights

## Customization

### Adding New Metric Definitions

Edit `lib/data/metric-definitions.ts`:

```typescript
export const METRIC_DEFINITIONS: Record<string, MetricDefinition> = {
  'yourMetric': {
    term: 'Your Metric Name',
    definition: 'What it means...',
    purpose: 'Why it matters...',
    interpretation: {
      good: 'What good values mean',
      bad: 'What bad values mean',
    },
    category: 'returns' | 'risk' | 'allocation' | 'financial' | 'ratio',
  },
};
```

### Customizing AI Prompts

Edit `lib/api/openai.ts` to modify prompts for different analysis types.

## Benefits

1. **Beginner-Friendly**: Tooltips explain complex metrics simply
2. **Actionable**: AI insights provide clear recommendations
3. **Educational**: Users learn while using the app
4. **Confidence**: Structured insights build trust
5. **Efficiency**: Quick understanding without research

## Future Enhancements

- [ ] Contextual tooltips based on user's investment profile
- [ ] Comparison insights (fund A vs fund B)
- [ ] Historical trend analysis with AI
- [ ] Personalized recommendations based on watchlist
- [ ] Interactive metric explanations with examples



## Overview
The application now includes intelligent tooltips for all metrics and enhanced AI-powered insights to make financial data more accessible and actionable.

## Features

### 1. Smart Tooltips
- **Hover over any metric** to see:
  - Simple definition
  - Purpose in analysis
  - What good/bad values mean
  - Interpretation guidelines

### 2. Enhanced AI Insights
- **Structured analysis** with:
  - Summary
  - Strengths & Risks
  - Clear recommendation (Buy/Hold/Sell/Avoid/Consider)
  - Actionable items
  - Target investor profile
  - Confidence score

## Usage

### Adding Tooltips to Metrics

```tsx
import Tooltip from '@/components/ui/Tooltip';
import { getMetricDefinition } from '@/lib/data/metric-definitions';

// Simple usage
<Tooltip metricKey="sharpeRatio" position="top">
  <div className="metric-value">1.2</div>
</Tooltip>

// With custom definition
const definition = getMetricDefinition('sharpeRatio');
<Tooltip metricKey="sharpeRatio" definition={definition}>
  <MetricCard title="Sharpe Ratio" value={1.2} />
</Tooltip>
```

### Using Metric Card with Tooltip

```tsx
import MetricCardWithTooltip from '@/components/metrics/MetricCardWithTooltip';

<MetricCardWithTooltip
  title="Sharpe Ratio"
  value={1.2}
  metricKey="sharpeRatio"
  changePercent={5.2}
/>
```

### Displaying AI Insights

```tsx
'use client';

import { useState, useEffect } from 'react';
import AIInsightCard from '@/components/insights/AIInsightCard';
import type { Insight } from '@/lib/api/openai';

export default function StockDetailPage({ stock }) {
  const [insight, setInsight] = useState<Insight | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchInsight = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'stock',
          data: stock,
        }),
      });
      
      if (response.ok) {
        const data = await response.json();
        setInsight(data);
      }
    } catch (error) {
      console.error('Failed to fetch insight:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (stock) {
      fetchInsight();
    }
  }, [stock]);

  return (
    <div>
      {/* Stock details */}
      <AIInsightCard
        insight={insight}
        loading={loading}
        title="Stock Analysis"
        onRefresh={fetchInsight}
      />
    </div>
  );
}
```

## Available Metric Keys

### Returns
- `returns3Y`, `returns5Y`, `returns10Y`
- `sipReturns3Y`, `sipReturns5Y`, `sipReturns10Y`

### Risk Ratios
- `beta`, `sharpeRatio`, `sortinoRatio`
- `jensensAlpha`, `treynorRatio`, `informationRatio`
- `volatility`, `maximumDrawdown`

### Capture Ratios
- `upsideCaptureRatio`, `downsideCaptureRatio`

### Allocations
- `largeCapAllocation`, `midCapAllocation`, `smallCapAllocation`
- `top10HoldingsConcentration`

### Financial Metrics
- `aum`, `expenseRatio`, `turnoverRatio`
- `shareOfCategoryAUM`

### Stock Ratios
- `peRatio`, `pbRatio`, `roe`, `roce`, `debtToEquity`

## AI Insights API

### Endpoint
`POST /api/insights`

### Request Body
```json
{
  "type": "stock" | "mutual-fund" | "ipo",
  "data": {
    // Stock/MF/IPO data object
  }
}
```

### Response
```json
{
  "summary": "Brief overview...",
  "strengths": ["strength1", "strength2"],
  "risks": ["risk1", "risk2"],
  "recommendation": "Buy" | "Hold" | "Sell" | "Avoid" | "Consider",
  "reasoning": "Detailed explanation...",
  "actionItems": ["action1", "action2"],
  "targetInvestor": "Long-term investors",
  "confidence": 0.85
}
```

## Examples

### Example 1: MF Detail Page with Tooltips

```tsx
import MetricCardWithTooltip from '@/components/metrics/MetricCardWithTooltip';

<div className="grid grid-cols-3 gap-4">
  <MetricCardWithTooltip
    title="3Y Return"
    value={`${mf.returns3Y}%`}
    metricKey="returns3Y"
  />
  
  <MetricCardWithTooltip
    title="Sharpe Ratio"
    value={mf.sharpeRatio}
    metricKey="sharpeRatio"
  />
  
  <MetricCardWithTooltip
    title="AUM"
    value={`₹${mf.aum}Cr`}
    metricKey="aum"
  />
</div>
```

### Example 2: Stock Analysis with AI Insights

```tsx
import AIInsightCard from '@/components/insights/AIInsightCard';

<AIInsightCard
  insight={stockInsight}
  loading={loadingInsight}
  title="AI Stock Analysis"
  onRefresh={fetchInsight}
/>
```

## Best Practices

1. **Always provide metricKey** when using tooltips
2. **Use MetricCardWithTooltip** for consistent UX
3. **Show AI insights** for key investment decisions
4. **Cache insights** to reduce API calls
5. **Handle loading states** gracefully
6. **Provide refresh option** for insights

## Customization

### Adding New Metric Definitions

Edit `lib/data/metric-definitions.ts`:

```typescript
export const METRIC_DEFINITIONS: Record<string, MetricDefinition> = {
  'yourMetric': {
    term: 'Your Metric Name',
    definition: 'What it means...',
    purpose: 'Why it matters...',
    interpretation: {
      good: 'What good values mean',
      bad: 'What bad values mean',
    },
    category: 'returns' | 'risk' | 'allocation' | 'financial' | 'ratio',
  },
};
```

### Customizing AI Prompts

Edit `lib/api/openai.ts` to modify prompts for different analysis types.

## Benefits

1. **Beginner-Friendly**: Tooltips explain complex metrics simply
2. **Actionable**: AI insights provide clear recommendations
3. **Educational**: Users learn while using the app
4. **Confidence**: Structured insights build trust
5. **Efficiency**: Quick understanding without research

## Future Enhancements

- [ ] Contextual tooltips based on user's investment profile
- [ ] Comparison insights (fund A vs fund B)
- [ ] Historical trend analysis with AI
- [ ] Personalized recommendations based on watchlist
- [ ] Interactive metric explanations with examples


