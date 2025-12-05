// Property-based tests for Logger
import * as fc from 'fast-check';
import { ConsoleLogger, LogLevel, LogEntry } from './logger.js';

describe('Logger Properties', () => {
  // Feature: hauntforge-skeleton, Property 33: Structured logging
  // Validates: Requirements 13.3
  test('structured logging property - all log messages produce structured output', async () => {
    // Capture console.log output
    const logs: string[] = [];
    const originalLog = console.log;
    console.log = (message: string) => {
      logs.push(message);
    };

    try {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom(LogLevel.DEBUG, LogLevel.INFO, LogLevel.WARN, LogLevel.ERROR),
          fc.string({ minLength: 1 }),
          fc.option(fc.anything(), { nil: undefined }),
          async (level, message, meta) => {
            logs.length = 0; // Clear logs
            const logger = new ConsoleLogger(LogLevel.DEBUG);

            // Call the appropriate log method
            switch (level) {
              case LogLevel.DEBUG:
                logger.debug(message, meta);
                break;
              case LogLevel.INFO:
                logger.info(message, meta);
                break;
              case LogLevel.WARN:
                logger.warn(message, meta);
                break;
              case LogLevel.ERROR:
                logger.error(message, meta);
                break;
            }

            // Verify structured output
            expect(logs.length).toBe(1);
            const parsed = JSON.parse(logs[0]) as LogEntry & { level: string };

            // Must have timestamp
            expect(parsed.timestamp).toBeDefined();
            expect(typeof parsed.timestamp).toBe('number');
            expect(parsed.timestamp).toBeGreaterThan(0);

            // Must have severity level
            expect(parsed.level).toBeDefined();
            expect(parsed.level).toBe(LogLevel[level]);

            // Must have message
            expect(parsed.message).toBeDefined();
            expect(parsed.message).toBe(message);

            // Must include metadata if provided
            if (meta !== undefined) {
              expect(parsed.meta).toBeDefined();
              expect(parsed.meta).toEqual(meta);
            }
          }
        ),
        { numRuns: 100 }
      );
    } finally {
      console.log = originalLog;
    }
  });

  test('log level filtering works correctly', () => {
    const logs: string[] = [];
    const originalLog = console.log;
    console.log = (message: string) => {
      logs.push(message);
    };

    try {
      const logger = new ConsoleLogger(LogLevel.WARN);

      logger.debug('debug message');
      logger.info('info message');
      logger.warn('warn message');
      logger.error('error message');

      // Only WARN and ERROR should be logged
      expect(logs.length).toBe(2);
      
      const parsed1 = JSON.parse(logs[0]);
      expect(parsed1.level).toBe('WARN');
      
      const parsed2 = JSON.parse(logs[1]);
      expect(parsed2.level).toBe('ERROR');
    } finally {
      console.log = originalLog;
    }
  });
});
