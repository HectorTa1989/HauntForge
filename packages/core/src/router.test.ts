// Unit tests for Router
import { Router } from './router.js';

describe('Router Unit Tests', () => {
  // Requirements 2.4: Unmatched routes should return appropriate errors
  test('unmatched routes throw error', async () => {
    const router = new Router();
    router.route('/users', async () => 'users');

    await expect(router.resolve('/posts')).rejects.toThrow('No route found for path: /posts');
  });

  test('exact route matching', async () => {
    const router = new Router();
    router.route('/users', async () => 'users');
    
    const result = await router.resolve('/users');
    expect(result).toBe('users');
  });

  test('parameter route matching', async () => {
    const router = new Router();
    router.route('/users/:id', async (context) => context.params.id);
    
    const result = await router.resolve('/users/123');
    expect(result).toBe('123');
  });

  test('wildcard route matching', async () => {
    const router = new Router();
    router.route('/api/*', async () => 'api');
    
    const result = await router.resolve('/api/users/123');
    expect(result).toBe('api');
  });

  test('middleware execution', async () => {
    const router = new Router();
    const order: string[] = [];

    router.middleware(async (_context, next) => {
      order.push('middleware1');
      return next();
    });

    router.middleware(async (_context, next) => {
      order.push('middleware2');
      return next();
    });

    router.route('/test', async () => {
      order.push('handler');
      return 'result';
    });

    await router.resolve('/test');
    expect(order).toEqual(['middleware1', 'middleware2', 'handler']);
  });

  test('context contains path and data', async () => {
    const router = new Router();
    router.route('/test', async (context) => {
      return { path: context.path, data: context.data };
    });

    const result = await router.resolve('/test', { foo: 'bar' });
    expect(result).toEqual({ path: '/test', data: { foo: 'bar' } });
  });
});
