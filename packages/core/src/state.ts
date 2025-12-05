// State Manager - Redux-inspired state management
export type Action = {
  type: string;
  payload?: any;
};

export type Reducer = (state: any, action: Action) => any;
export type Listener = (state: any) => void;
export type Unsubscribe = () => void;

export class StateManager {
  private state: any;
  private reducers: Map<string, Reducer> = new Map();
  private listeners: Set<Listener> = new Set();

  constructor(initialState: any = {}) {
    this.state = initialState;
  }

  getState(): any {
    return this.state;
  }

  dispatch(action: Action): void {
    const reducer = this.reducers.get(action.type);
    if (reducer) {
      this.state = reducer(this.state, action);
      this.notifyListeners();
    }
  }

  subscribe(listener: Listener): Unsubscribe {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  registerReducer(actionType: string, reducer: Reducer): void {
    this.reducers.set(actionType, reducer);
  }

  private notifyListeners(): void {
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }
}
