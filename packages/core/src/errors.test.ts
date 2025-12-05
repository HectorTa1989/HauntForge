// Unit tests for Error Handling
import {
  AppError,
  ValidationError,
  NotFoundError,
  UnauthorizedError,
  handleError
} from './errors.js';

describe('Error Handling', () => {
  test('AppError creates error with correct properties', () => {
    const error = new AppError('Test error', 'TEST_ERROR', 500, { detail: 'test' });
    
    expect(error.message).toBe('Test error');
    expect(error.code).toBe('TEST_ERROR');
    expect(error.statusCode).toBe(500);
    expect(error.meta).toEqual({ detail: 'test' });
    expect(error.name).toBe('AppError');
  });

  test('ValidationError has correct defaults', () => {
    const error = new ValidationError('Invalid input', { field: 'email' });
    
    expect(error.message).toBe('Invalid input');
    expect(error.code).toBe('VALIDATION_ERROR');
    expect(error.statusCode).toBe(400);
    expect(error.meta).toEqual({ field: 'email' });
    expect(error.name).toBe('ValidationError');
  });

  test('NotFoundError formats message correctly', () => {
    const error = new NotFoundError('User', '123');
    
    expect(error.message).toBe('User not found: 123');
    expect(error.code).toBe('NOT_FOUND');
    expect(error.statusCode).toBe(404);
    expect(error.name).toBe('NotFoundError');
  });

  test('UnauthorizedError has correct defaults', () => {
    const error = new UnauthorizedError();
    
    expect(error.message).toBe('Unauthorized');
    expect(error.code).toBe('UNAUTHORIZED');
    expect(error.statusCode).toBe(401);
    expect(error.name).toBe('UnauthorizedError');
  });

  test('UnauthorizedError accepts custom message', () => {
    const error = new UnauthorizedError('Invalid token');
    
    expect(error.message).toBe('Invalid token');
  });

  test('handleError converts AppError to ErrorResponse', () => {
    const error = new ValidationError('Invalid email', { field: 'email' });
    const response = handleError(error);
    
    expect(response.error.code).toBe('VALIDATION_ERROR');
    expect(response.error.message).toBe('Invalid email');
    expect(response.error.statusCode).toBe(400);
    expect(response.error.meta).toEqual({ field: 'email' });
  });

  test('handleError converts generic Error to ErrorResponse', () => {
    const error = new Error('Something went wrong');
    const response = handleError(error, { requestId: '123' });
    
    expect(response.error.code).toBe('INTERNAL_ERROR');
    expect(response.error.message).toBe('Something went wrong');
    expect(response.error.statusCode).toBe(500);
    expect(response.error.meta).toEqual({ requestId: '123' });
  });

  test('handleError omits meta when not provided', () => {
    const error = new AppError('Test', 'TEST', 500);
    const response = handleError(error);
    
    expect(response.error.meta).toBeUndefined();
  });
});
