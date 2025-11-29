// Multi-source IPO data fetcher

import type { IPOData } from '../ipo-api';

/**
 * Fetch IPOs from NSE
 */
async function fetchFromNSE(): Promise<IPOData[]> {
  try {
    const response = await fetch('/api/nse/ipos', {
      next: { revalidate: 3600 },
    });
    
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error('NSE IPO fetch failed:', error);
  }
  return [];
}

/**
 * Fetch IPOs from BSE
 */
async function fetchFromBSE(): Promise<IPOData[]> {
  try {
    const response = await fetch('/api/bse/ipos', {
      next: { revalidate: 3600 },
    });
    
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error('BSE IPO fetch failed:', error);
  }
  return [];
}

/**
 * Fetch IPOs from Moneycontrol
 */
async function fetchFromMoneycontrol(): Promise<IPOData[]> {
  try {
    const response = await fetch('/api/scrape/ipo', {
      next: { revalidate: 3600 },
    });
    
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error('Moneycontrol IPO fetch failed:', error);
  }
  return [];
}

/**
 * Fetch IPOs from IPO Alerts
 */
async function fetchFromIPOAlerts(): Promise<IPOData[]> {
  try {
    const response = await fetch('/api/ipoalerts/list', {
      next: { revalidate: 3600 },
    });
    
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error('IPO Alerts fetch failed:', error);
  }
  return [];
}

/**
 * Fetch IPOs from Chittorgarh
 */
async function fetchFromChittorgarh(): Promise<IPOData[]> {
  try {
    const response = await fetch('/api/chittorgarh/ipos', {
      next: { revalidate: 3600 },
    });
    
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error('Chittorgarh IPO fetch failed:', error);
  }
  return [];
}

/**
 * Multi-source IPO fetcher - combines data from all sources
 */
export async function getIPOsMultiSource(type: 'upcoming' | 'past' = 'upcoming'): Promise<IPOData[]> {
  const sources = [
    { name: 'NSE', fetch: fetchFromNSE },
    { name: 'BSE', fetch: fetchFromBSE },
    { name: 'Moneycontrol', fetch: fetchFromMoneycontrol },
    { name: 'IPO Alerts', fetch: fetchFromIPOAlerts },
    { name: 'Chittorgarh', fetch: fetchFromChittorgarh },
  ];
  
  // Fetch from all sources in parallel
  const results = await Promise.allSettled(
    sources.map(source => source.fetch())
  );
  
  // Combine and deduplicate results
  const allIPOs: IPOData[] = [];
  const seenSymbols = new Set<string>();
  
  for (const result of results) {
    if (result.status === 'fulfilled' && result.value) {
      for (const ipo of result.value) {
        const key = ipo.symbol || ipo.companyName;
        if (key && !seenSymbols.has(key)) {
          seenSymbols.add(key);
          
          // Filter by type
          if (type === 'upcoming' && (ipo.status === 'upcoming' || ipo.status === 'open')) {
            allIPOs.push(ipo);
          } else if (type === 'past' && (ipo.status === 'closed' || ipo.status === 'listed')) {
            allIPOs.push(ipo);
          }
        }
      }
    }
  }
  
  // Sort by date
  if (type === 'upcoming') {
    allIPOs.sort((a, b) => new Date(a.openDate).getTime() - new Date(b.openDate).getTime());
  } else {
    allIPOs.sort((a, b) => {
      const dateA = a.listingDate || a.closeDate;
      const dateB = b.listingDate || b.closeDate;
      return new Date(dateB).getTime() - new Date(dateA).getTime();
    });
  }
  
  return allIPOs;
}



import type { IPOData } from '../ipo-api';

/**
 * Fetch IPOs from NSE
 */
async function fetchFromNSE(): Promise<IPOData[]> {
  try {
    const response = await fetch('/api/nse/ipos', {
      next: { revalidate: 3600 },
    });
    
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error('NSE IPO fetch failed:', error);
  }
  return [];
}

/**
 * Fetch IPOs from BSE
 */
async function fetchFromBSE(): Promise<IPOData[]> {
  try {
    const response = await fetch('/api/bse/ipos', {
      next: { revalidate: 3600 },
    });
    
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error('BSE IPO fetch failed:', error);
  }
  return [];
}

/**
 * Fetch IPOs from Moneycontrol
 */
async function fetchFromMoneycontrol(): Promise<IPOData[]> {
  try {
    const response = await fetch('/api/scrape/ipo', {
      next: { revalidate: 3600 },
    });
    
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error('Moneycontrol IPO fetch failed:', error);
  }
  return [];
}

/**
 * Fetch IPOs from IPO Alerts
 */
async function fetchFromIPOAlerts(): Promise<IPOData[]> {
  try {
    const response = await fetch('/api/ipoalerts/list', {
      next: { revalidate: 3600 },
    });
    
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error('IPO Alerts fetch failed:', error);
  }
  return [];
}

/**
 * Fetch IPOs from Chittorgarh
 */
async function fetchFromChittorgarh(): Promise<IPOData[]> {
  try {
    const response = await fetch('/api/chittorgarh/ipos', {
      next: { revalidate: 3600 },
    });
    
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error('Chittorgarh IPO fetch failed:', error);
  }
  return [];
}

/**
 * Multi-source IPO fetcher - combines data from all sources
 */
export async function getIPOsMultiSource(type: 'upcoming' | 'past' = 'upcoming'): Promise<IPOData[]> {
  const sources = [
    { name: 'NSE', fetch: fetchFromNSE },
    { name: 'BSE', fetch: fetchFromBSE },
    { name: 'Moneycontrol', fetch: fetchFromMoneycontrol },
    { name: 'IPO Alerts', fetch: fetchFromIPOAlerts },
    { name: 'Chittorgarh', fetch: fetchFromChittorgarh },
  ];
  
  // Fetch from all sources in parallel
  const results = await Promise.allSettled(
    sources.map(source => source.fetch())
  );
  
  // Combine and deduplicate results
  const allIPOs: IPOData[] = [];
  const seenSymbols = new Set<string>();
  
  for (const result of results) {
    if (result.status === 'fulfilled' && result.value) {
      for (const ipo of result.value) {
        const key = ipo.symbol || ipo.companyName;
        if (key && !seenSymbols.has(key)) {
          seenSymbols.add(key);
          
          // Filter by type
          if (type === 'upcoming' && (ipo.status === 'upcoming' || ipo.status === 'open')) {
            allIPOs.push(ipo);
          } else if (type === 'past' && (ipo.status === 'closed' || ipo.status === 'listed')) {
            allIPOs.push(ipo);
          }
        }
      }
    }
  }
  
  // Sort by date
  if (type === 'upcoming') {
    allIPOs.sort((a, b) => new Date(a.openDate).getTime() - new Date(b.openDate).getTime());
  } else {
    allIPOs.sort((a, b) => {
      const dateA = a.listingDate || a.closeDate;
      const dateB = b.listingDate || b.closeDate;
      return new Date(dateB).getTime() - new Date(dateA).getTime();
    });
  }
  
  return allIPOs;
}

