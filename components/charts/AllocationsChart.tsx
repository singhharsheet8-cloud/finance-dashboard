'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface AllocationsChartProps {
  data: {
    largeCap?: number;
    midCap?: number;
    smallCap?: number;
  };
}

const COLORS = ['#00D09C', '#3B82F6', '#FF3A5C'];

export default function AllocationsChart({ data }: AllocationsChartProps) {
  const chartData = [
    { name: 'Large Cap', value: data.largeCap || 0 },
    { name: 'Mid Cap', value: data.midCap || 0 },
    { name: 'Small Cap', value: data.smallCap || 0 },
  ].filter(item => item.value > 0);

  if (chartData.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-text-secondary">
        No allocation data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={(props: any) => {
            const name = props.name || '';
            const percent = props.percent || 0;
            return `${name}: ${(percent * 100).toFixed(0)}%`;
          }}
          outerRadius={100}
          fill="#8884d8"
          dataKey="value"
        >
          {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
          }}
          formatter={(value: number) => [`${value.toFixed(2)}%`, 'Allocation']}
        />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}

