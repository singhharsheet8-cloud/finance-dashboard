'use client';

import { useState, useEffect } from 'react';
import { Plus, Check, X } from 'lucide-react';
import { addToWatchlist, removeFromWatchlist, isInWatchlist, getWatchlistItems } from '@/lib/utils/watchlist';
import type { WatchlistItem } from '@/lib/types/watchlist';

interface AddToWatchlistButtonProps {
  type: 'stock' | 'mutual-fund' | 'ipo';
  identifier: string;
  name?: string;
  onAdd?: () => void;
  onRemove?: () => void;
}

export default function AddToWatchlistButton({
  type,
  identifier,
  name,
  onAdd,
  onRemove,
}: AddToWatchlistButtonProps) {
  const [inWatchlist, setInWatchlist] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkWatchlistStatus();
  }, [type, identifier]);

  const checkWatchlistStatus = () => {
    const status = isInWatchlist(type, identifier);
    setInWatchlist(status);
  };

  const handleToggle = async () => {
    setLoading(true);
    
    if (inWatchlist) {
      // Remove from watchlist
      const items = getWatchlistItems();
      const item = items.find(i => {
        if (i.type !== type) return false;
        if (type === 'stock' && i.symbol === identifier) return true;
        if (type === 'mutual-fund' && i.schemeCode === identifier) return true;
        if (type === 'ipo' && i.companyName === identifier) return true;
        return false;
      });
      
      if (item) {
        removeFromWatchlist(item.id);
        setInWatchlist(false);
        onRemove?.();
      }
    } else {
      // Add to watchlist
      const item: Omit<WatchlistItem, 'id' | 'addedAt'> = {
        type,
        ...(type === 'stock' && { symbol: identifier }),
        ...(type === 'mutual-fund' && { schemeCode: identifier }),
        ...(type === 'ipo' && { companyName: identifier }),
      };
      
      const success = addToWatchlist(item);
      if (success) {
        setInWatchlist(true);
        onAdd?.();
      }
    }
    
    setLoading(false);
  };

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-smooth ${
        inWatchlist
          ? 'bg-primary-green text-white hover:opacity-90'
          : 'bg-white dark:bg-surface-dark border border-border hover:bg-surface-light dark:hover:bg-surface-dark'
      }`}
    >
      {inWatchlist ? (
        <>
          <Check size={18} />
          <span className="text-sm font-medium">In Watchlist</span>
        </>
      ) : (
        <>
          <Plus size={18} />
          <span className="text-sm font-medium">Add to Watchlist</span>
        </>
      )}
    </button>
  );
}


