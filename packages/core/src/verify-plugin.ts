// Verification script for Plugin System
import { Plugin } from './plugin.interface.js';

// Mock app for demonstration
class MockApp {
  public plugins: Map<string, Plugin> = new Map();
  
  async use(plugin: Plugin): Promise<void> {
    console.log(`Installing plugin: ${plugin.name} v${plugin.version}`);
    await plugin.install(this);
    this.plugins.set(plugin.name, plugin);
    console.log(`✓ Plugin ${plugin.name} installed successfully`);
  }

  async stop(): Promise<void> {
    console.log('\nStopping app and uninstalling plugins...');
    for (const plugin of this.plugins.values()) {
      if (plugin.uninstall) {
        console.log(`Uninstalling plugin: ${plugin.name}`);
        await plugin.uninstall(this);
        console.log(`✓ Plugin ${plugin.name} uninstalled`);
      }
    }
  }
}

// Example plugins
const authPlugin: Plugin = {
  name: 'auth',
  version: '1.0.0',
  install: async (app: any) => {
    console.log('  - Setting up authentication routes');
    console.log('  - Initializing session management');
  },
  uninstall: async (app: any) => {
    console.log('  - Cleaning up auth sessions');
  }
};

const databasePlugin: Plugin = {
  name: 'database',
  version: '2.1.0',
  install: async (app: any) => {
    console.log('  - Connecting to database');
    console.log('  - Running migrations');
  },
  uninstall: async (app: any) => {
    console.log('  - Closing database connections');
  }
};

const loggingPlugin: Plugin = {
  name: 'logging',
  version: '1.5.0',
  install: async (app: any) => {
    console.log('  - Configuring log handlers');
  }
  // No uninstall method - optional
};

// Run verification
async function verify() {
  console.log('=== Plugin System Verification ===\n');
  
  const app = new MockApp();
  
  // Install plugins
  await app.use(authPlugin);
  await app.use(databasePlugin);
  await app.use(loggingPlugin);
  
  console.log(`\nTotal plugins installed: ${app.plugins.size}`);
  console.log('Registered plugins:', Array.from(app.plugins.keys()).join(', '));
  
  // Stop app
  await app.stop();
  
  console.log('\n✓ Plugin system verification complete!');
}

verify().catch(console.error);
