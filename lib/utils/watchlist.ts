// Watchlist management utilities (localStorage-based)

import type { WatchlistItem, Watchlist, UserPreferences } from '@/lib/types/watchlist';

const STORAGE_KEY = 'finance-dashboard-preferences';
const DEFAULT_WATCHLIST_NAME = 'My Watchlist';

/**
 * Get user preferences from localStorage
 */
export function getUserPreferences(): UserPreferences {
  if (typeof window === 'undefined') {
    return { watchlists: [] };
  }
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error reading preferences:', error);
  }
  
  // Return default preferences
  return {
    watchlists: [],
  };
}

/**
 * Save user preferences to localStorage
 */
export function saveUserPreferences(preferences: UserPreferences): void {
  if (typeof window === 'undefined') {
    return;
  }
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  } catch (error) {
    console.error('Error saving preferences:', error);
  }
}

/**
 * Get or create default watchlist
 */
export function getDefaultWatchlist(): Watchlist {
  const preferences = getUserPreferences();
  
  if (preferences.watchlists.length === 0) {
    const newWatchlist: Watchlist = {
      id: `watchlist-${Date.now()}`,
      name: DEFAULT_WATCHLIST_NAME,
      items: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    preferences.watchlists = [newWatchlist];
    preferences.defaultWatchlist = newWatchlist.id;
    saveUserPreferences(preferences);
    
    return newWatchlist;
  }
  
  const defaultId = preferences.defaultWatchlist || preferences.watchlists[0].id;
  const watchlist = preferences.watchlists.find(w => w.id === defaultId);
  
  return watchlist || preferences.watchlists[0];
}

/**
 * Add item to watchlist
 */
export function addToWatchlist(
  item: Omit<WatchlistItem, 'id' | 'addedAt'>,
  watchlistId?: string
): boolean {
  const preferences = getUserPreferences();
  const watchlist = watchlistId
    ? preferences.watchlists.find(w => w.id === watchlistId)
    : getDefaultWatchlist();
  
  if (!watchlist) {
    return false;
  }
  
  // Check if item already exists
  const exists = watchlist.items.some(i => {
    if (item.type === 'stock' && i.type === 'stock' && i.symbol === item.symbol) {
      return true;
    }
    if (item.type === 'mutual-fund' && i.type === 'mutual-fund' && i.schemeCode === item.schemeCode) {
      return true;
    }
    if (item.type === 'ipo' && i.type === 'ipo' && i.companyName === item.companyName) {
      return true;
    }
    return false;
  });
  
  if (exists) {
    return false; // Already in watchlist
  }
  
  const newItem: WatchlistItem = {
    ...item,
    id: `${item.type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    addedAt: new Date().toISOString(),
  };
  
  watchlist.items.push(newItem);
  watchlist.updatedAt = new Date().toISOString();
  
  // Update preferences
  const index = preferences.watchlists.findIndex(w => w.id === watchlist.id);
  if (index >= 0) {
    preferences.watchlists[index] = watchlist;
  } else {
    preferences.watchlists.push(watchlist);
  }
  
  saveUserPreferences(preferences);
  return true;
}

/**
 * Remove item from watchlist
 */
export function removeFromWatchlist(itemId: string, watchlistId?: string): boolean {
  const preferences = getUserPreferences();
  const watchlist = watchlistId
    ? preferences.watchlists.find(w => w.id === watchlistId)
    : getDefaultWatchlist();
  
  if (!watchlist) {
    return false;
  }
  
  watchlist.items = watchlist.items.filter(i => i.id !== itemId);
  watchlist.updatedAt = new Date().toISOString();
  
  // Update preferences
  const index = preferences.watchlists.findIndex(w => w.id === watchlist.id);
  if (index >= 0) {
    preferences.watchlists[index] = watchlist;
  }
  
  saveUserPreferences(preferences);
  return true;
}

/**
 * Check if item is in watchlist
 */
export function isInWatchlist(
  type: 'stock' | 'mutual-fund' | 'ipo',
  identifier: string,
  watchlistId?: string
): boolean {
  const watchlist = watchlistId
    ? getUserPreferences().watchlists.find(w => w.id === watchlistId)
    : getDefaultWatchlist();
  
  if (!watchlist) {
    return false;
  }
  
  return watchlist.items.some(item => {
    if (item.type !== type) return false;
    
    if (type === 'stock' && item.symbol === identifier) return true;
    if (type === 'mutual-fund' && item.schemeCode === identifier) return true;
    if (type === 'ipo' && item.companyName === identifier) return true;
    
    return false;
  });
}

/**
 * Get all watchlist items
 */
export function getWatchlistItems(watchlistId?: string): WatchlistItem[] {
  const watchlist = watchlistId
    ? getUserPreferences().watchlists.find(w => w.id === watchlistId)
    : getDefaultWatchlist();
  
  return watchlist?.items || [];
}

/**
 * Create new watchlist
 */
export function createWatchlist(name: string): Watchlist {
  const preferences = getUserPreferences();
  
  const newWatchlist: Watchlist = {
    id: `watchlist-${Date.now()}`,
    name,
    items: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  preferences.watchlists.push(newWatchlist);
  saveUserPreferences(preferences);
  
  return newWatchlist;
}

/**
 * Delete watchlist
 */
export function deleteWatchlist(watchlistId: string): boolean {
  const preferences = getUserPreferences();
  const index = preferences.watchlists.findIndex(w => w.id === watchlistId);
  
  if (index < 0) {
    return false;
  }
  
  preferences.watchlists.splice(index, 1);
  
  // If deleted watchlist was default, set new default
  if (preferences.defaultWatchlist === watchlistId) {
    preferences.defaultWatchlist = preferences.watchlists[0]?.id;
  }
  
  saveUserPreferences(preferences);
  return true;
}


