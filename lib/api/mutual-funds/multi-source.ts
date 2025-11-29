// Multi-source mutual fund data fetcher

import type { MFData } from '../indian-mf-api';

/**
 * Fetch MF data from MFAPI.in (Primary - most reliable)
 */
async function fetchFromMFAPI(schemeCode: string): Promise<MFData | null> {
  try {
    const { fetchWithRetry } = await import('@/lib/utils/retry');
    const { logger } = await import('@/lib/utils/logger');
    
    const response = await fetchWithRetry(`https://api.mfapi.in/mf/${schemeCode}`, {
      headers: {
        'Accept': 'application/json',
      },
      signal: AbortSignal.timeout(10000),
      retry: {
        maxRetries: 2,
        initialDelay: 1000,
      },
    });
    
    if (response.ok) {
      const data = await response.json();
      
      if (data.data && data.data.length > 0) {
        const latestNav = parseFloat(data.data[0].nav);
        const navDate = data.data[0].date;
        
        logger.debug(`MFAPI.in data fetched for ${schemeCode}`, { schemeCode, nav: latestNav });
        
        return {
          schemeCode: data.meta.scheme_code,
          schemeName: data.meta.scheme_name,
          category: data.meta.scheme_category || 'Unknown',
          nav: latestNav,
          navDate: navDate,
        };
      }
    } else {
      logger.warn(`MFAPI.in returned ${response.status} for ${schemeCode}`);
    }
  } catch (error) {
    const { logger } = await import('@/lib/utils/logger');
    logger.error(`MFAPI.in fetch failed for ${schemeCode}`, error as Error);
  }
  return null;
}

/**
 * Fetch MF data from Moneycontrol
 */
async function fetchFromMoneycontrol(schemeCode: string): Promise<MFData | null> {
  try {
    const response = await fetch(`/api/scrape/mf?schemeCode=${encodeURIComponent(schemeCode)}`, {
      next: { revalidate: 3600 },
    });
    
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error('Moneycontrol MF fetch failed:', error);
  }
  return null;
}

/**
 * Fetch MF data from AMFI
 */
async function fetchFromAMFI(schemeCode: string): Promise<MFData | null> {
  try {
    // AMFI provides NAV data files - would need to scrape or parse
    const response = await fetch(`/api/amfi/nav?schemeCode=${encodeURIComponent(schemeCode)}`, {
      next: { revalidate: 3600 },
    });
    
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error('AMFI fetch failed:', error);
  }
  return null;
}

/**
 * Fetch MF data from Value Research
 */
async function fetchFromValueResearch(schemeCode: string): Promise<MFData | null> {
  try {
    const response = await fetch(`/api/valueresearch/mf?schemeCode=${encodeURIComponent(schemeCode)}`, {
      next: { revalidate: 3600 },
    });
    
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error('Value Research fetch failed:', error);
  }
  return null;
}

/**
 * Fetch MF data from Groww
 */
async function fetchFromGroww(schemeCode: string): Promise<MFData | null> {
  try {
    const response = await fetch(`/api/groww/mf?schemeCode=${encodeURIComponent(schemeCode)}`, {
      next: { revalidate: 3600 },
    });
    
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error('Groww fetch failed:', error);
  }
  return null;
}

/**
 * Multi-source MF data fetcher
 */
export async function getMFDataMultiSource(schemeCode: string): Promise<MFData | null> {
  const sources = [
    { name: 'MFAPI.in', fetch: fetchFromMFAPI },
    { name: 'Moneycontrol', fetch: fetchFromMoneycontrol },
    { name: 'AMFI', fetch: fetchFromAMFI },
    { name: 'Value Research', fetch: fetchFromValueResearch },
    { name: 'Groww', fetch: fetchFromGroww },
  ];
  
  // Try sources in parallel
  const results = await Promise.allSettled(
    sources.map(source => source.fetch(schemeCode))
  );
  
  // Return first successful result
  for (let i = 0; i < results.length; i++) {
    const result = results[i];
    if (result.status === 'fulfilled' && result.value) {
      console.log(`MF data fetched from ${sources[i].name} for ${schemeCode}`);
      return result.value;
    }
  }
  
  console.error(`All MF data sources failed for ${schemeCode}`);
  return null;
}

/**
 * Get MF list from multiple sources
 */
export async function getMFListMultiSource(category?: string): Promise<MFData[]> {
  // Combine results from multiple sources
  const results = await Promise.allSettled([
    getMFListFromMFAPI(category),
    getMFListFromMoneycontrol(category),
  ]);
  
  const allMfs: MFData[] = [];
  const seenCodes = new Set<string>();
  
  for (const result of results) {
    if (result.status === 'fulfilled' && result.value) {
      for (const mf of result.value) {
        if (!seenCodes.has(mf.schemeCode)) {
          seenCodes.add(mf.schemeCode);
          allMfs.push(mf);
        }
      }
    }
  }
  
  return allMfs;
}

async function getMFListFromMFAPI(category?: string): Promise<MFData[]> {
  // MFAPI.in doesn't have list endpoint, use common scheme codes
  const commonCodes = [
    '120503', '120504', '120505', '120506', '120507', '120508', '120509', '120510',
    '120511', '120512', '120513', '120514', '120515', '120516', '120517', '120518',
  ];
  
  const mfs = await Promise.all(
    commonCodes.map(code => fetchFromMFAPI(code))
  );
  
  return mfs.filter((mf): mf is MFData => mf !== null);
}

async function getMFListFromMoneycontrol(category?: string): Promise<MFData[]> {
  // Would scrape Moneycontrol MF list page
  return [];
}




import type { MFData } from '../indian-mf-api';

/**
 * Fetch MF data from MFAPI.in (Primary - most reliable)
 */
async function fetchFromMFAPI(schemeCode: string): Promise<MFData | null> {
  try {
    const { fetchWithRetry } = await import('@/lib/utils/retry');
    const { logger } = await import('@/lib/utils/logger');
    
    const response = await fetchWithRetry(`https://api.mfapi.in/mf/${schemeCode}`, {
      headers: {
        'Accept': 'application/json',
      },
      signal: AbortSignal.timeout(10000),
      retry: {
        maxRetries: 2,
        initialDelay: 1000,
      },
    });
    
    if (response.ok) {
      const data = await response.json();
      
      if (data.data && data.data.length > 0) {
        const latestNav = parseFloat(data.data[0].nav);
        const navDate = data.data[0].date;
        
        logger.debug(`MFAPI.in data fetched for ${schemeCode}`, { schemeCode, nav: latestNav });
        
        return {
          schemeCode: data.meta.scheme_code,
          schemeName: data.meta.scheme_name,
          category: data.meta.scheme_category || 'Unknown',
          nav: latestNav,
          navDate: navDate,
        };
      }
    } else {
      logger.warn(`MFAPI.in returned ${response.status} for ${schemeCode}`);
    }
  } catch (error) {
    const { logger } = await import('@/lib/utils/logger');
    logger.error(`MFAPI.in fetch failed for ${schemeCode}`, error as Error);
  }
  return null;
}

/**
 * Fetch MF data from Moneycontrol
 */
async function fetchFromMoneycontrol(schemeCode: string): Promise<MFData | null> {
  try {
    const response = await fetch(`/api/scrape/mf?schemeCode=${encodeURIComponent(schemeCode)}`, {
      next: { revalidate: 3600 },
    });
    
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error('Moneycontrol MF fetch failed:', error);
  }
  return null;
}

/**
 * Fetch MF data from AMFI
 */
async function fetchFromAMFI(schemeCode: string): Promise<MFData | null> {
  try {
    // AMFI provides NAV data files - would need to scrape or parse
    const response = await fetch(`/api/amfi/nav?schemeCode=${encodeURIComponent(schemeCode)}`, {
      next: { revalidate: 3600 },
    });
    
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error('AMFI fetch failed:', error);
  }
  return null;
}

/**
 * Fetch MF data from Value Research
 */
async function fetchFromValueResearch(schemeCode: string): Promise<MFData | null> {
  try {
    const response = await fetch(`/api/valueresearch/mf?schemeCode=${encodeURIComponent(schemeCode)}`, {
      next: { revalidate: 3600 },
    });
    
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error('Value Research fetch failed:', error);
  }
  return null;
}

/**
 * Fetch MF data from Groww
 */
async function fetchFromGroww(schemeCode: string): Promise<MFData | null> {
  try {
    const response = await fetch(`/api/groww/mf?schemeCode=${encodeURIComponent(schemeCode)}`, {
      next: { revalidate: 3600 },
    });
    
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error('Groww fetch failed:', error);
  }
  return null;
}

/**
 * Multi-source MF data fetcher
 */
export async function getMFDataMultiSource(schemeCode: string): Promise<MFData | null> {
  const sources = [
    { name: 'MFAPI.in', fetch: fetchFromMFAPI },
    { name: 'Moneycontrol', fetch: fetchFromMoneycontrol },
    { name: 'AMFI', fetch: fetchFromAMFI },
    { name: 'Value Research', fetch: fetchFromValueResearch },
    { name: 'Groww', fetch: fetchFromGroww },
  ];
  
  // Try sources in parallel
  const results = await Promise.allSettled(
    sources.map(source => source.fetch(schemeCode))
  );
  
  // Return first successful result
  for (let i = 0; i < results.length; i++) {
    const result = results[i];
    if (result.status === 'fulfilled' && result.value) {
      console.log(`MF data fetched from ${sources[i].name} for ${schemeCode}`);
      return result.value;
    }
  }
  
  console.error(`All MF data sources failed for ${schemeCode}`);
  return null;
}

/**
 * Get MF list from multiple sources
 */
export async function getMFListMultiSource(category?: string): Promise<MFData[]> {
  // Combine results from multiple sources
  const results = await Promise.allSettled([
    getMFListFromMFAPI(category),
    getMFListFromMoneycontrol(category),
  ]);
  
  const allMfs: MFData[] = [];
  const seenCodes = new Set<string>();
  
  for (const result of results) {
    if (result.status === 'fulfilled' && result.value) {
      for (const mf of result.value) {
        if (!seenCodes.has(mf.schemeCode)) {
          seenCodes.add(mf.schemeCode);
          allMfs.push(mf);
        }
      }
    }
  }
  
  return allMfs;
}

async function getMFListFromMFAPI(category?: string): Promise<MFData[]> {
  // MFAPI.in doesn't have list endpoint, use common scheme codes
  const commonCodes = [
    '120503', '120504', '120505', '120506', '120507', '120508', '120509', '120510',
    '120511', '120512', '120513', '120514', '120515', '120516', '120517', '120518',
  ];
  
  const mfs = await Promise.all(
    commonCodes.map(code => fetchFromMFAPI(code))
  );
  
  return mfs.filter((mf): mf is MFData => mf !== null);
}

async function getMFListFromMoneycontrol(category?: string): Promise<MFData[]> {
  // Would scrape Moneycontrol MF list page
  return [];
}

