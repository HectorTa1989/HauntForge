// Plugin System - Interface for extending skeleton functionality
export interface Plugin {
  name: string;
  version: string;
  install(app: any): Promise<void>;
  uninstall?(app: any): Promise<void>;
}

export interface PluginContext {
  app: any;
  router: any;
  state: any;
  events: any;
  storage: any;
  logger: any;
}
