// Property-based tests for EventBus
import * as fc from 'fast-check';
import { EventBus } from './events.js';

describe('EventBus Properties', () => {
  // Feature: hauntforge-skeleton, Property 12: Event delivery to all handlers
  // Validates: Requirements 4.1
  test('event delivery to all handlers property', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1 }), // event name
        fc.integer({ min: 1, max: 10 }), // number of handlers
        fc.anything(), // event data
        async (eventName, handlerCount, eventData) => {
          const bus = new EventBus();
          const invocations: any[] = [];

          // Register multiple handlers
          for (let i = 0; i < handlerCount; i++) {
            bus.on(eventName, (data) => {
              invocations.push({ handlerId: i, data });
            });
          }

          // Emit event
          await bus.emit(eventName, eventData);

          // All handlers should have been invoked
          expect(invocations.length).toBe(handlerCount);

          // All handlers should receive the same data
          for (const invocation of invocations) {
            expect(invocation.data).toEqual(eventData);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: hauntforge-skeleton, Property 13: Once handler behavior
  // Validates: Requirements 4.3
  test('once handler behavior property', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1 }), // event name
        fc.anything(), // event data
        async (eventName, eventData) => {
          const bus = new EventBus();
          let invocationCount = 0;

          // Register a once handler
          bus.once(eventName, () => {
            invocationCount++;
          });

          // Emit event multiple times
          await bus.emit(eventName, eventData);
          await bus.emit(eventName, eventData);
          await bus.emit(eventName, eventData);

          // Handler should only be invoked once
          expect(invocationCount).toBe(1);
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: hauntforge-skeleton, Property 14: Unsubscribe prevents invocation
  // Validates: Requirements 4.4
  test('unsubscribe prevents invocation property', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1 }), // event name
        fc.anything(), // event data
        async (eventName, eventData) => {
          const bus = new EventBus();
          let invocationCount = 0;

          // Register handler and get unsubscribe function
          const unsubscribe = bus.on(eventName, () => {
            invocationCount++;
          });

          // Emit event - should invoke handler
          await bus.emit(eventName, eventData);
          expect(invocationCount).toBe(1);

          // Unsubscribe
          unsubscribe();

          // Emit event again - should NOT invoke handler
          await bus.emit(eventName, eventData);
          expect(invocationCount).toBe(1); // Still 1, not 2
        }
      ),
      { numRuns: 100 }
    );
  });

  // Additional test: async handlers are supported
  test('async event handlers are supported', async () => {
    const bus = new EventBus();
    const results: number[] = [];

    bus.on('test', async (data) => {
      await new Promise(resolve => setTimeout(resolve, 10));
      results.push(data);
    });

    bus.on('test', async (data) => {
      await new Promise(resolve => setTimeout(resolve, 5));
      results.push(data * 2);
    });

    await bus.emit('test', 5);

    expect(results).toContain(5);
    expect(results).toContain(10);
    expect(results.length).toBe(2);
  });

  // Additional test: off method works correctly
  test('off method removes handler', async () => {
    const bus = new EventBus();
    let count = 0;

    const handler = () => {
      count++;
    };

    bus.on('test', handler);
    await bus.emit('test');
    expect(count).toBe(1);

    bus.off('test', handler);
    await bus.emit('test');
    expect(count).toBe(1); // Still 1, not 2
  });
});
