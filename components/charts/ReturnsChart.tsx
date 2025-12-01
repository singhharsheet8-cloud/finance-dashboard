'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface ReturnsChartProps {
  data: Record<string, number | undefined>;
  type: 'mutual-fund' | 'stock' | 'ipo';
}

export default function ReturnsChart({ data, type }: ReturnsChartProps) {
  // Filter out undefined values and format for chart
  const chartData = Object.entries(data)
    .filter(([_, value]) => value !== undefined && value !== null)
    .map(([period, value]) => ({
      period,
      return: typeof value === 'number' ? parseFloat(value.toFixed(2)) : 0,
    }))
    .sort((a, b) => {
      // Sort by period order
      const order: Record<string, number> = {
        '1D': 1, '1W': 2, '1M': 3, '3M': 4, '6M': 5,
        '1Y': 6, '2Y': 7, '3Y': 8, '5Y': 9, '10Y': 10,
      };
      return (order[a.period] || 99) - (order[b.period] || 99);
    });

  if (chartData.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-text-secondary">
        No returns data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
        <XAxis
          dataKey="period"
          stroke="#64748B"
          style={{ fontSize: '12px' }}
        />
        <YAxis
          stroke="#64748B"
          style={{ fontSize: '12px' }}
          label={{ value: 'Returns (%)', angle: -90, position: 'insideLeft' }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
          }}
          formatter={(value: number) => [`${value >= 0 ? '+' : ''}${value}%`, 'Return']}
        />
        <Bar
          dataKey="return"
          fill="#00D09C"
          radius={[8, 8, 0, 0]}
        >
          {chartData.map((entry, index) => (
            <Bar
              key={`cell-${index}`}
              fill={entry.return >= 0 ? '#00D09C' : '#FF3A5C'}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}


