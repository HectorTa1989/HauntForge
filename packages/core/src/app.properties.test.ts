// Property-based tests for HauntForgeApp
import * as fc from 'fast-check';
import { HauntForgeApp } from './app.js';
import { Plugin } from './plugin.interface.js';

describe('HauntForgeApp Properties', () => {
  // Feature: hauntforge-skeleton, Property 1: App initialization with configuration
  // Validates: Requirements 1.1
  test('app initialization with configuration property', async () => {
    await fc.assert(
      fc.property(
        fc.string({ minLength: 1 }), // app name
        fc.string({ minLength: 1 }), // app type
        (appName, appType) => {
          const app = new HauntForgeApp({ name: appName, type: appType });
          
          // App should be initialized with core systems
          expect(app.router).toBeDefined();
          expect(app.state).toBeDefined();
          expect(app.events).toBeDefined();
          expect(app.storage).toBeDefined();
          expect(app.logger).toBeDefined();
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: hauntforge-skeleton, Property 2: Plugin registration
  // Validates: Requirements 1.2
  test('plugin registration property', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1 }), // plugin name
        async (pluginName) => {
          const app = new HauntForgeApp({ name: 'test', type: 'test' });
          let installed = false;

          const plugin: Plugin = {
            name: pluginName,
            version: '1.0.0',
            install: async () => { installed = true; }
          };

          await app.use(plugin);
          expect(installed).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: hauntforge-skeleton, Property 3: Plugin initialization on start
  // Validates: Requirements 1.3
  test('plugin initialization on start property', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 5 }), // number of plugins
        async (pluginCount) => {
          const app = new HauntForgeApp({ name: 'test', type: 'test' });
          const installOrder: number[] = [];

          for (let i = 0; i < pluginCount; i++) {
            const plugin: Plugin = {
              name: `plugin-${i}`,
              version: '1.0.0',
              install: async () => { installOrder.push(i); }
            };
            await app.use(plugin);
          }

          await app.start();

          // All plugins should have been installed in order
          expect(installOrder.length).toBe(pluginCount);
          for (let i = 0; i < pluginCount; i++) {
            expect(installOrder[i]).toBe(i);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: hauntforge-skeleton, Property 4: Graceful shutdown
  // Validates: Requirements 1.4
  test('graceful shutdown property', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 5 }), // number of plugins
        async (pluginCount) => {
          const app = new HauntForgeApp({ name: 'test', type: 'test' });
          const uninstallOrder: number[] = [];

          for (let i = 0; i < pluginCount; i++) {
            const plugin: Plugin = {
              name: `plugin-${i}`,
              version: '1.0.0',
              install: async () => {},
              uninstall: async () => { uninstallOrder.push(i); }
            };
            await app.use(plugin);
          }

          await app.start();
          await app.stop();

          // All plugins should have been uninstalled
          expect(uninstallOrder.length).toBe(pluginCount);
        }
      ),
      { numRuns: 100 }
    );
  });
});
