// Watchlist and personalization types

export interface WatchlistItem {
  id: string;
  type: 'stock' | 'mutual-fund' | 'ipo';
  symbol?: string; // For stocks
  schemeCode?: string; // For mutual funds
  companyName?: string; // For IPOs
  addedAt: string;
  notes?: string;
}

export interface Watchlist {
  id: string;
  name: string;
  items: WatchlistItem[];
  createdAt: string;
  updatedAt: string;
}

export interface UserPreferences {
  watchlists: Watchlist[];
  defaultWatchlist?: string;
  dashboardLayout?: {
    stocks?: string[];
    mutualFunds?: string[];
    ipos?: string[];
  };
  notifications?: {
    priceAlerts?: boolean;
    ipoAlerts?: boolean;
    mfNavAlerts?: boolean;
  };
}



