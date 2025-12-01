# API Integration Guide

## Current Status
⚠️ **The application is currently using MOCK DATA for development purposes.**

To get real data, you need to integrate with actual API endpoints. Below are the recommended APIs and their endpoints.

## 1. Stocks Data

### Option A: Indian Stock Market API (0xramm) - FREE, No API Key
- **GitHub**: https://github.com/0xramm/Indian-Stock-Market-API
- **Base URL**: Check the GitHub repo for the latest endpoint
- **Example**: `https://api.example.com/quote/RELIANCE.NS` (replace with actual endpoint)

### Option B: Tragment API - FREE, No API Key
- **Website**: https://tradient.org
- **Base URL**: Check Tragment documentation for actual endpoints
- **No authentication required**

### Option C: IndianAPI
- **Website**: https://indianapi.in
- **Documentation**: https://indianapi.in/documentation/indian-stock-market
- May require API key

## 2. Mutual Funds Data

### Option A: MFAPI.in
- **Base URL**: `https://api.mfapi.in/mf`
- **Example**: `https://api.mfapi.in/mf/120503` (scheme code)
- **No API key required**

### Option B: AMFI (Association of Mutual Funds in India)
- AMFI provides NAV data files
- Can be scraped or accessed via third-party APIs

## 3. IPO Data

### Option A: IPO Alerts
- **Website**: https://ipoalerts.in
- **API Docs**: https://ipoalerts.in/docs/api-reference
- Aggregates data from NSE and Zerodha

### Option B: NSE/BSE Official Sites
- NSE: https://www.nseindia.com
- BSE: https://www.bseindia.com
- May require web scraping

## Integration Steps

1. **Update API Endpoints**
   - Replace mock endpoints in:
     - `lib/api/indian-stock-api.ts`
     - `lib/api/indian-mf-api.ts`
     - `lib/api/ipo-api.ts`
     - `lib/api/tradient.ts`

2. **Test API Calls**
   - Test each endpoint individually
   - Handle errors gracefully
   - Add retry logic for failed requests

3. **Add Caching**
   - Cache API responses to reduce calls
   - Use localStorage for client-side caching
   - Set appropriate cache expiration times

4. **Error Handling**
   - Show user-friendly error messages
   - Fallback to cached data when API fails
   - Log errors for debugging

## Example: Updating Stock API

```typescript
// lib/api/indian-stock-api.ts
export async function getStockQuote(symbol: string, exchange: 'NSE' | 'BSE' = 'NSE'): Promise<StockQuote | null> {
  try {
    const nseSymbol = exchange === 'NSE' ? `${symbol}.NS` : `${symbol}.BO`;
    
    // Replace with actual API endpoint
    const response = await fetch(`https://api.example.com/quote/${nseSymbol}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch stock data');
    }
    
    const data = await response.json();
    
    // Transform API response to match StockQuote interface
    return {
      symbol: data.symbol,
      name: data.name,
      price: data.price,
      change: data.change,
      changePercent: data.changePercent,
      volume: data.volume,
      high: data.high,
      low: data.low,
      open: data.open,
      previousClose: data.previousClose,
    };
  } catch (error) {
    console.error('Error fetching stock quote:', error);
    return null;
  }
}
```

## Rate Limiting

- Most free APIs have rate limits
- Implement request throttling
- Use batch requests when possible
- Consider upgrading to paid plans for higher limits

## Notes

- Always check API documentation for the latest endpoints
- Some APIs may require CORS proxy for browser requests
- Consider using a backend API route to proxy requests if needed



## Current Status
⚠️ **The application is currently using MOCK DATA for development purposes.**

To get real data, you need to integrate with actual API endpoints. Below are the recommended APIs and their endpoints.

## 1. Stocks Data

### Option A: Indian Stock Market API (0xramm) - FREE, No API Key
- **GitHub**: https://github.com/0xramm/Indian-Stock-Market-API
- **Base URL**: Check the GitHub repo for the latest endpoint
- **Example**: `https://api.example.com/quote/RELIANCE.NS` (replace with actual endpoint)

### Option B: Tragment API - FREE, No API Key
- **Website**: https://tradient.org
- **Base URL**: Check Tragment documentation for actual endpoints
- **No authentication required**

### Option C: IndianAPI
- **Website**: https://indianapi.in
- **Documentation**: https://indianapi.in/documentation/indian-stock-market
- May require API key

## 2. Mutual Funds Data

### Option A: MFAPI.in
- **Base URL**: `https://api.mfapi.in/mf`
- **Example**: `https://api.mfapi.in/mf/120503` (scheme code)
- **No API key required**

### Option B: AMFI (Association of Mutual Funds in India)
- AMFI provides NAV data files
- Can be scraped or accessed via third-party APIs

## 3. IPO Data

### Option A: IPO Alerts
- **Website**: https://ipoalerts.in
- **API Docs**: https://ipoalerts.in/docs/api-reference
- Aggregates data from NSE and Zerodha

### Option B: NSE/BSE Official Sites
- NSE: https://www.nseindia.com
- BSE: https://www.bseindia.com
- May require web scraping

## Integration Steps

1. **Update API Endpoints**
   - Replace mock endpoints in:
     - `lib/api/indian-stock-api.ts`
     - `lib/api/indian-mf-api.ts`
     - `lib/api/ipo-api.ts`
     - `lib/api/tradient.ts`

2. **Test API Calls**
   - Test each endpoint individually
   - Handle errors gracefully
   - Add retry logic for failed requests

3. **Add Caching**
   - Cache API responses to reduce calls
   - Use localStorage for client-side caching
   - Set appropriate cache expiration times

4. **Error Handling**
   - Show user-friendly error messages
   - Fallback to cached data when API fails
   - Log errors for debugging

## Example: Updating Stock API

```typescript
// lib/api/indian-stock-api.ts
export async function getStockQuote(symbol: string, exchange: 'NSE' | 'BSE' = 'NSE'): Promise<StockQuote | null> {
  try {
    const nseSymbol = exchange === 'NSE' ? `${symbol}.NS` : `${symbol}.BO`;
    
    // Replace with actual API endpoint
    const response = await fetch(`https://api.example.com/quote/${nseSymbol}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch stock data');
    }
    
    const data = await response.json();
    
    // Transform API response to match StockQuote interface
    return {
      symbol: data.symbol,
      name: data.name,
      price: data.price,
      change: data.change,
      changePercent: data.changePercent,
      volume: data.volume,
      high: data.high,
      low: data.low,
      open: data.open,
      previousClose: data.previousClose,
    };
  } catch (error) {
    console.error('Error fetching stock quote:', error);
    return null;
  }
}
```

## Rate Limiting

- Most free APIs have rate limits
- Implement request throttling
- Use batch requests when possible
- Consider upgrading to paid plans for higher limits

## Notes

- Always check API documentation for the latest endpoints
- Some APIs may require CORS proxy for browser requests
- Consider using a backend API route to proxy requests if needed


