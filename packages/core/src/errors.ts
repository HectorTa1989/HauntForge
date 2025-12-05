// Error Handling - Error hierarchy and utilities
export class AppError extends Error {
  constructor(message: string, public code: string, public statusCode: number = 500, public meta?: any) {
    super(message);
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, meta?: any) {
    super(message, 'VALIDATION_ERROR', 400, meta);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id: string) {
    super(`${resource} not found: ${id}`, 'NOT_FOUND', 404);
    this.name = 'NotFoundError';
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(message, 'UNAUTHORIZED', 401);
    this.name = 'UnauthorizedError';
  }
}

export interface ErrorResponse {
  error: { code: string; message: string; statusCode: number; meta?: any };
}

export function handleError(error: Error, context?: any): ErrorResponse {
  if (error instanceof AppError) {
    return { error: { code: error.code, message: error.message, statusCode: error.statusCode, ...(error.meta && { meta: error.meta }) } };
  }
  return { error: { code: 'INTERNAL_ERROR', message: error.message, statusCode: 500, ...(context && { meta: context }) } };
}
