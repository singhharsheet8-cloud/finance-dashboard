'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Calendar, Users, DollarSign, TrendingUp, ArrowLeft, Sparkles } from 'lucide-react';
import AddToWatchlistButton from '@/components/dashboard/AddToWatchlistButton';
import AIInsightCard from '@/components/insights/AIInsightCard';

export default function IPODetailPage() {
  const params = useParams();
  const router = useRouter();
  const companyName = decodeURIComponent(params.companyName as string);
  
  const [ipoData, setIpoData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showAIInsights, setShowAIInsights] = useState(false);

  useEffect(() => {
    fetchIPOData();
  }, [companyName]);

  const fetchIPOData = async () => {
    setLoading(true);
    try {
      // Try multiple IPO sources
      const sources = [
        fetch('/api/nse/ipos'),
        fetch('/api/bse/ipos'),
        fetch('/api/chittorgarh/ipos'),
      ];
      
      const responses = await Promise.allSettled(sources);
      let found = false;
      
      for (const response of responses) {
        if (response.status === 'fulfilled' && response.value.ok) {
          const data = await response.value.json();
          const ipo = Array.isArray(data) 
            ? data.find((i: any) => i.companyName === companyName || i.symbol === companyName)
            : null;
          
          if (ipo) {
            setIpoData(ipo);
            found = true;
            break;
          }
        }
      }
      
      if (!found) {
        // Create placeholder data
        setIpoData({ companyName, symbol: companyName });
      }
    } catch (error) {
      console.error('Error fetching IPO data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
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
          <div className="animate-pulse space-y-4">
            <div className="h-12 bg-surface-light dark:bg-surface-dark rounded-card"></div>
            <div className="h-64 bg-surface-light dark:bg-surface-dark rounded-card"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!ipoData) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <p className="text-text-secondary">IPO not found</p>
            <button
              onClick={() => router.back()}
              className="mt-4 text-primary-green hover:underline"
            >
              Go back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => router.back()}
            className="flex items-center space-x-2 text-text-secondary hover:text-text-primary-light dark:hover:text-text-primary-dark"
          >
            <ArrowLeft size={20} />
            <span>Back</span>
          </button>
          <AddToWatchlistButton
            type="ipo"
            identifier={companyName}
            name={ipoData.companyName || companyName}
          />
        </div>

        {/* IPO Header */}
        <div className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card mb-6">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold text-text-primary-light dark:text-text-primary-dark mb-2">
                {ipoData.companyName || companyName}
              </h1>
              {ipoData.symbol && (
                <p className="text-lg text-text-secondary">{ipoData.symbol}</p>
              )}
              {ipoData.sector && (
                <span className="inline-block mt-2 px-3 py-1 text-sm font-medium bg-surface-light dark:bg-surface-dark rounded-full text-text-secondary">
                  {ipoData.sector}
                </span>
              )}
            </div>
            {ipoData.listingGain !== undefined && (
              <div className={`text-right ${
                ipoData.listingGain >= 0 ? 'text-primary-green' : 'text-primary-red'
              }`}>
                <p className="text-5xl font-bold">
                  {ipoData.listingGain >= 0 ? '+' : ''}{ipoData.listingGain.toFixed(1)}%
                </p>
                <p className="text-sm">Listing Gain</p>
              </div>
            )}
          </div>

          {/* IPO Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-border">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <DollarSign size={20} className="text-text-secondary" />
                <div>
                  <p className="text-sm text-text-secondary">Issue Size</p>
                  <p className="text-lg font-semibold">
                    {ipoData.issueSize ? formatCurrency(ipoData.issueSize) : 'N/A'}
                  </p>
                </div>
              </div>
              
              {ipoData.priceRange && (
                <div>
                  <p className="text-sm text-text-secondary mb-1">Price Range</p>
                  <p className="text-lg font-semibold">
                    ₹{ipoData.priceRange.min} - ₹{ipoData.priceRange.max}
                  </p>
                </div>
              )}

              {ipoData.openDate && (
                <div className="flex items-center space-x-2">
                  <Calendar size={20} className="text-text-secondary" />
                  <div>
                    <p className="text-sm text-text-secondary">Opens</p>
                    <p className="text-lg font-semibold">{formatDate(ipoData.openDate)}</p>
                  </div>
                </div>
              )}

              {ipoData.closeDate && (
                <div className="flex items-center space-x-2">
                  <Calendar size={20} className="text-text-secondary" />
                  <div>
                    <p className="text-sm text-text-secondary">Closes</p>
                    <p className="text-lg font-semibold">{formatDate(ipoData.closeDate)}</p>
                  </div>
                </div>
              )}

              {ipoData.listingDate && (
                <div className="flex items-center space-x-2">
                  <Calendar size={20} className="text-text-secondary" />
                  <div>
                    <p className="text-sm text-text-secondary">Listing Date</p>
                    <p className="text-lg font-semibold">{formatDate(ipoData.listingDate)}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {ipoData.subscription && (
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <Users size={20} className="text-text-secondary" />
                    <p className="text-sm text-text-secondary">Subscription</p>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-text-secondary mb-1">QIB</p>
                      <p className="text-lg font-semibold">
                        {ipoData.subscription.qib?.toFixed(1) || 'N/A'}x
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-text-secondary mb-1">HNI</p>
                      <p className="text-lg font-semibold">
                        {ipoData.subscription.hni?.toFixed(1) || 'N/A'}x
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-text-secondary mb-1">Retail</p>
                      <p className="text-lg font-semibold">
                        {ipoData.subscription.retail?.toFixed(1) || 'N/A'}x
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {ipoData.currentPrice && (
                <div className="flex items-center space-x-2">
                  <TrendingUp size={20} className="text-text-secondary" />
                  <div>
                    <p className="text-sm text-text-secondary">Current Price</p>
                    <p className="text-lg font-semibold">₹{ipoData.currentPrice.toFixed(2)}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* AI Insights - On Demand */}
        <div className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card">
          {!showAIInsights ? (
            <button
              onClick={() => setShowAIInsights(true)}
              className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-lg hover:from-blue-100 hover:to-indigo-100 dark:hover:from-blue-900/30 dark:hover:to-indigo-900/30 transition-smooth"
            >
              <Sparkles size={20} className="text-blue-600 dark:text-blue-400" />
              <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                Generate AI Insights
              </span>
            </button>
          ) : (
            <AIInsightCard
              type="ipo"
              identifier={companyName}
              data={ipoData}
              selectedMetrics={Object.keys(ipoData).filter(k => ipoData[k] !== undefined && ipoData[k] !== null)}
            />
          )}
        </div>
      </div>
    </div>
  );
}


