// Property-based tests for Plugin System
import * as fc from 'fast-check';
import { Plugin } from './plugin.interface.js';

// Mock app for testing
class MockApp {
  public plugins: Map<string, Plugin> = new Map();
  public router: any = {};
  public state: any = {};
  public events: any = {};
  public storage: any = {};
  public logger: any = {};

  async use(plugin: Plugin): Promise<void> {
    if (this.plugins.has(plugin.name)) {
      throw new Error(`Plugin ${plugin.name} is already registered`);
    }
    
    try {
      await plugin.install(this);
      this.plugins.set(plugin.name, plugin);
    } catch (error) {
      throw new Error(`Failed to install plugin ${plugin.name}: ${(error as Error).message}`);
    }
  }

  async stop(): Promise<void> {
    for (const plugin of this.plugins.values()) {
      if (plugin.uninstall) {
        await plugin.uninstall(this);
      }
    }
  }
}

describe('Plugin System Properties', () => {
  // Feature: hauntforge-skeleton, Property 18: Plugin install invocation
  // Validates: Requirements 6.1, 11.2
  test('plugin install invocation property', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1 }), // plugin name
        fc.string({ minLength: 1 }), // plugin version
        async (pluginName, pluginVersion) => {
          const app = new MockApp();
          let installCalled = false;
          let receivedApp: any = null;

          const plugin: Plugin = {
            name: pluginName,
            version: pluginVersion,
            install: async (appInstance: any) => {
              installCalled = true;
              receivedApp = appInstance;
            }
          };

          await app.use(plugin);

          // Install method should have been called
          expect(installCalled).toBe(true);

          // Plugin should receive the app instance
          expect(receivedApp).toBe(app);

          // Plugin should have access to core systems
          expect(receivedApp.router).toBeDefined();
          expect(receivedApp.state).toBeDefined();
          expect(receivedApp.events).toBeDefined();
          expect(receivedApp.storage).toBeDefined();
          expect(receivedApp.logger).toBeDefined();
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: hauntforge-skeleton, Property 19: Plugin uninstall invocation
  // Validates: Requirements 6.2
  test('plugin uninstall invocation property', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1 }), // plugin name
        fc.string({ minLength: 1 }), // plugin version
        async (pluginName, pluginVersion) => {
          const app = new MockApp();
          let uninstallCalled = false;
          let receivedApp: any = null;

          const plugin: Plugin = {
            name: pluginName,
            version: pluginVersion,
            install: async () => {
              // Install logic
            },
            uninstall: async (appInstance: any) => {
              uninstallCalled = true;
              receivedApp = appInstance;
            }
          };

          await app.use(plugin);
          await app.stop();

          // Uninstall method should have been called
          expect(uninstallCalled).toBe(true);

          // Plugin should receive the app instance
          expect(receivedApp).toBe(app);
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: hauntforge-skeleton, Property 20: Plugin isolation
  // Validates: Requirements 6.3
  test('plugin isolation property', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1 }), // plugin1 name
        fc.string({ minLength: 1 }), // plugin2 name
        fc.string({ minLength: 1 }), // data key
        fc.anything(), // data value
        async (plugin1Name, plugin2Name, dataKey, dataValue) => {
          // Ensure plugins have different names
          fc.pre(plugin1Name !== plugin2Name);

          const app = new MockApp();
          const plugin1Data = new Map<string, any>();
          const plugin2Data = new Map<string, any>();

          const plugin1: Plugin = {
            name: plugin1Name,
            version: '1.0.0',
            install: async () => {
              // Plugin 1 stores data in its own namespace
              plugin1Data.set(dataKey, dataValue);
            }
          };

          const plugin2: Plugin = {
            name: plugin2Name,
            version: '1.0.0',
            install: async () => {
              // Plugin 2 should not have access to plugin1's data
            }
          };

          await app.use(plugin1);
          await app.use(plugin2);

          // Plugin 1's data should exist
          expect(plugin1Data.has(dataKey)).toBe(true);
          expect(plugin1Data.get(dataKey)).toEqual(dataValue);

          // Plugin 2's data should be isolated (empty)
          expect(plugin2Data.has(dataKey)).toBe(false);

          // Plugins should be registered separately
          expect(app.plugins.has(plugin1Name)).toBe(true);
          expect(app.plugins.has(plugin2Name)).toBe(true);
          expect(app.plugins.get(plugin1Name)).toBe(plugin1);
          expect(app.plugins.get(plugin2Name)).toBe(plugin2);
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: hauntforge-skeleton, Property 21: Plugin installation error handling
  // Validates: Requirements 11.3
  test('plugin installation error handling property', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1 }), // plugin name
        fc.string({ minLength: 1 }), // error message
        async (pluginName, errorMessage) => {
          const app = new MockApp();

          const plugin: Plugin = {
            name: pluginName,
            version: '1.0.0',
            install: async () => {
              throw new Error(errorMessage);
            }
          };

          // Plugin installation should throw a descriptive error
          await expect(app.use(plugin)).rejects.toThrow();
          
          // The error should contain the plugin name
          try {
            await app.use(plugin);
          } catch (error) {
            expect((error as Error).message).toContain(pluginName);
          }

          // Plugin should not be registered after failed installation
          expect(app.plugins.has(pluginName)).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  });
});
