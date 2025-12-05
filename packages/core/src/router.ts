// Universal Router - Flexible routing for HTTP, WebSocket, CLI, etc.
export interface RouteContext { path: string; params: Record<string, any>; data: any; app?: any; }
export type Handler = (context: RouteContext) => Promise<any>;
export type Middleware = (context: RouteContext, next: () => Promise<any>) => Promise<any>;

export class Router {
  private routes = new Map<string, Handler>();
  private middlewareList: Middleware[] = [];
  route(pattern: string, handler: Handler): void { this.routes.set(pattern, handler); }
  middleware(fn: Middleware): void { this.middlewareList.push(fn); }

  async resolve(path: string, data?: any): Promise<any> {
    const match = this.matchRoute(path);
    if (!match) throw new Error(`No route found for path: ${path}`);
    const context: RouteContext = { path, params: match.params, data };
    return this.executeMiddleware(context, match.handler);
  }

  private matchRoute(path: string): { handler: Handler; params: Record<string, any> } | null {
    if (this.routes.has(path)) return { handler: this.routes.get(path)!, params: {} };
    for (const [pattern, handler] of this.routes.entries()) {
      const params = this.matchPattern(pattern, path);
      if (params !== null) return { handler, params };
    }
    return null;
  }

  private matchPattern(pattern: string, path: string): Record<string, any> | null {
    if (pattern.endsWith('/*') && path.startsWith(pattern.slice(0, -2))) return {};
    const [patternParts, pathParts] = [pattern.split('/'), path.split('/')];
    if (patternParts.length !== pathParts.length) return null;
    const params: Record<string, any> = {};
    for (let i = 0; i < patternParts.length; i++) {
      if (patternParts[i].startsWith(':')) params[patternParts[i].slice(1)] = pathParts[i];
      else if (patternParts[i] !== pathParts[i]) return null;
    }
    return params;
  }

  private async executeMiddleware(context: RouteContext, handler: Handler): Promise<any> {
    let index = 0;
    const next = async (): Promise<any> => index < this.middlewareList.length ? this.middlewareList[index++](context, next) : handler(context);
    return next();
  }
}
