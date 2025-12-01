// Environment variable validation

export function validateEnv(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  // OpenAI API key is optional (only needed for AI insights)
  const openaiKey = process.env.OPENAI_API_KEY;
  if (!openaiKey) {
    console.warn('OPENAI_API_KEY not set - AI insights will be disabled');
  }
  
  // Check Node environment
  const nodeEnv = process.env.NODE_ENV;
  if (!nodeEnv) {
    console.warn('NODE_ENV not set - defaulting to development');
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Get environment variable with fallback
 */
export function getEnv(key: string, fallback?: string): string {
  const value = process.env[key];
  if (!value && !fallback) {
    throw new Error(`Environment variable ${key} is required but not set`);
  }
  return value || fallback || '';
}

/**
 * Check if running in production
 */
export function isProduction(): boolean {
  return process.env.NODE_ENV === 'production';
}

/**
 * Check if running in development
 */
export function isDevelopment(): boolean {
  return process.env.NODE_ENV === 'development' || !process.env.NODE_ENV;
}



