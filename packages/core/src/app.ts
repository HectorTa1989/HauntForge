// Application Bootstrap - Main orchestrator for HauntForge apps
import { Router } from './router.js';
import { StateManager } from './state.js';
import { EventBus } from './events.js';
import { Storage, MemoryAdapter } from './storage.js';
import { Logger, ConsoleLogger } from './logger.js';
import { Plugin } from './plugin.interface.js';

export interface AppConfig { name: string; type: string; plugins?: Plugin[]; storage?: any; logger?: Logger; }

export class HauntForgeApp {
  private config: AppConfig;
  private plugins: Map<string, Plugin> = new Map();
  public router: Router = new Router();
  public state: StateManager = new StateManager({ status: 'initializing', plugins: [], startTime: 0, metadata: {} });
  public events: EventBus = new EventBus();
  public storage: Storage;
  public logger: Logger;

  constructor(config: AppConfig) {
    this.config = config;
    this.storage = new Storage(config.storage || new MemoryAdapter());
    this.logger = config.logger || new ConsoleLogger();
    if (config.plugins) config.plugins.forEach(p => this.use(p));
  }

  async use(plugin: Plugin): Promise<void> {
    if (this.plugins.has(plugin.name)) throw new Error(`Plugin ${plugin.name} is already registered`);
    try {
      await plugin.install(this);
      this.plugins.set(plugin.name, plugin);
      this.logger.info(`Plugin installed: ${plugin.name}`);
    } catch (error) {
      throw new Error(`Failed to install plugin ${plugin.name}: ${(error as Error).message}`);
    }
  }

  async start(): Promise<void> {
    this.state.dispatch({ type: 'APP_START', payload: { status: 'running', startTime: Date.now() } });
    this.logger.info(`${this.config.name} started`);
    await this.events.emit('app:start', { name: this.config.name });
  }

  async stop(): Promise<void> {
    await this.events.emit('app:stop', { name: this.config.name });
    for (const plugin of this.plugins.values()) {
      if (plugin.uninstall) await plugin.uninstall(this);
    }
    await this.storage.close();
    this.logger.info(`${this.config.name} stopped`);
  }
}
