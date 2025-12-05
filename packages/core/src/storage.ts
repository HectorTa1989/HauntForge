// Storage Abstraction - Unified interface for data persistence
export interface Filter {
  [key: string]: any;
}

export interface StorageAdapter {
  get(key: string): Promise<any>;
  set(key: string, value: any): Promise<void>;
  delete(key: string): Promise<void>;
  query(filter: Filter): Promise<any[]>;
  close(): Promise<void>;
}

export class MemoryAdapter implements StorageAdapter {
  private data: Map<string, any> = new Map();

  async get(key: string): Promise<any> {
    return this.data.get(key);
  }

  async set(key: string, value: any): Promise<void> {
    this.data.set(key, value);
  }

  async delete(key: string): Promise<void> {
    this.data.delete(key);
  }

  async query(filter: Filter): Promise<any[]> {
    const results: any[] = [];
    for (const [, value] of this.data.entries()) {
      if (Object.entries(filter).every(([k, v]) => value[k] === v)) {
        results.push(value);
      }
    }
    return results;
  }

  async close(): Promise<void> {
    this.data.clear();
  }
}

export class Storage implements StorageAdapter {
  constructor(private adapter: StorageAdapter) {}

  async get(key: string): Promise<any> {
    return this.adapter.get(key);
  }

  async set(key: string, value: any): Promise<void> {
    return this.adapter.set(key, value);
  }

  async delete(key: string): Promise<void> {
    return this.adapter.delete(key);
  }

  async query(filter: Filter): Promise<any[]> {
    return this.adapter.query(filter);
  }

  async close(): Promise<void> {
    return this.adapter.close();
  }
}
