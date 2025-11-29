// Web scraping utilities for Moneycontrol and other financial sites
// Note: For production, use a backend API route to avoid CORS issues

/**
 * Scrape stock data from Moneycontrol
 * Format: https://www.moneycontrol.com/india/stockpricequote/{sector}/{company-name}/{symbol}
 * Example: https://www.moneycontrol.com/india/stockpricequote/petrochemicals/relianceindustries/RI
 */
export async function scrapeStockFromMoneycontrol(symbol: string): Promise<any | null> {
  try {
    // Moneycontrol URL format
    const url = `https://www.moneycontrol.com/india/stockpricequote/${symbol.toLowerCase()}`;
    
    // Use CORS proxy for client-side requests (free options available)
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
    
    const response = await fetch(proxyUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch: ${response.status}`);
    }
    
    const html = await response.text();
    
    // Parse HTML to extract stock data
    // This is a simplified version - you may need to adjust based on actual HTML structure
    const priceMatch = html.match(/<span[^>]*class="[^"]*price[^"]*"[^>]*>([\d,]+\.?\d*)<\/span>/i);
    const changeMatch = html.match(/<span[^>]*class="[^"]*change[^"]*"[^>]*>([+-]?[\d,]+\.?\d*)<\/span>/i);
    
    // More robust parsing would use a proper HTML parser
    // For now, return structured data
    return {
      symbol,
      price: priceMatch ? parseFloat(priceMatch[1].replace(/,/g, '')) : null,
      change: changeMatch ? parseFloat(changeMatch[1].replace(/,/g, '')) : null,
    };
  } catch (error) {
    console.error('Error scraping Moneycontrol:', error);
    return null;
  }
}

/**
 * Scrape mutual fund data from Moneycontrol
 * Format: https://www.moneycontrol.com/mutual-funds/nav/{fund-name}/{scheme-code}
 */
export async function scrapeMFFromMoneycontrol(schemeCode: string): Promise<any | null> {
  try {
    const url = `https://www.moneycontrol.com/mutual-funds/nav/${schemeCode}`;
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
    
    const response = await fetch(proxyUrl);
    const html = await response.text();
    
    // Parse NAV and other MF data from HTML
    // Adjust parsing logic based on actual Moneycontrol structure
    return {
      schemeCode,
      nav: null, // Extract from HTML
      navDate: new Date().toISOString().split('T')[0],
    };
  } catch (error) {
    console.error('Error scraping MF from Moneycontrol:', error);
    return null;
  }
}

/**
 * Scrape IPO data from Moneycontrol
 * Format: https://www.moneycontrol.com/ipo/ipo-calendar
 */
export async function scrapeIPOsFromMoneycontrol(): Promise<any[]> {
  try {
    const url = 'https://www.moneycontrol.com/ipo/ipo-calendar';
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
    
    const response = await fetch(proxyUrl);
    const html = await response.text();
    
    // Parse IPO list from HTML
    // This would need proper HTML parsing
    return [];
  } catch (error) {
    console.error('Error scraping IPOs from Moneycontrol:', error);
    return [];
  }
}


// Note: For production, use a backend API route to avoid CORS issues

/**
 * Scrape stock data from Moneycontrol
 * Format: https://www.moneycontrol.com/india/stockpricequote/{sector}/{company-name}/{symbol}
 * Example: https://www.moneycontrol.com/india/stockpricequote/petrochemicals/relianceindustries/RI
 */
export async function scrapeStockFromMoneycontrol(symbol: string): Promise<any | null> {
  try {
    // Moneycontrol URL format
    const url = `https://www.moneycontrol.com/india/stockpricequote/${symbol.toLowerCase()}`;
    
    // Use CORS proxy for client-side requests (free options available)
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
    
    const response = await fetch(proxyUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch: ${response.status}`);
    }
    
    const html = await response.text();
    
    // Parse HTML to extract stock data
    // This is a simplified version - you may need to adjust based on actual HTML structure
    const priceMatch = html.match(/<span[^>]*class="[^"]*price[^"]*"[^>]*>([\d,]+\.?\d*)<\/span>/i);
    const changeMatch = html.match(/<span[^>]*class="[^"]*change[^"]*"[^>]*>([+-]?[\d,]+\.?\d*)<\/span>/i);
    
    // More robust parsing would use a proper HTML parser
    // For now, return structured data
    return {
      symbol,
      price: priceMatch ? parseFloat(priceMatch[1].replace(/,/g, '')) : null,
      change: changeMatch ? parseFloat(changeMatch[1].replace(/,/g, '')) : null,
    };
  } catch (error) {
    console.error('Error scraping Moneycontrol:', error);
    return null;
  }
}

/**
 * Scrape mutual fund data from Moneycontrol
 * Format: https://www.moneycontrol.com/mutual-funds/nav/{fund-name}/{scheme-code}
 */
export async function scrapeMFFromMoneycontrol(schemeCode: string): Promise<any | null> {
  try {
    const url = `https://www.moneycontrol.com/mutual-funds/nav/${schemeCode}`;
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
    
    const response = await fetch(proxyUrl);
    const html = await response.text();
    
    // Parse NAV and other MF data from HTML
    // Adjust parsing logic based on actual Moneycontrol structure
    return {
      schemeCode,
      nav: null, // Extract from HTML
      navDate: new Date().toISOString().split('T')[0],
    };
  } catch (error) {
    console.error('Error scraping MF from Moneycontrol:', error);
    return null;
  }
}

/**
 * Scrape IPO data from Moneycontrol
 * Format: https://www.moneycontrol.com/ipo/ipo-calendar
 */
export async function scrapeIPOsFromMoneycontrol(): Promise<any[]> {
  try {
    const url = 'https://www.moneycontrol.com/ipo/ipo-calendar';
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
    
    const response = await fetch(proxyUrl);
    const html = await response.text();
    
    // Parse IPO list from HTML
    // This would need proper HTML parsing
    return [];
  } catch (error) {
    console.error('Error scraping IPOs from Moneycontrol:', error);
    return [];
  }
}

