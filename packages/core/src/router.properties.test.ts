// Property-based tests for Router
import * as fc from 'fast-check';
import { Router } from './router.js';

describe('Router Property Tests', () => {
  // Feature: hauntforge-skeleton, Property 5: Route registration
  // Validates: Requirements 2.1
  test('route registration property', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string().filter(s => s.length > 0 && !s.includes(' ')),
        fc.anything(),
        async (path, expectedResult) => {
          const router = new Router();
          router.route(path, async () => expectedResult);
          const result = await router.resolve(path);
          expect(result).toEqual(expectedResult);
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: hauntforge-skeleton, Property 6: Middleware execution order
  // Validates: Requirements 2.2
  test('middleware execution order property', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string().filter(s => s.length > 0 && !s.includes(' ')),
        fc.array(fc.integer({ min: 1, max: 100 }), { minLength: 1, maxLength: 5 }),
        async (path, middlewareIds) => {
          const router = new Router();
          const executionOrder: number[] = [];

          // Register middleware in order
          for (const id of middlewareIds) {
            router.middleware(async (_context, next) => {
              executionOrder.push(id);
              return next();
            });
          }

          // Register route handler
          router.route(path, async () => {
            executionOrder.push(-1); // Mark handler execution
            return 'result';
          });

          await router.resolve(path);

          // Verify middleware executed in order, then handler
          expect(executionOrder).toEqual([...middlewareIds, -1]);
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: hauntforge-skeleton, Property 7: Route resolution and execution
  // Validates: Requirements 2.3
  test('route resolution and execution property', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string().filter(s => s.length > 0 && !s.includes(' ')),
        fc.anything(),
        async (path, expectedResult) => {
          const router = new Router();
          router.route(path, async () => expectedResult);
          const result = await router.resolve(path);
          expect(result).toEqual(expectedResult);
        }
      ),
      { numRuns: 100 }
    );
  });
});
