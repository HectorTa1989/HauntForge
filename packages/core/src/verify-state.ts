// Manual verification script for StateManager
// Run with: node --experimental-vm-modules --loader ts-node/esm packages/core/src/verify-state.ts
// Or compile first and run: node packages/core/dist/verify-state.js

import { StateManager } from './state.js';

console.log('=== StateManager Verification Tests ===\n');

// Test 1: State retrieval
console.log('Test 1: State retrieval');
const initialState = { count: 0, user: 'test' };
const sm1 = new StateManager(initialState);
const retrieved = sm1.getState();
console.log('Initial state:', initialState);
console.log('Retrieved state:', retrieved);
console.log('Match:', JSON.stringify(retrieved) === JSON.stringify(initialState) ? '✓' : '✗');
console.log();

// Test 2: State updates via actions
console.log('Test 2: State updates via actions');
const sm2 = new StateManager({ count: 0 });
sm2.registerReducer('INCREMENT', (state, action) => ({
  ...state,
  count: state.count + (action.payload || 1)
}));
console.log('Initial state:', sm2.getState());
sm2.dispatch({ type: 'INCREMENT', payload: 5 });
console.log('After INCREMENT by 5:', sm2.getState());
console.log('Count is 5:', sm2.getState().count === 5 ? '✓' : '✗');
console.log();

// Test 3: Listener notification
console.log('Test 3: Listener notification');
const sm3 = new StateManager({ value: 0 });
let notificationCount = 0;
let lastNotifiedState: any = null;

sm3.subscribe((state) => {
  notificationCount++;
  lastNotifiedState = state;
});

sm3.registerReducer('SET', (state, action) => ({ value: action.payload }));
sm3.dispatch({ type: 'SET', payload: 42 });

console.log('Notification count:', notificationCount);
console.log('Last notified state:', lastNotifiedState);
console.log('Listener was notified:', notificationCount === 1 ? '✓' : '✗');
console.log('Correct state received:', lastNotifiedState?.value === 42 ? '✓' : '✗');
console.log();

// Test 4: Multiple listeners
console.log('Test 4: Multiple listeners');
const sm4 = new StateManager({ x: 0 });
const notifications: number[] = [];

sm4.subscribe((state) => notifications.push(1));
sm4.subscribe((state) => notifications.push(2));
sm4.subscribe((state) => notifications.push(3));

sm4.registerReducer('UPDATE', (state, action) => ({ x: action.payload }));
sm4.dispatch({ type: 'UPDATE', payload: 100 });

console.log('Notifications received:', notifications);
console.log('All 3 listeners notified:', notifications.length === 3 ? '✓' : '✗');
console.log();

// Test 5: Unsubscribe functionality
console.log('Test 5: Unsubscribe functionality');
const sm5 = new StateManager({ n: 0 });
let count = 0;

const unsubscribe = sm5.subscribe(() => {
  count++;
});

sm5.registerReducer('CHANGE', (state, action) => ({ n: action.payload }));

sm5.dispatch({ type: 'CHANGE', payload: 1 });
console.log('After first dispatch, count:', count);

unsubscribe();

sm5.dispatch({ type: 'CHANGE', payload: 2 });
console.log('After unsubscribe and second dispatch, count:', count);
console.log('Unsubscribe worked:', count === 1 ? '✓' : '✗');
console.log();

// Test 6: Action without registered reducer
console.log('Test 6: Action without registered reducer');
const sm6 = new StateManager({ data: 'original' });
let notified = false;
sm6.subscribe(() => { notified = true; });

sm6.dispatch({ type: 'UNKNOWN_ACTION', payload: 'new' });
console.log('State unchanged:', sm6.getState().data === 'original' ? '✓' : '✗');
console.log('Listener not notified:', !notified ? '✓' : '✗');
console.log();

// Test 7: Complex state updates
console.log('Test 7: Complex state updates');
const sm7 = new StateManager({
  users: [],
  counter: 0
});

sm7.registerReducer('ADD_USER', (state, action) => ({
  ...state,
  users: [...state.users, action.payload],
  counter: state.counter + 1
}));

sm7.dispatch({ type: 'ADD_USER', payload: { id: 1, name: 'Alice' } });
sm7.dispatch({ type: 'ADD_USER', payload: { id: 2, name: 'Bob' } });

const finalState = sm7.getState();
console.log('Final state:', finalState);
console.log('Two users added:', finalState.users.length === 2 ? '✓' : '✗');
console.log('Counter updated:', finalState.counter === 2 ? '✓' : '✗');
console.log();

console.log('=== All Verification Tests Complete ===');
