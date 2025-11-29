// Input validation utilities

/**
 * Validate stock symbol
 */
export function validateStockSymbol(symbol: string): boolean {
  if (!symbol || typeof symbol !== 'string') {
    return false;
  }
  
  // Stock symbols are typically 2-20 characters, alphanumeric
  const symbolRegex = /^[A-Z0-9]{2,20}$/i;
  return symbolRegex.test(symbol.trim());
}

/**
 * Validate mutual fund scheme code
 */
export function validateSchemeCode(schemeCode: string): boolean {
  if (!schemeCode || typeof schemeCode !== 'string') {
    return false;
  }
  
  // Scheme codes can be:
  // - 6-digit numbers (e.g., "120503")
  // - Alphanumeric codes (e.g., "MIB092", "MAA00000N6")
  // - At least 3 characters, alphanumeric
  const codeRegex = /^[A-Z0-9]{3,}$/i;
  return codeRegex.test(schemeCode.trim());
}

/**
 * Validate date string
 */
export function validateDate(dateStr: string): boolean {
  if (!dateStr || typeof dateStr !== 'string') {
    return false;
  }
  
  const date = new Date(dateStr);
  return !isNaN(date.getTime());
}

/**
 * Sanitize user input
 */
export function sanitizeInput(input: string): string {
  if (typeof input !== 'string') {
    return '';
  }
  
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .substring(0, 100); // Limit length
}

/**
 * Validate API response structure
 */
export function validateStockQuote(data: any): boolean {
  return (
    data &&
    typeof data === 'object' &&
    typeof data.symbol === 'string' &&
    typeof data.price === 'number' &&
    !isNaN(data.price) &&
    data.price > 0
  );
}

export function validateMFData(data: any): boolean {
  return (
    data &&
    typeof data === 'object' &&
    typeof data.schemeCode === 'string' &&
    typeof data.nav === 'number' &&
    !isNaN(data.nav) &&
    data.nav > 0
  );
}

export function validateIPOData(data: any): boolean {
  return (
    data &&
    typeof data === 'object' &&
    typeof data.companyName === 'string' &&
    data.companyName.length > 0 &&
    typeof data.issueSize === 'number' &&
    data.issueSize >= 0
  );
}

