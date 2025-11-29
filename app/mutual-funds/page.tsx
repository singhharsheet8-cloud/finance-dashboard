'use client';

import { useState, useEffect } from 'react';
import { Search, Filter } from 'lucide-react';
import Link from 'next/link';
import { getMFList, type MFData } from '@/lib/api/indian-mf-api';
import MetricCard from '@/components/metrics/MetricCard';
import AddToWatchlistButton from '@/components/dashboard/AddToWatchlistButton';

export default function MutualFundsPage() {
  const [mfs, setMfs] = useState<MFData[]>([]);
  const [filteredMfs, setFilteredMfs] = useState<MFData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  const categories = [
    'all',
    'Equity - Large Cap',
    'Equity - Mid Cap',
    'Equity - Small Cap',
    'Debt',
    'Hybrid',
  ];

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const data = await getMFList();
      setMfs(data);
      setFilteredMfs(data);
      setLoading(false);
    }
    fetchData();
  }, []);

  useEffect(() => {
    let filtered = mfs;

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(mf => mf.category.includes(selectedCategory));
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(mf =>
        mf.schemeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        mf.schemeCode.includes(searchQuery)
      );
    }

    setFilteredMfs(filtered);
  }, [searchQuery, selectedCategory, mfs]);

  const formatCurrency = (amount: number) => {
    if (amount >= 10000) {
      return `₹${(amount / 1000).toFixed(0)} Cr`;
    }
    return `₹${amount.toLocaleString('en-IN')} Cr`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark">
        <div className="container mx-auto px-4 py-8">
          <div className="skeleton h-64 rounded-card"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 text-text-primary-light dark:text-text-primary-dark">
          Mutual Funds
        </h1>

        {/* Search and Filters */}
        <div className="mb-6 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary" size={20} />
            <input
              type="text"
              placeholder="Search mutual funds..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-input border border-border bg-white dark:bg-surface-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary-green"
            />
          </div>

          {/* Category Filters */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-2">
            <Filter size={20} className="text-text-secondary flex-shrink-0" />
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-smooth ${
                  selectedCategory === category
                    ? 'bg-primary-green text-white'
                    : 'bg-surface-light dark:bg-surface-dark text-text-secondary hover:bg-surface-dark dark:hover:bg-surface-light'
                }`}
              >
                {category === 'all' ? 'All' : category.replace('Equity - ', '').replace(' - ', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Mutual Fund Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMfs.map((mf) => (
            <div
              key={mf.schemeCode}
              className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card card-hover"
            >
              <div className="mb-4">
                <h3 className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark mb-1">
                  {mf.schemeName}
                </h3>
                <p className="text-sm text-text-secondary">{mf.category}</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-text-secondary">NAV</span>
                  <span className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
                    ₹{mf.nav.toFixed(2)}
                  </span>
                </div>

                {mf.returns && (
                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-border">
                    {mf.returns['1Y'] !== undefined && (
                      <div>
                        <p className="text-xs text-text-secondary mb-1">1Y Return</p>
                        <p className={`text-sm font-semibold ${
                          mf.returns['1Y'] >= 0 ? 'text-primary-green' : 'text-primary-red'
                        }`}>
                          {mf.returns['1Y'] >= 0 ? '+' : ''}{mf.returns['1Y'].toFixed(1)}%
                        </p>
                      </div>
                    )}
                    {mf.returns['3Y'] !== undefined && (
                      <div>
                        <p className="text-xs text-text-secondary mb-1">3Y Return</p>
                        <p className={`text-sm font-semibold ${
                          mf.returns['3Y'] >= 0 ? 'text-primary-green' : 'text-primary-red'
                        }`}>
                          {mf.returns['3Y'] >= 0 ? '+' : ''}{mf.returns['3Y'].toFixed(1)}%
                        </p>
                      </div>
                    )}
                    {mf.returns['5Y'] !== undefined && (
                      <div>
                        <p className="text-xs text-text-secondary mb-1">5Y Return</p>
                        <p className={`text-sm font-semibold ${
                          mf.returns['5Y'] >= 0 ? 'text-primary-green' : 'text-primary-red'
                        }`}>
                          {mf.returns['5Y'] >= 0 ? '+' : ''}{mf.returns['5Y'].toFixed(1)}%
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between text-sm pt-3 border-t border-border">
                  {mf.expenseRatio !== undefined && (
                    <div>
                      <p className="text-text-secondary">Expense Ratio</p>
                      <p className="font-semibold">{mf.expenseRatio}%</p>
                    </div>
                  )}
                  {mf.aum !== undefined && (
                    <div className="text-right">
                      <p className="text-text-secondary">AUM</p>
                      <p className="font-semibold">{formatCurrency(mf.aum)}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredMfs.length === 0 && (
          <div className="text-center py-12">
            <p className="text-text-secondary">No mutual funds found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}



import { useState, useEffect } from 'react';
import { Search, Filter } from 'lucide-react';
import { getMFList, type MFData } from '@/lib/api/indian-mf-api';
import MetricCard from '@/components/metrics/MetricCard';

export default function MutualFundsPage() {
  const [mfs, setMfs] = useState<MFData[]>([]);
  const [filteredMfs, setFilteredMfs] = useState<MFData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  const categories = [
    'all',
    'Equity - Large Cap',
    'Equity - Mid Cap',
    'Equity - Small Cap',
    'Debt',
    'Hybrid',
  ];

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const data = await getMFList();
      setMfs(data);
      setFilteredMfs(data);
      setLoading(false);
    }
    fetchData();
  }, []);

  useEffect(() => {
    let filtered = mfs;

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(mf => mf.category.includes(selectedCategory));
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(mf =>
        mf.schemeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        mf.schemeCode.includes(searchQuery)
      );
    }

    setFilteredMfs(filtered);
  }, [searchQuery, selectedCategory, mfs]);

  const formatCurrency = (amount: number) => {
    if (amount >= 10000) {
      return `₹${(amount / 1000).toFixed(0)} Cr`;
    }
    return `₹${amount.toLocaleString('en-IN')} Cr`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark">
        <div className="container mx-auto px-4 py-8">
          <div className="skeleton h-64 rounded-card"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 text-text-primary-light dark:text-text-primary-dark">
          Mutual Funds
        </h1>

        {/* Search and Filters */}
        <div className="mb-6 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary" size={20} />
            <input
              type="text"
              placeholder="Search mutual funds..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-input border border-border bg-white dark:bg-surface-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary-green"
            />
          </div>

          {/* Category Filters */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-2">
            <Filter size={20} className="text-text-secondary flex-shrink-0" />
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-smooth ${
                  selectedCategory === category
                    ? 'bg-primary-green text-white'
                    : 'bg-surface-light dark:bg-surface-dark text-text-secondary hover:bg-surface-dark dark:hover:bg-surface-light'
                }`}
              >
                {category === 'all' ? 'All' : category.replace('Equity - ', '').replace(' - ', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Mutual Fund Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMfs.map((mf) => (
            <div
              key={mf.schemeCode}
              className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card card-hover"
            >
              <div className="mb-4">
                <h3 className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark mb-1">
                  {mf.schemeName}
                </h3>
                <p className="text-sm text-text-secondary">{mf.category}</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-text-secondary">NAV</span>
                  <span className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
                    ₹{mf.nav.toFixed(2)}
                  </span>
                </div>

                {mf.returns && (
                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-border">
                    {mf.returns['1Y'] !== undefined && (
                      <div>
                        <p className="text-xs text-text-secondary mb-1">1Y Return</p>
                        <p className={`text-sm font-semibold ${
                          mf.returns['1Y'] >= 0 ? 'text-primary-green' : 'text-primary-red'
                        }`}>
                          {mf.returns['1Y'] >= 0 ? '+' : ''}{mf.returns['1Y'].toFixed(1)}%
                        </p>
                      </div>
                    )}
                    {mf.returns['3Y'] !== undefined && (
                      <div>
                        <p className="text-xs text-text-secondary mb-1">3Y Return</p>
                        <p className={`text-sm font-semibold ${
                          mf.returns['3Y'] >= 0 ? 'text-primary-green' : 'text-primary-red'
                        }`}>
                          {mf.returns['3Y'] >= 0 ? '+' : ''}{mf.returns['3Y'].toFixed(1)}%
                        </p>
                      </div>
                    )}
                    {mf.returns['5Y'] !== undefined && (
                      <div>
                        <p className="text-xs text-text-secondary mb-1">5Y Return</p>
                        <p className={`text-sm font-semibold ${
                          mf.returns['5Y'] >= 0 ? 'text-primary-green' : 'text-primary-red'
                        }`}>
                          {mf.returns['5Y'] >= 0 ? '+' : ''}{mf.returns['5Y'].toFixed(1)}%
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between text-sm pt-3 border-t border-border">
                  {mf.expenseRatio !== undefined && (
                    <div>
                      <p className="text-text-secondary">Expense Ratio</p>
                      <p className="font-semibold">{mf.expenseRatio}%</p>
                    </div>
                  )}
                  {mf.aum !== undefined && (
                    <div className="text-right">
                      <p className="text-text-secondary">AUM</p>
                      <p className="font-semibold">{formatCurrency(mf.aum)}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredMfs.length === 0 && (
          <div className="text-center py-12">
            <p className="text-text-secondary">No mutual funds found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}

