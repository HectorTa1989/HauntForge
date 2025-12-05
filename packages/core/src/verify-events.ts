// Simple verification script to test EventBus without jest
import { EventBus } from './events.js';

console.log('=== Verifying EventBus Implementation ===\n');

// Test 1: Event delivery to all handlers
console.log('Test 1: Event delivery to all handlers');
(async () => {
  const bus = new EventBus();
  const invocations: number[] = [];

  bus.on('test', (data) => invocations.push(data));
  bus.on('test', (data) => invocations.push(data * 2));
  bus.on('test', (data) => invocations.push(data * 3));

  await bus.emit('test', 5);

  if (invocations.length === 3 && invocations.includes(5) && invocations.includes(10) && invocations.includes(15)) {
    console.log('✓ All handlers received the event');
  } else {
    console.log('✗ Not all handlers were invoked');
    console.log('  Invocations:', invocations);
  }

  // Test 2: Once handler behavior
  console.log('\nTest 2: Once handler behavior');
  const bus2 = new EventBus();
  let count = 0;

  bus2.once('test', () => count++);

  await bus2.emit('test');
  await bus2.emit('test');
  await bus2.emit('test');

  if (count === 1) {
    console.log('✓ Once handler invoked exactly once');
  } else {
    console.log('✗ Once handler invoked', count, 'times (expected 1)');
  }

  // Test 3: Unsubscribe prevents invocation
  console.log('\nTest 3: Unsubscribe prevents invocation');
  const bus3 = new EventBus();
  let count2 = 0;

  const unsubscribe = bus3.on('test', () => count2++);

  await bus3.emit('test');
  if (count2 !== 1) {
    console.log('✗ Handler not invoked before unsubscribe');
  }

  unsubscribe();
  await bus3.emit('test');

  if (count2 === 1) {
    console.log('✓ Unsubscribe prevents further invocations');
  } else {
    console.log('✗ Handler invoked', count2, 'times after unsubscribe (expected 1)');
  }

  // Test 4: Async handlers
  console.log('\nTest 4: Async handlers');
  const bus4 = new EventBus();
  const results: number[] = [];

  bus4.on('test', async (data) => {
    await new Promise(resolve => setTimeout(resolve, 10));
    results.push(data);
  });

  bus4.on('test', async (data) => {
    await new Promise(resolve => setTimeout(resolve, 5));
    results.push(data * 2);
  });

  await bus4.emit('test', 7);

  if (results.length === 2 && results.includes(7) && results.includes(14)) {
    console.log('✓ Async handlers work correctly');
  } else {
    console.log('✗ Async handlers failed');
    console.log('  Results:', results);
  }

  // Test 5: Off method
  console.log('\nTest 5: Off method');
  const bus5 = new EventBus();
  let count3 = 0;

  const handler = () => count3++;
  bus5.on('test', handler);

  await bus5.emit('test');
  if (count3 !== 1) {
    console.log('✗ Handler not invoked before off');
  }

  bus5.off('test', handler);
  await bus5.emit('test');

  if (count3 === 1) {
    console.log('✓ Off method removes handler');
  } else {
    console.log('✗ Handler invoked', count3, 'times after off (expected 1)');
  }

  // Test 6: Multiple events
  console.log('\nTest 6: Multiple events');
  const bus6 = new EventBus();
  let event1Count = 0;
  let event2Count = 0;

  bus6.on('event1', () => event1Count++);
  bus6.on('event2', () => event2Count++);

  await bus6.emit('event1');
  await bus6.emit('event2');
  await bus6.emit('event1');

  if (event1Count === 2 && event2Count === 1) {
    console.log('✓ Multiple events work independently');
  } else {
    console.log('✗ Multiple events failed');
    console.log('  event1Count:', event1Count, 'event2Count:', event2Count);
  }

  console.log('\n=== All Verifications Complete ===');
})();
