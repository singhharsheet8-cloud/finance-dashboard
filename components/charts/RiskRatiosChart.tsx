'use client';

import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface RiskRatiosChartProps {
  data: Record<string, number | undefined>;
}

export default function RiskRatiosChart({ data }: RiskRatiosChartProps) {
  // Filter and format data
  const chartData = Object.entries(data)
    .filter(([_, value]) => value !== undefined && value !== null)
    .map(([name, value]) => ({
      metric: name.replace(/([A-Z])/g, ' $1').trim(),
      value: typeof value === 'number' ? parseFloat(value.toFixed(2)) : 0,
    }));

  if (chartData.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-text-secondary">
        No risk ratios data available
      </div>
    );
  }

  // Normalize values for radar chart (0-100 scale)
  const maxValue = Math.max(...chartData.map(d => Math.abs(d.value)));
  const normalizedData = chartData.map(d => ({
    ...d,
    normalized: maxValue > 0 ? (Math.abs(d.value) / maxValue) * 100 : 0,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <RadarChart data={normalizedData}>
        <PolarGrid stroke="#E2E8F0" />
        <PolarAngleAxis
          dataKey="metric"
          tick={{ fill: '#64748B', fontSize: 12 }}
        />
        <PolarRadiusAxis
          angle={90}
          domain={[0, 100]}
          tick={{ fill: '#64748B', fontSize: 10 }}
        />
        <Radar
          name="Risk Ratios"
          dataKey="normalized"
          stroke="#00D09C"
          fill="#00D09C"
          fillOpacity={0.6}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
          }}
          formatter={(value: number, name: string, props: any) => {
            const original = chartData.find(d => d.metric === props.payload.metric);
            return [original?.value.toFixed(2), 'Value'];
          }}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}

