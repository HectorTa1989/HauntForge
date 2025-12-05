// Property-based tests for StateManager
import * as fc from 'fast-check';
import { StateManager } from './state.js';

describe('StateManager Properties', () => {
  // Feature: hauntforge-skeleton, Property 8: State retrieval
  // Validates: Requirements 3.1
  test('state retrieval property', () => {
    fc.assert(
      fc.property(
        fc.anything(), // initial state
        (initialState) => {
          const stateManager = new StateManager(initialState);
          const retrievedState = stateManager.getState();
          
          // getState should return the current state without modification
          expect(retrievedState).toEqual(initialState);
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: hauntforge-skeleton, Property 9: State updates via actions
  // Validates: Requirements 3.2
  test('state updates via actions property', () => {
    fc.assert(
      fc.property(
        fc.anything(), // initial state
        fc.string({ minLength: 1 }), // action type
        fc.anything(), // new state value
        (initialState, actionType, newStateValue) => {
          const stateManager = new StateManager(initialState);
          
          // Register a reducer that replaces state with action payload
          stateManager.registerReducer(actionType, (state, action) => action.payload);
          
          // Dispatch action
          stateManager.dispatch({ type: actionType, payload: newStateValue });
          
          // State should be updated according to reducer logic
          expect(stateManager.getState()).toEqual(newStateValue);
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: hauntforge-skeleton, Property 10: Listener notification
  // Validates: Requirements 3.3
  test('listener notification property', () => {
    fc.assert(
      fc.property(
        fc.anything(), // initial state
        fc.string({ minLength: 1 }), // action type
        fc.anything(), // new state value
        fc.integer({ min: 1, max: 10 }), // number of listeners
        (initialState, actionType, newStateValue, listenerCount) => {
          const stateManager = new StateManager(initialState);
          const notifications: any[] = [];
          
          // Register multiple listeners
          for (let i = 0; i < listenerCount; i++) {
            stateManager.subscribe((state) => {
              notifications.push({ listenerId: i, state });
            });
          }
          
          // Register reducer and dispatch action
          stateManager.registerReducer(actionType, (state, action) => action.payload);
          stateManager.dispatch({ type: actionType, payload: newStateValue });
          
          // All listeners should be notified
          expect(notifications.length).toBe(listenerCount);
          
          // All listeners should receive the new state
          for (const notification of notifications) {
            expect(notification.state).toEqual(newStateValue);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: hauntforge-skeleton, Property 11: Unsubscribe functionality
  // Validates: Requirements 3.4
  test('unsubscribe functionality property', () => {
    fc.assert(
      fc.property(
        fc.anything(), // initial state
        fc.string({ minLength: 1 }), // action type
        fc.anything(), // first state value
        fc.anything(), // second state value
        (initialState, actionType, firstValue, secondValue) => {
          const stateManager = new StateManager(initialState);
          let notificationCount = 0;
          
          // Register listener and get unsubscribe function
          const unsubscribe = stateManager.subscribe(() => {
            notificationCount++;
          });
          
          // Register reducer
          stateManager.registerReducer(actionType, (state, action) => action.payload);
          
          // Dispatch first action - should notify listener
          stateManager.dispatch({ type: actionType, payload: firstValue });
          expect(notificationCount).toBe(1);
          
          // Unsubscribe
          unsubscribe();
          
          // Dispatch second action - should NOT notify listener
          stateManager.dispatch({ type: actionType, payload: secondValue });
          expect(notificationCount).toBe(1); // Still 1, not 2
        }
      ),
      { numRuns: 100 }
    );
  });
});
