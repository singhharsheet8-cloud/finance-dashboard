'use client';

import { useState, useEffect } from 'react';
import { Search, TrendingUp, TrendingDown } from 'lucide-react';
import { searchStocks, getStockQuote, type StockQuote } from '@/lib/api/indian-stock-api';
import MetricCard from '@/components/metrics/MetricCard';
import AddToWatchlistButton from '@/components/dashboard/AddToWatchlistButton';

export default function StocksPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<StockQuote[]>([]);
  const [selectedStock, setSelectedStock] = useState<StockQuote | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (searchQuery.length > 2) {
      handleSearch();
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  async function handleSearch() {
    setLoading(true);
    const results = await searchStocks(searchQuery);
    setSearchResults(results);
    setLoading(false);
  }

  const formatCurrency = (value: number) => {
    if (value >= 10000000) {
      return `₹${(value / 10000000).toFixed(2)} Cr`;
    } else if (value >= 100000) {
      return `₹${(value / 100000).toFixed(2)} L`;
    }
    return `₹${value.toLocaleString('en-IN')}`;
  };

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 text-text-primary-light dark:text-text-primary-dark">
          Stocks
        </h1>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary" size={20} />
            <input
              type="text"
              placeholder="Search stocks by symbol or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-input border border-border bg-white dark:bg-surface-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary-green"
            />
          </div>
        </div>

        {/* Search Results */}
        {searchQuery.length > 2 && (
          <div className="mb-6">
            {loading ? (
              <div className="skeleton h-32 rounded-card"></div>
            ) : searchResults.length > 0 ? (
              <div className="bg-white dark:bg-surface-dark rounded-card shadow-card p-4">
                <h3 className="text-sm font-semibold text-text-secondary mb-3">Search Results</h3>
                <div className="space-y-2">
                  {searchResults.map((stock) => (
                    <button
                      key={stock.symbol}
                      onClick={() => {
                        setSelectedStock(stock);
                        setSearchQuery('');
                        setSearchResults([]);
                      }}
                      className="w-full text-left p-3 rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-smooth"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-text-primary-light dark:text-text-primary-dark">
                            {stock.name}
                          </p>
                          <p className="text-sm text-text-secondary">{stock.symbol}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-text-primary-light dark:text-text-primary-dark">
                            ₹{stock.price.toFixed(2)}
                          </p>
                          <p className={`text-sm font-semibold ${
                            stock.changePercent >= 0 ? 'text-primary-green' : 'text-primary-red'
                          }`}>
                            {stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-text-secondary">
                No stocks found matching "{searchQuery}"
              </div>
            )}
          </div>
        )}

        {/* Selected Stock Details */}
        {selectedStock && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark mb-2">
                    {selectedStock.name}
                  </h2>
                  <p className="text-text-secondary">{selectedStock.symbol}</p>
                </div>
                <div className="text-right">
                  <p className="text-4xl font-bold text-text-primary-light dark:text-text-primary-dark mb-2">
                    ₹{selectedStock.price.toFixed(2)}
                  </p>
                  <div className={`flex items-center space-x-2 ${
                    selectedStock.changePercent >= 0 ? 'text-primary-green' : 'text-primary-red'
                  }`}>
                    {selectedStock.changePercent >= 0 ? (
                      <TrendingUp size={24} />
                    ) : (
                      <TrendingDown size={24} />
                    )}
                    <span className="text-xl font-semibold">
                      {selectedStock.changePercent >= 0 ? '+' : ''}{selectedStock.changePercent.toFixed(2)}%
                    </span>
                    <span className="text-sm">
                      ({selectedStock.change >= 0 ? '+' : ''}₹{selectedStock.change.toFixed(2)})
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-text-secondary mb-1">Open</p>
                  <p className="font-semibold">₹{selectedStock.open.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-text-secondary mb-1">High</p>
                  <p className="font-semibold text-primary-green">₹{selectedStock.high.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-text-secondary mb-1">Low</p>
                  <p className="font-semibold text-primary-red">₹{selectedStock.low.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-text-secondary mb-1">Previous Close</p>
                  <p className="font-semibold">₹{selectedStock.previousClose.toFixed(2)}</p>
                </div>
                <div className="col-span-2 md:col-span-4">
                  <p className="text-sm text-text-secondary mb-1">Volume</p>
                  <p className="font-semibold">{formatCurrency(selectedStock.volume)}</p>
                </div>
              </div>
            </div>

            {/* Placeholder for Charts */}
            <div className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card">
              <h3 className="text-xl font-bold mb-4 text-text-primary-light dark:text-text-primary-dark">
                Price Chart
              </h3>
              <div className="h-64 flex items-center justify-center text-text-secondary">
                Chart component will be added here
              </div>
            </div>

            {/* Placeholder for AI Insights */}
            <div className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card">
              <h3 className="text-xl font-bold mb-4 text-text-primary-light dark:text-text-primary-dark">
                AI Insights
              </h3>
              <div className="h-32 flex items-center justify-center text-text-secondary">
                AI insights will be displayed here
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!selectedStock && searchQuery.length <= 2 && (
          <div className="text-center py-12">
            <Search size={48} className="mx-auto mb-4 text-text-secondary" />
            <p className="text-text-secondary text-lg mb-2">Search for stocks</p>
            <p className="text-text-secondary">Enter a stock symbol or company name to get started</p>
          </div>
        )}
      </div>
    </div>
  );
}



import { useState, useEffect } from 'react';
import { Search, TrendingUp, TrendingDown } from 'lucide-react';
import { searchStocks, getStockQuote, type StockQuote } from '@/lib/api/indian-stock-api';
import MetricCard from '@/components/metrics/MetricCard';

export default function StocksPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<StockQuote[]>([]);
  const [selectedStock, setSelectedStock] = useState<StockQuote | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (searchQuery.length > 2) {
      handleSearch();
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  async function handleSearch() {
    setLoading(true);
    const results = await searchStocks(searchQuery);
    setSearchResults(results);
    setLoading(false);
  }

  const formatCurrency = (value: number) => {
    if (value >= 10000000) {
      return `₹${(value / 10000000).toFixed(2)} Cr`;
    } else if (value >= 100000) {
      return `₹${(value / 100000).toFixed(2)} L`;
    }
    return `₹${value.toLocaleString('en-IN')}`;
  };

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 text-text-primary-light dark:text-text-primary-dark">
          Stocks
        </h1>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary" size={20} />
            <input
              type="text"
              placeholder="Search stocks by symbol or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-input border border-border bg-white dark:bg-surface-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary-green"
            />
          </div>
        </div>

        {/* Search Results */}
        {searchQuery.length > 2 && (
          <div className="mb-6">
            {loading ? (
              <div className="skeleton h-32 rounded-card"></div>
            ) : searchResults.length > 0 ? (
              <div className="bg-white dark:bg-surface-dark rounded-card shadow-card p-4">
                <h3 className="text-sm font-semibold text-text-secondary mb-3">Search Results</h3>
                <div className="space-y-2">
                  {searchResults.map((stock) => (
                    <button
                      key={stock.symbol}
                      onClick={() => {
                        setSelectedStock(stock);
                        setSearchQuery('');
                        setSearchResults([]);
                      }}
                      className="w-full text-left p-3 rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-smooth"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-text-primary-light dark:text-text-primary-dark">
                            {stock.name}
                          </p>
                          <p className="text-sm text-text-secondary">{stock.symbol}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-text-primary-light dark:text-text-primary-dark">
                            ₹{stock.price.toFixed(2)}
                          </p>
                          <p className={`text-sm font-semibold ${
                            stock.changePercent >= 0 ? 'text-primary-green' : 'text-primary-red'
                          }`}>
                            {stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-text-secondary">
                No stocks found matching "{searchQuery}"
              </div>
            )}
          </div>
        )}

        {/* Selected Stock Details */}
        {selectedStock && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark mb-2">
                    {selectedStock.name}
                  </h2>
                  <p className="text-text-secondary">{selectedStock.symbol}</p>
                </div>
                <div className="text-right">
                  <p className="text-4xl font-bold text-text-primary-light dark:text-text-primary-dark mb-2">
                    ₹{selectedStock.price.toFixed(2)}
                  </p>
                  <div className={`flex items-center space-x-2 ${
                    selectedStock.changePercent >= 0 ? 'text-primary-green' : 'text-primary-red'
                  }`}>
                    {selectedStock.changePercent >= 0 ? (
                      <TrendingUp size={24} />
                    ) : (
                      <TrendingDown size={24} />
                    )}
                    <span className="text-xl font-semibold">
                      {selectedStock.changePercent >= 0 ? '+' : ''}{selectedStock.changePercent.toFixed(2)}%
                    </span>
                    <span className="text-sm">
                      ({selectedStock.change >= 0 ? '+' : ''}₹{selectedStock.change.toFixed(2)})
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-text-secondary mb-1">Open</p>
                  <p className="font-semibold">₹{selectedStock.open.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-text-secondary mb-1">High</p>
                  <p className="font-semibold text-primary-green">₹{selectedStock.high.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-text-secondary mb-1">Low</p>
                  <p className="font-semibold text-primary-red">₹{selectedStock.low.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-text-secondary mb-1">Previous Close</p>
                  <p className="font-semibold">₹{selectedStock.previousClose.toFixed(2)}</p>
                </div>
                <div className="col-span-2 md:col-span-4">
                  <p className="text-sm text-text-secondary mb-1">Volume</p>
                  <p className="font-semibold">{formatCurrency(selectedStock.volume)}</p>
                </div>
              </div>
            </div>

            {/* Placeholder for Charts */}
            <div className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card">
              <h3 className="text-xl font-bold mb-4 text-text-primary-light dark:text-text-primary-dark">
                Price Chart
              </h3>
              <div className="h-64 flex items-center justify-center text-text-secondary">
                Chart component will be added here
              </div>
            </div>

            {/* Placeholder for AI Insights */}
            <div className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card">
              <h3 className="text-xl font-bold mb-4 text-text-primary-light dark:text-text-primary-dark">
                AI Insights
              </h3>
              <div className="h-32 flex items-center justify-center text-text-secondary">
                AI insights will be displayed here
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!selectedStock && searchQuery.length <= 2 && (
          <div className="text-center py-12">
            <Search size={48} className="mx-auto mb-4 text-text-secondary" />
            <p className="text-text-secondary text-lg mb-2">Search for stocks</p>
            <p className="text-text-secondary">Enter a stock symbol or company name to get started</p>
          </div>
        )}
      </div>
    </div>
  );
}

