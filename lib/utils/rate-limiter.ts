// Rate limiting utility to prevent API quota exhaustion

interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

class RateLimiter {
  private requests = new Map<string, number[]>();
  
  /**
   * Check if request is allowed
   */
  isAllowed(key: string, config: RateLimitConfig): boolean {
    const now = Date.now();
    const windowStart = now - config.windowMs;
    
    // Get existing requests for this key
    let requestTimes = this.requests.get(key) || [];
    
    // Filter out requests outside the window
    requestTimes = requestTimes.filter(time => time > windowStart);
    
    // Check if under limit
    if (requestTimes.length >= config.maxRequests) {
      return false;
    }
    
    // Add current request
    requestTimes.push(now);
    this.requests.set(key, requestTimes);
    
    return true;
  }
  
  /**
   * Get time until next request is allowed
   */
  getTimeUntilNext(key: string, config: RateLimitConfig): number {
    const now = Date.now();
    const windowStart = now - config.windowMs;
    
    const requestTimes = this.requests.get(key) || [];
    const recentRequests = requestTimes.filter(time => time > windowStart);
    
    if (recentRequests.length < config.maxRequests) {
      return 0;
    }
    
    // Find oldest request in window
    const oldestRequest = Math.min(...recentRequests);
    return oldestRequest + config.windowMs - now;
  }
  
  /**
   * Clear old entries
   */
  cleanup(): void {
    const now = Date.now();
    for (const [key, requestTimes] of this.requests.entries()) {
      const recentRequests = requestTimes.filter(time => time > now - 60000); // Keep last minute
      if (recentRequests.length === 0) {
        this.requests.delete(key);
      } else {
        this.requests.set(key, recentRequests);
      }
    }
  }
}

// Global rate limiter instance
const rateLimiter = new RateLimiter();

// Cleanup every minute
if (typeof setInterval !== 'undefined') {
  setInterval(() => rateLimiter.cleanup(), 60 * 1000);
}

/**
 * Rate limit configuration for different APIs
 */
export const RATE_LIMITS = {
  NSE: { maxRequests: 10, windowMs: 60000 }, // 10 requests per minute
  BSE: { maxRequests: 10, windowMs: 60000 },
  MONEYCONTROL: { maxRequests: 20, windowMs: 60000 }, // 20 requests per minute
  MFAPI: { maxRequests: 30, windowMs: 60000 }, // 30 requests per minute
  YAHOO_FINANCE: { maxRequests: 50, windowMs: 60000 }, // 50 requests per minute
  OPENAI: { maxRequests: 60, windowMs: 60000 }, // 60 requests per minute
} as const;

/**
 * Check if request is rate limited
 */
export function checkRateLimit(
  key: string,
  config: RateLimitConfig
): { allowed: boolean; retryAfter?: number } {
  const allowed = rateLimiter.isAllowed(key, config);
  
  if (!allowed) {
    const retryAfter = rateLimiter.getTimeUntilNext(key, config);
    return { allowed: false, retryAfter };
  }
  
  return { allowed: true };
}

export { rateLimiter };


