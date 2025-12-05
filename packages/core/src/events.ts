// Event Bus - Publish-subscribe event system
export type EventHandler = (data: any) => void | Promise<void>;
export type Unsubscribe = () => void;

export class EventBus {
  private handlers: Map<string, Set<EventHandler>> = new Map();
  private onceHandlers: Map<string, Set<EventHandler>> = new Map();

  async emit(event: string, data?: any): Promise<void> {
    const regularHandlers = this.handlers.get(event);
    const onceHandlers = this.onceHandlers.get(event);

    const allHandlers: EventHandler[] = [];
    if (regularHandlers) allHandlers.push(...regularHandlers);
    if (onceHandlers) allHandlers.push(...onceHandlers);

    // Clear once handlers before execution
    if (onceHandlers) {
      this.onceHandlers.delete(event);
    }

    // Execute all handlers (supports async)
    await Promise.all(allHandlers.map(handler => Promise.resolve(handler(data))));
  }

  on(event: string, handler: EventHandler): Unsubscribe {
    if (!this.handlers.has(event)) {
      this.handlers.set(event, new Set());
    }
    this.handlers.get(event)!.add(handler);

    return () => this.off(event, handler);
  }

  once(event: string, handler: EventHandler): Unsubscribe {
    if (!this.onceHandlers.has(event)) {
      this.onceHandlers.set(event, new Set());
    }
    this.onceHandlers.get(event)!.add(handler);

    return () => {
      const handlers = this.onceHandlers.get(event);
      if (handlers) handlers.delete(handler);
    };
  }

  off(event: string, handler: EventHandler): void {
    const handlers = this.handlers.get(event);
    if (handlers) handlers.delete(handler);
  }
}
