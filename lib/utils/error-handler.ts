// Centralized error handling for production

import { logger } from './logger';

export class AppError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code?: string,
    public isOperational: boolean = true
  ) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400, 'VALIDATION_ERROR', true);
  }
}

export class RateLimitError extends AppError {
  constructor(retryAfter?: number) {
    super('Rate limit exceeded', 429, 'RATE_LIMIT_EXCEEDED', true);
    this.retryAfter = retryAfter;
  }
  retryAfter?: number;
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(`${resource} not found`, 404, 'NOT_FOUND', true);
  }
}

/**
 * Handle API errors consistently
 */
export function handleApiError(error: unknown): {
  statusCode: number;
  message: string;
  code?: string;
} {
  if (error instanceof AppError) {
    logger.error(error.message, error, { code: error.code, statusCode: error.statusCode });
    return {
      statusCode: error.statusCode,
      message: error.message,
      code: error.code,
    };
  }
  
  if (error instanceof Error) {
    logger.error('Unexpected error', error);
    return {
      statusCode: 500,
      message: process.env.NODE_ENV === 'production' 
        ? 'Internal server error' 
        : error.message,
    };
  }
  
  logger.error('Unknown error', new Error(String(error)));
  return {
    statusCode: 500,
    message: 'Internal server error',
  };
}


