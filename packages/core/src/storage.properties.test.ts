// Property-based tests for Storage
import * as fc from 'fast-check';
import { Storage, MemoryAdapter } from './storage.js';

describe('Storage Properties', () => {
  // Feature: hauntforge-skeleton, Property 15: Storage round-trip
  // Validates: Requirements 5.1, 5.2
  test('storage round-trip property', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1 }), // key
        fc.anything(), // value
        async (key, value) => {
          const storage = new Storage(new MemoryAdapter());
          
          // Set value
          await storage.set(key, value);
          
          // Get value back
          const retrieved = await storage.get(key);
          
          // Retrieved value should equal original value
          expect(retrieved).toEqual(value);
          
          await storage.close();
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: hauntforge-skeleton, Property 16: Delete removes data
  // Validates: Requirements 5.3
  test('delete removes data property', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1 }), // key
        fc.anything(), // value
        async (key, value) => {
          const storage = new Storage(new MemoryAdapter());
          
          // Set value
          await storage.set(key, value);
          
          // Verify it exists
          const beforeDelete = await storage.get(key);
          expect(beforeDelete).toEqual(value);
          
          // Delete value
          await storage.delete(key);
          
          // Get should return undefined
          const afterDelete = await storage.get(key);
          expect(afterDelete).toBeUndefined();
          
          await storage.close();
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: hauntforge-skeleton, Property 17: Query returns matching records
  // Validates: Requirements 5.4
  test('query returns matching records property', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(
          fc.record({
            id: fc.string({ minLength: 1 }),
            type: fc.constantFrom('user', 'admin', 'guest'),
            age: fc.integer({ min: 0, max: 100 }),
            active: fc.boolean()
          }),
          { minLength: 1, maxLength: 20 }
        ),
        fc.constantFrom('user', 'admin', 'guest'), // filter type
        async (records, filterType) => {
          const storage = new Storage(new MemoryAdapter());
          
          // Store all records
          for (const record of records) {
            await storage.set(record.id, record);
          }
          
          // Query for records matching filter
          const filter = { type: filterType };
          const results = await storage.query(filter);
          
          // All results should match the filter
          for (const result of results) {
            expect(result.type).toBe(filterType);
          }
          
          // All matching records should be in results
          const expectedMatches = records.filter(r => r.type === filterType);
          expect(results.length).toBe(expectedMatches.length);
          
          await storage.close();
        }
      ),
      { numRuns: 100 }
    );
  });
});
