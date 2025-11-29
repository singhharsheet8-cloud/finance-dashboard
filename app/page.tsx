'use client';

import Link from 'next/link';
import { TrendingUp, PieChart, Building2, ArrowRight } from 'lucide-react';
import MetricCard from '@/components/metrics/MetricCard';

export default function Home() {
  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-text-primary-light dark:text-text-primary-dark">
            Indian Market Insights
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            Comprehensive dashboard for IPOs, Mutual Funds, and Stocks in the Indian market.
            Make informed investment decisions with real-time data and AI-powered insights.
          </p>
        </div>

        {/* Market Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          <MetricCard
            title="Nifty 50"
            value="22,456.78"
            changePercent={0.85}
            icon={<TrendingUp className="text-primary-green" />}
          />
          <MetricCard
            title="Sensex"
            value="73,892.45"
            changePercent={0.72}
            icon={<TrendingUp className="text-primary-green" />}
          />
          <MetricCard
            title="Active IPOs"
            value="12"
            icon={<Building2 className="text-text-secondary" />}
          />
          <MetricCard
            title="Top MFs"
            value="1,250+"
            icon={<PieChart className="text-text-secondary" />}
          />
        </div>

        {/* Navigation Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Link href="/stocks" className="group">
            <div className="bg-white dark:bg-surface-dark rounded-card p-8 shadow-card card-hover h-full">
              <div className="flex items-center justify-between mb-4">
                <TrendingUp size={40} className="text-primary-green" />
                <ArrowRight size={24} className="text-text-secondary group-hover:text-primary-green transition-smooth" />
              </div>
              <h2 className="text-2xl font-bold mb-2 text-text-primary-light dark:text-text-primary-dark">
                Stocks
              </h2>
              <p className="text-text-secondary">
                Real-time stock prices, charts, technical indicators, and AI-powered analysis for NSE and BSE listed companies.
              </p>
            </div>
          </Link>

          <Link href="/mutual-funds" className="group">
            <div className="bg-white dark:bg-surface-dark rounded-card p-8 shadow-card card-hover h-full">
              <div className="flex items-center justify-between mb-4">
                <PieChart size={40} className="text-primary-green" />
                <ArrowRight size={24} className="text-text-secondary group-hover:text-primary-green transition-smooth" />
              </div>
              <h2 className="text-2xl font-bold mb-2 text-text-primary-light dark:text-text-primary-dark">
                Mutual Funds
              </h2>
              <p className="text-text-secondary">
                Comprehensive mutual fund data with NAV, returns, risk metrics, and personalized recommendations.
              </p>
            </div>
          </Link>

          <Link href="/ipo" className="group">
            <div className="bg-white dark:bg-surface-dark rounded-card p-8 shadow-card card-hover h-full">
              <div className="flex items-center justify-between mb-4">
                <Building2 size={40} className="text-primary-green" />
                <ArrowRight size={24} className="text-text-secondary group-hover:text-primary-green transition-smooth" />
              </div>
              <h2 className="text-2xl font-bold mb-2 text-text-primary-light dark:text-text-primary-dark">
                IPOs
              </h2>
              <p className="text-text-secondary">
                Upcoming and past IPO data with subscription details, listing gains, and investment insights.
              </p>
            </div>
          </Link>
        </div>

        {/* Quick Stats Section */}
        <div className="bg-white dark:bg-surface-dark rounded-card p-6 shadow-card">
          <h3 className="text-xl font-bold mb-4 text-text-primary-light dark:text-text-primary-dark">
            Market Snapshot
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-text-secondary">Top Gainer</p>
              <p className="text-lg font-semibold text-primary-green">RELIANCE +2.5%</p>
            </div>
            <div>
              <p className="text-sm text-text-secondary">Top Loser</p>
              <p className="text-lg font-semibold text-primary-red">TCS -1.8%</p>
            </div>
            <div>
              <p className="text-sm text-text-secondary">Most Active</p>
              <p className="text-lg font-semibold">INFY</p>
            </div>
            <div>
              <p className="text-sm text-text-secondary">Market Status</p>
              <p className="text-lg font-semibold text-primary-green">Open</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
