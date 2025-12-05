// Simple verification script to test logger and errors without jest
import { ConsoleLogger, LogLevel } from './logger.js';
import {
  AppError,
  ValidationError,
  NotFoundError,
  UnauthorizedError,
  handleError
} from './errors.js';

console.log('=== Verifying Logger Implementation ===\n');

// Test 1: Logger creates structured output
console.log('Test 1: Logger structured output');
const logs: string[] = [];
const originalLog = console.log;
console.log = (message: string) => {
  logs.push(message);
};

const logger = new ConsoleLogger(LogLevel.DEBUG);
logger.info('Test message', { userId: 123 });

console.log = originalLog;

if (logs.length === 1) {
  const parsed = JSON.parse(logs[0]);
  if (parsed.timestamp && parsed.level === 'INFO' && parsed.message === 'Test message' && parsed.meta.userId === 123) {
    console.log('✓ Logger produces structured output with timestamp, level, message, and meta');
  } else {
    console.log('✗ Logger output structure is incorrect');
    console.log('  Parsed:', parsed);
  }
} else {
  console.log('✗ Logger did not produce exactly one log entry');
}

// Test 2: Log level filtering
console.log('\nTest 2: Log level filtering');
logs.length = 0;
console.log = (message: string) => {
  logs.push(message);
};

const warnLogger = new ConsoleLogger(LogLevel.WARN);
warnLogger.debug('debug');
warnLogger.info('info');
warnLogger.warn('warn');
warnLogger.error('error');

console.log = originalLog;

if (logs.length === 2) {
  const parsed1 = JSON.parse(logs[0]);
  const parsed2 = JSON.parse(logs[1]);
  if (parsed1.level === 'WARN' && parsed2.level === 'ERROR') {
    console.log('✓ Log level filtering works correctly');
  } else {
    console.log('✗ Log level filtering failed');
  }
} else {
  console.log('✗ Expected 2 log entries, got', logs.length);
}

console.log('\n=== Verifying Error Handling Implementation ===\n');

// Test 3: AppError
console.log('Test 3: AppError');
const appError = new AppError('Test error', 'TEST_ERROR', 500, { detail: 'test' });
if (appError.message === 'Test error' && 
    appError.code === 'TEST_ERROR' && 
    appError.statusCode === 500 && 
    appError.meta.detail === 'test' &&
    appError.name === 'AppError') {
  console.log('✓ AppError creates error with correct properties');
} else {
  console.log('✗ AppError properties are incorrect');
}

// Test 4: ValidationError
console.log('\nTest 4: ValidationError');
const validationError = new ValidationError('Invalid input', { field: 'email' });
if (validationError.code === 'VALIDATION_ERROR' && 
    validationError.statusCode === 400 &&
    validationError.name === 'ValidationError') {
  console.log('✓ ValidationError has correct defaults');
} else {
  console.log('✗ ValidationError defaults are incorrect');
}

// Test 5: NotFoundError
console.log('\nTest 5: NotFoundError');
const notFoundError = new NotFoundError('User', '123');
if (notFoundError.message === 'User not found: 123' && 
    notFoundError.code === 'NOT_FOUND' && 
    notFoundError.statusCode === 404) {
  console.log('✓ NotFoundError formats message correctly');
} else {
  console.log('✗ NotFoundError formatting is incorrect');
}

// Test 6: UnauthorizedError
console.log('\nTest 6: UnauthorizedError');
const unauthorizedError = new UnauthorizedError();
if (unauthorizedError.message === 'Unauthorized' && 
    unauthorizedError.code === 'UNAUTHORIZED' && 
    unauthorizedError.statusCode === 401) {
  console.log('✓ UnauthorizedError has correct defaults');
} else {
  console.log('✗ UnauthorizedError defaults are incorrect');
}

// Test 7: handleError with AppError
console.log('\nTest 7: handleError with AppError');
const response1 = handleError(validationError);
if (response1.error.code === 'VALIDATION_ERROR' && 
    response1.error.statusCode === 400) {
  console.log('✓ handleError converts AppError to ErrorResponse');
} else {
  console.log('✗ handleError conversion failed');
}

// Test 8: handleError with generic Error
console.log('\nTest 8: handleError with generic Error');
const genericError = new Error('Something went wrong');
const response2 = handleError(genericError, { requestId: '123' });
if (response2.error.code === 'INTERNAL_ERROR' && 
    response2.error.statusCode === 500 &&
    response2.error.meta.requestId === '123') {
  console.log('✓ handleError converts generic Error to ErrorResponse');
} else {
  console.log('✗ handleError generic error conversion failed');
}

console.log('\n=== All Verifications Complete ===');
