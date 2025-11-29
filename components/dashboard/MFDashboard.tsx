'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, Info, Sparkles } from 'lucide-react';
import { getMetricDefinition } from '@/lib/utils/metric-definitions';

interface MutualFund {
  schemeCode: string;
  schemeName: string;
  category: string;
  nav: number;
  returns1M?: number;
  returns3M?: number;
  returns6M?: number;
  returns1Y?: number;
  returns3Y?: number;
  returns5Y?: number;
  returns10Y?: number;
  sharpeRatio?: number;
  sortinoRatio?: number;
  beta?: number;
  volatility?: number;
  [key: string]: any;
}

interface MFDashboardProps {
  schemeCode: string;
}

const COLORS = ['#00D09C', '#3B82F6', '#8B5CF6', '#F59E0B', '#EF4444'];

export default function MFDashboard({ schemeCode }: MFDashboardProps) {
  const [mfData, setMfData] = useState<MutualFund | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiInsight, setAiInsight] = useState<any>(null);
  const [hoveredMetric, setHoveredMetric] = useState<string | null>(null);

  useEffect(() => {
    fetchMFData();
  }, [schemeCode]);

  async function fetchMFData() {
    try {
      const response = await fetch(`/api/mf/detailed?schemeCode=${schemeCode}`);
      const data = await response.json();
      setMfData(data);
      
      // Fetch AI insight
      const insightResponse = await fetch('/api/insights/mf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mf: data }),
      });
      const insight = await insightResponse.json();
      setAiInsight(insight);
    } catch (error) {
      console.error('Error fetching MF data:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div className="animate-pulse">Loading...</div>;
  }

  if (!mfData) {
    return <div>Fund not found</div>;
  }

  // Prepare chart data
  const returnsData = [
    { period: '1M', return: mfData.returns1M || 0 },
    { period: '3M', return: mfData.returns3M || 0 },
    { period: '6M', return: mfData.returns6M || 0 },
    { period: '1Y', return: mfData.returns1Y || 0 },
    { period: '3Y', return: mfData.returns3Y || 0 },
    { period: '5Y', return: mfData.returns5Y || 0 },
    { period: '10Y', return: mfData.returns10Y || 0 },
  ].filter(d => d.return !== 0);

  const riskRatiosData = [
    { name: 'Sharpe', value: mfData.sharpeRatio || 0 },
    { name: 'Sortino', value: mfData.sortinoRatio || 0 },
    { name: 'Beta', value: mfData.beta || 0 },
    { name: 'Alpha', value: mfData.jensensAlpha || 0 },
  ].filter(d => d.value !== 0);

  const allocationData = [
    { name: 'Large Cap', value: mfData.largeCapAllocation || 0 },
    { name: 'Mid Cap', value: mfData.midCapAllocation || 0 },
    { name: 'Small Cap', value: mfData.smallCapAllocation || 0 },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{mfData.schemeName}</h1>
          <p className="text-gray-600">{mfData.category}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold">₹{mfData.nav?.toFixed(4)}</div>
          <div className="text-sm text-gray-600">NAV</div>
        </div>
      </div>

      {/* AI Insight Card */}
      {aiInsight && (
        <Card className="border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-purple-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-600" />
              AI Analysis & Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Summary</h3>
                <p className="text-sm">{aiInsight.summary}</p>
              </div>
              {aiInsight.recommendation && (
                <div className="flex items-center gap-2">
                  <span className="font-semibold">Recommendation:</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    aiInsight.recommendation === 'Buy' ? 'bg-green-100 text-green-800' :
                    aiInsight.recommendation === 'Hold' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {aiInsight.recommendation}
                  </span>
                </div>
              )}
              {aiInsight.actionItems && aiInsight.actionItems.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-2">Action Items</h3>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    {aiInsight.actionItems.map((item: string, i: number) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Returns Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Returns Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={returnsData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="period" />
              <YAxis />
              <Tooltip formatter={(value: number) => `${value.toFixed(2)}%`} />
              <Bar dataKey="return" fill="#00D09C" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: '3Y Return', value: mfData.returns3Y, suffix: '%', color: 'text-green-600' },
          { label: '5Y Return', value: mfData.returns5Y, suffix: '%', color: 'text-green-600' },
          { label: 'Sharpe Ratio', value: mfData.sharpeRatio, color: 'text-blue-600' },
          { label: 'Beta', value: mfData.beta, color: 'text-purple-600' },
          { label: 'Volatility', value: mfData.volatility, suffix: '%', color: 'text-orange-600' },
          { label: 'Sortino Ratio', value: mfData.sortinoRatio, color: 'text-blue-600' },
          { label: 'Alpha', value: mfData.jensensAlpha, color: 'text-purple-600' },
          { label: 'AUM', value: mfData.aum, prefix: '₹', suffix: ' Cr', color: 'text-gray-600' },
        ].map((metric, i) => {
          const definition = getMetricDefinition(metric.label);
          return (
            <Card 
              key={i} 
              className="relative cursor-help"
              onMouseEnter={() => setHoveredMetric(metric.label)}
              onMouseLeave={() => setHoveredMetric(null)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">{metric.label}</span>
                  {definition && <Info className="w-4 h-4 text-gray-400" />}
                </div>
                <div className={`text-2xl font-bold ${metric.color}`}>
                  {metric.value !== null && metric.value !== undefined 
                    ? `${metric.prefix || ''}${metric.value.toFixed(2)}${metric.suffix || ''}`
                    : 'N/A'}
                </div>
                {hoveredMetric === metric.label && definition && (
                  <div className="absolute z-10 p-3 bg-white border rounded-lg shadow-lg top-full left-0 right-0 mt-2">
                    <p className="text-xs font-semibold mb-1">{definition.name}</p>
                    <p className="text-xs text-gray-600">{definition.definition}</p>
                    <p className="text-xs text-gray-500 mt-1">{definition.purpose}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Risk Ratios Chart */}
      {riskRatiosData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Risk Ratios</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={riskRatiosData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Allocation Chart */}
      {allocationData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Market Cap Allocation</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={allocationData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {allocationData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}



import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, Info, Sparkles } from 'lucide-react';
import { getMetricDefinition } from '@/lib/utils/metric-definitions';

interface MutualFund {
  schemeCode: string;
  schemeName: string;
  category: string;
  nav: number;
  returns1M?: number;
  returns3M?: number;
  returns6M?: number;
  returns1Y?: number;
  returns3Y?: number;
  returns5Y?: number;
  returns10Y?: number;
  sharpeRatio?: number;
  sortinoRatio?: number;
  beta?: number;
  volatility?: number;
  [key: string]: any;
}

interface MFDashboardProps {
  schemeCode: string;
}

const COLORS = ['#00D09C', '#3B82F6', '#8B5CF6', '#F59E0B', '#EF4444'];

export default function MFDashboard({ schemeCode }: MFDashboardProps) {
  const [mfData, setMfData] = useState<MutualFund | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiInsight, setAiInsight] = useState<any>(null);
  const [hoveredMetric, setHoveredMetric] = useState<string | null>(null);

  useEffect(() => {
    fetchMFData();
  }, [schemeCode]);

  async function fetchMFData() {
    try {
      const response = await fetch(`/api/mf/detailed?schemeCode=${schemeCode}`);
      const data = await response.json();
      setMfData(data);
      
      // Fetch AI insight
      const insightResponse = await fetch('/api/insights/mf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mf: data }),
      });
      const insight = await insightResponse.json();
      setAiInsight(insight);
    } catch (error) {
      console.error('Error fetching MF data:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div className="animate-pulse">Loading...</div>;
  }

  if (!mfData) {
    return <div>Fund not found</div>;
  }

  // Prepare chart data
  const returnsData = [
    { period: '1M', return: mfData.returns1M || 0 },
    { period: '3M', return: mfData.returns3M || 0 },
    { period: '6M', return: mfData.returns6M || 0 },
    { period: '1Y', return: mfData.returns1Y || 0 },
    { period: '3Y', return: mfData.returns3Y || 0 },
    { period: '5Y', return: mfData.returns5Y || 0 },
    { period: '10Y', return: mfData.returns10Y || 0 },
  ].filter(d => d.return !== 0);

  const riskRatiosData = [
    { name: 'Sharpe', value: mfData.sharpeRatio || 0 },
    { name: 'Sortino', value: mfData.sortinoRatio || 0 },
    { name: 'Beta', value: mfData.beta || 0 },
    { name: 'Alpha', value: mfData.jensensAlpha || 0 },
  ].filter(d => d.value !== 0);

  const allocationData = [
    { name: 'Large Cap', value: mfData.largeCapAllocation || 0 },
    { name: 'Mid Cap', value: mfData.midCapAllocation || 0 },
    { name: 'Small Cap', value: mfData.smallCapAllocation || 0 },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{mfData.schemeName}</h1>
          <p className="text-gray-600">{mfData.category}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold">₹{mfData.nav?.toFixed(4)}</div>
          <div className="text-sm text-gray-600">NAV</div>
        </div>
      </div>

      {/* AI Insight Card */}
      {aiInsight && (
        <Card className="border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-purple-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-600" />
              AI Analysis & Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Summary</h3>
                <p className="text-sm">{aiInsight.summary}</p>
              </div>
              {aiInsight.recommendation && (
                <div className="flex items-center gap-2">
                  <span className="font-semibold">Recommendation:</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    aiInsight.recommendation === 'Buy' ? 'bg-green-100 text-green-800' :
                    aiInsight.recommendation === 'Hold' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {aiInsight.recommendation}
                  </span>
                </div>
              )}
              {aiInsight.actionItems && aiInsight.actionItems.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-2">Action Items</h3>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    {aiInsight.actionItems.map((item: string, i: number) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Returns Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Returns Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={returnsData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="period" />
              <YAxis />
              <Tooltip formatter={(value: number) => `${value.toFixed(2)}%`} />
              <Bar dataKey="return" fill="#00D09C" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: '3Y Return', value: mfData.returns3Y, suffix: '%', color: 'text-green-600' },
          { label: '5Y Return', value: mfData.returns5Y, suffix: '%', color: 'text-green-600' },
          { label: 'Sharpe Ratio', value: mfData.sharpeRatio, color: 'text-blue-600' },
          { label: 'Beta', value: mfData.beta, color: 'text-purple-600' },
          { label: 'Volatility', value: mfData.volatility, suffix: '%', color: 'text-orange-600' },
          { label: 'Sortino Ratio', value: mfData.sortinoRatio, color: 'text-blue-600' },
          { label: 'Alpha', value: mfData.jensensAlpha, color: 'text-purple-600' },
          { label: 'AUM', value: mfData.aum, prefix: '₹', suffix: ' Cr', color: 'text-gray-600' },
        ].map((metric, i) => {
          const definition = getMetricDefinition(metric.label);
          return (
            <Card 
              key={i} 
              className="relative cursor-help"
              onMouseEnter={() => setHoveredMetric(metric.label)}
              onMouseLeave={() => setHoveredMetric(null)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">{metric.label}</span>
                  {definition && <Info className="w-4 h-4 text-gray-400" />}
                </div>
                <div className={`text-2xl font-bold ${metric.color}`}>
                  {metric.value !== null && metric.value !== undefined 
                    ? `${metric.prefix || ''}${metric.value.toFixed(2)}${metric.suffix || ''}`
                    : 'N/A'}
                </div>
                {hoveredMetric === metric.label && definition && (
                  <div className="absolute z-10 p-3 bg-white border rounded-lg shadow-lg top-full left-0 right-0 mt-2">
                    <p className="text-xs font-semibold mb-1">{definition.name}</p>
                    <p className="text-xs text-gray-600">{definition.definition}</p>
                    <p className="text-xs text-gray-500 mt-1">{definition.purpose}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Risk Ratios Chart */}
      {riskRatiosData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Risk Ratios</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={riskRatiosData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Allocation Chart */}
      {allocationData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Market Cap Allocation</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={allocationData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {allocationData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

