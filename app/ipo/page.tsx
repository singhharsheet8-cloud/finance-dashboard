'use client';

import { useState, useEffect } from 'react';
import { Calendar, TrendingUp, Users, DollarSign } from 'lucide-react';
import { getUpcomingIPOs, getPastIPOs, type IPOData } from '@/lib/api/ipo-api';
import MetricCard from '@/components/metrics/MetricCard';
import AddToWatchlistButton from '@/components/dashboard/AddToWatchlistButton';

export default function IPOPage() {
  const [upcomingIPOs, setUpcomingIPOs] = useState<IPOData[]>([]);
  const [pastIPOs, setPastIPOs] = useState<IPOData[]>([]);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const upcoming = await getUpcomingIPOs();
      const past = await getPastIPOs();
      setUpcomingIPOs(upcoming);
      setPastIPOs(past);
      setLoading(false);
    }
    fetchData();
  }, []);

  const formatCurrency = (amount: number) => {
    return `₹${(amount / 1000).toFixed(0)} Cr`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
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
          IPOs
        </h1>

        {/* Tab Navigation */}
        <div className="flex space-x-2 mb-6 border-b border-border">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`px-6 py-3 font-medium transition-smooth ${
              activeTab === 'upcoming'
                ? 'border-b-2 border-primary-green text-primary-green'
                : 'text-text-secondary hover:text-text-primary-light dark:hover:text-text-primary-dark'
            }`}
          >
            Upcoming IPOs
          </button>
          <button
            onClick={() => setActiveTab('past')}
            className={`px-6 py-3 font-medium transition-smooth ${
              activeTab === 'past'
                ? 'border-b-2 border-primary-green text-primary-green'
                : 'text-text-secondary hover:text-text-primary-light dark:hover:text-text-primary-dark'
            }`}
          >
            Past IPOs
          </button>
        </div>

        {/* IPO Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(activeTab === 'upcoming' ? upcomingIPOs : pastIPOs).map((ipo) => (
            <div
              key={ipo.companyName}
              className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card card-hover"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark mb-1">
                    {ipo.companyName}
                  </h3>
                  {ipo.symbol && (
                    <p className="text-sm text-text-secondary">{ipo.symbol}</p>
                  )}
                  {ipo.sector && (
                    <span className="inline-block mt-2 px-3 py-1 text-xs font-medium bg-surface-light dark:bg-surface-dark rounded-full text-text-secondary">
                      {ipo.sector}
                    </span>
                  )}
                </div>
                {ipo.listingGain !== undefined && (
                  <div className={`text-right ${
                    ipo.listingGain >= 0 ? 'text-primary-green' : 'text-primary-red'
                  }`}>
                    <p className="text-2xl font-bold">
                      {ipo.listingGain >= 0 ? '+' : ''}{ipo.listingGain.toFixed(1)}%
                    </p>
                    <p className="text-xs">Listing Gain</p>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-2 text-sm">
                  <DollarSign size={16} className="text-text-secondary" />
                  <span className="text-text-secondary">Issue Size:</span>
                  <span className="font-semibold">{formatCurrency(ipo.issueSize)}</span>
                </div>

                <div className="flex items-center space-x-2 text-sm">
                  <span className="text-text-secondary">Price Range:</span>
                  <span className="font-semibold">
                    ₹{ipo.priceRange.min} - ₹{ipo.priceRange.max}
                  </span>
                </div>

                {activeTab === 'upcoming' ? (
                  <>
                    <div className="flex items-center space-x-2 text-sm">
                      <Calendar size={16} className="text-text-secondary" />
                      <span className="text-text-secondary">Opens:</span>
                      <span className="font-semibold">{formatDate(ipo.openDate)}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm">
                      <Calendar size={16} className="text-text-secondary" />
                      <span className="text-text-secondary">Closes:</span>
                      <span className="font-semibold">{formatDate(ipo.closeDate)}</span>
                    </div>
                    {ipo.listingDate && (
                      <div className="flex items-center space-x-2 text-sm">
                        <Calendar size={16} className="text-text-secondary" />
                        <span className="text-text-secondary">Listing:</span>
                        <span className="font-semibold">{formatDate(ipo.listingDate)}</span>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {ipo.subscription && (
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2 text-sm">
                          <Users size={16} className="text-text-secondary" />
                          <span className="text-text-secondary">Subscription:</span>
                          <span className="font-semibold">{ipo.subscription.total?.toFixed(1)}x</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div>
                            <p className="text-text-secondary">QIB</p>
                            <p className="font-semibold">{ipo.subscription.qib?.toFixed(1)}x</p>
                          </div>
                          <div>
                            <p className="text-text-secondary">HNI</p>
                            <p className="font-semibold">{ipo.subscription.hni?.toFixed(1)}x</p>
                          </div>
                          <div>
                            <p className="text-text-secondary">Retail</p>
                            <p className="font-semibold">{ipo.subscription.retail?.toFixed(1)}x</p>
                          </div>
                        </div>
                      </div>
                    )}
                    {ipo.currentPrice && (
                      <div className="flex items-center space-x-2 text-sm">
                        <TrendingUp size={16} className="text-text-secondary" />
                        <span className="text-text-secondary">Current Price:</span>
                        <span className="font-semibold">₹{ipo.currentPrice.toFixed(2)}</span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        {activeTab === 'upcoming' && upcomingIPOs.length === 0 && (
          <div className="text-center py-12">
            <p className="text-text-secondary">No upcoming IPOs at the moment.</p>
          </div>
        )}

        {activeTab === 'past' && pastIPOs.length === 0 && (
          <div className="text-center py-12">
            <p className="text-text-secondary">No past IPO data available.</p>
          </div>
        )}
      </div>
    </div>
  );
}



import { useState, useEffect } from 'react';
import { Calendar, TrendingUp, Users, DollarSign } from 'lucide-react';
import { getUpcomingIPOs, getPastIPOs, type IPOData } from '@/lib/api/ipo-api';
import MetricCard from '@/components/metrics/MetricCard';

export default function IPOPage() {
  const [upcomingIPOs, setUpcomingIPOs] = useState<IPOData[]>([]);
  const [pastIPOs, setPastIPOs] = useState<IPOData[]>([]);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const upcoming = await getUpcomingIPOs();
      const past = await getPastIPOs();
      setUpcomingIPOs(upcoming);
      setPastIPOs(past);
      setLoading(false);
    }
    fetchData();
  }, []);

  const formatCurrency = (amount: number) => {
    return `₹${(amount / 1000).toFixed(0)} Cr`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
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
          IPOs
        </h1>

        {/* Tab Navigation */}
        <div className="flex space-x-2 mb-6 border-b border-border">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`px-6 py-3 font-medium transition-smooth ${
              activeTab === 'upcoming'
                ? 'border-b-2 border-primary-green text-primary-green'
                : 'text-text-secondary hover:text-text-primary-light dark:hover:text-text-primary-dark'
            }`}
          >
            Upcoming IPOs
          </button>
          <button
            onClick={() => setActiveTab('past')}
            className={`px-6 py-3 font-medium transition-smooth ${
              activeTab === 'past'
                ? 'border-b-2 border-primary-green text-primary-green'
                : 'text-text-secondary hover:text-text-primary-light dark:hover:text-text-primary-dark'
            }`}
          >
            Past IPOs
          </button>
        </div>

        {/* IPO Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(activeTab === 'upcoming' ? upcomingIPOs : pastIPOs).map((ipo) => (
            <div
              key={ipo.companyName}
              className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card card-hover"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark mb-1">
                    {ipo.companyName}
                  </h3>
                  {ipo.symbol && (
                    <p className="text-sm text-text-secondary">{ipo.symbol}</p>
                  )}
                  {ipo.sector && (
                    <span className="inline-block mt-2 px-3 py-1 text-xs font-medium bg-surface-light dark:bg-surface-dark rounded-full text-text-secondary">
                      {ipo.sector}
                    </span>
                  )}
                </div>
                {ipo.listingGain !== undefined && (
                  <div className={`text-right ${
                    ipo.listingGain >= 0 ? 'text-primary-green' : 'text-primary-red'
                  }`}>
                    <p className="text-2xl font-bold">
                      {ipo.listingGain >= 0 ? '+' : ''}{ipo.listingGain.toFixed(1)}%
                    </p>
                    <p className="text-xs">Listing Gain</p>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-2 text-sm">
                  <DollarSign size={16} className="text-text-secondary" />
                  <span className="text-text-secondary">Issue Size:</span>
                  <span className="font-semibold">{formatCurrency(ipo.issueSize)}</span>
                </div>

                <div className="flex items-center space-x-2 text-sm">
                  <span className="text-text-secondary">Price Range:</span>
                  <span className="font-semibold">
                    ₹{ipo.priceRange.min} - ₹{ipo.priceRange.max}
                  </span>
                </div>

                {activeTab === 'upcoming' ? (
                  <>
                    <div className="flex items-center space-x-2 text-sm">
                      <Calendar size={16} className="text-text-secondary" />
                      <span className="text-text-secondary">Opens:</span>
                      <span className="font-semibold">{formatDate(ipo.openDate)}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm">
                      <Calendar size={16} className="text-text-secondary" />
                      <span className="text-text-secondary">Closes:</span>
                      <span className="font-semibold">{formatDate(ipo.closeDate)}</span>
                    </div>
                    {ipo.listingDate && (
                      <div className="flex items-center space-x-2 text-sm">
                        <Calendar size={16} className="text-text-secondary" />
                        <span className="text-text-secondary">Listing:</span>
                        <span className="font-semibold">{formatDate(ipo.listingDate)}</span>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {ipo.subscription && (
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2 text-sm">
                          <Users size={16} className="text-text-secondary" />
                          <span className="text-text-secondary">Subscription:</span>
                          <span className="font-semibold">{ipo.subscription.total?.toFixed(1)}x</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div>
                            <p className="text-text-secondary">QIB</p>
                            <p className="font-semibold">{ipo.subscription.qib?.toFixed(1)}x</p>
                          </div>
                          <div>
                            <p className="text-text-secondary">HNI</p>
                            <p className="font-semibold">{ipo.subscription.hni?.toFixed(1)}x</p>
                          </div>
                          <div>
                            <p className="text-text-secondary">Retail</p>
                            <p className="font-semibold">{ipo.subscription.retail?.toFixed(1)}x</p>
                          </div>
                        </div>
                      </div>
                    )}
                    {ipo.currentPrice && (
                      <div className="flex items-center space-x-2 text-sm">
                        <TrendingUp size={16} className="text-text-secondary" />
                        <span className="text-text-secondary">Current Price:</span>
                        <span className="font-semibold">₹{ipo.currentPrice.toFixed(2)}</span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        {activeTab === 'upcoming' && upcomingIPOs.length === 0 && (
          <div className="text-center py-12">
            <p className="text-text-secondary">No upcoming IPOs at the moment.</p>
          </div>
        )}

        {activeTab === 'past' && pastIPOs.length === 0 && (
          <div className="text-center py-12">
            <p className="text-text-secondary">No past IPO data available.</p>
          </div>
        )}
      </div>
    </div>
  );
}

