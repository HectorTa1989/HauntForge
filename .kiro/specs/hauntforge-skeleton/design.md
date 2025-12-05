# HauntForge Skeleton - Design Document

## Overview

HauntForge is a minimalist universal application skeleton that provides essential building blocks for any application type. The design philosophy centers on "bare bones" - providing just enough structure to be functional while maintaining maximum flexibility through a plugin architecture. The core skeleton is intentionally limited to ~400 lines of TypeScript code with zero external dependencies, making it comprehensible in 30 minutes while powerful enough to support radically different applications.

The design demonstrates versatility through two example applications built from identical foundations:
1. **Shadow Realms**: A real-time multiplayer game requiring low-latency WebSocket communication and 60 FPS game loops
2. **MediVault**: A HIPAA-compliant medical records system requiring encryption, audit logging, and role-based access control

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "Core Skeleton (~400 lines)"
        App[App Bootstrap<br/>50 lines]
        Router[Universal Router<br/>40 lines]
        State[State Manager<br/>60 lines]
        Events[Event Bus<br/>45 lines]
        Storage[Storage Interface<br/>55 lines]
        Plugin[Plugin System<br/>20 lines]
        Utils[Utils<br/>75 lines]
    end
    
    subgraph "Plugin Ecosystem"
        WS[WebSocket Plugin]
        DB[Database Plugins]
        Auth[Auth Plugin]
        Crypto[Encryption Plugin]
        RBAC[RBAC Plugin]
        Physics[Physics Plugin]
    end
    
    subgraph "Example Applications"
        Game[Shadow Realms<br/>Multiplayer Game]
        Medical[MediVault<br/>Medical Records]
    end
    
    App --> Router
    App --> State
    App --> Events
    App --> Storage
    App --> Plugin
    App --> Utils
    
    Plugin --> WS
    Plugin --> DB
    Plugin --> Auth
    Plugin --> Crypto
    Plugin --> RBAC
    Plugin --> Physics
    
    Game --> App
    Game --> WS
    Game --> Physics
    Game --> Auth
    
    Medical --> App
    Medical --> DB
    Medical --> Crypto
    Medical --> RBAC
    Medical --> Auth
```

### Design Principles

1. **Minimalism**: Every line of code must justify its existence
2. **Zero Dependencies**: Core skeleton uses only Node.js built-ins
3. **Plugin-First**: All domain-specific functionality lives in plugins
4. **Type Safety**: Full TypeScript support with clear interfaces
5. **Async-First**: All operations use async/await patterns
6. **Event-Driven**: Loose coupling through event bus
7. **Testability**: Pure functions and dependency injection throughout

## Components and Interfaces

### 1. Application Bootstrap (app.ts)

The central orchestrator that manages application lifecycle and plugin coordination.

```typescript
interface AppConfig {
  name: string;
  type: string;
  plugins?: Plugin[];
  storage?: StorageAdapter;
  logger?: Logger;
}

class HauntForgeApp {
  private config: AppConfig;
  private plugins: Map<string, Plugin>;
  private router: Router;
  private state: StateManager;
  private events: EventBus;
  private storage: Storage;
  private logger: Logger;
  
  constructor(config: AppConfig);
  
  // Plugin management
  use(plugin: Plugin): Promise<void>;
  
  // Lifecycle
  start(): Promise<void>;
  stop(): Promise<void>;
  
  // Access to core systems
  getRouter(): Router;
  getState(): StateManager;
  getEvents(): EventBus;
  getStorage(): Storage;
}
```

**Key Responsibilities:**
- Initialize core systems (router, state, events, storage)
- Manage plugin lifecycle (install, uninstall)
- Coordinate startup and shutdown sequences
- Provide dependency injection for plugins

### 2. Universal Router (router.ts)

A flexible routing system that adapts to different transport mechanisms.

```typescript
type Handler = (context: RouteContext) => Promise<any>;
type Middleware = (context: RouteContext, next: () => Promise<any>) => Promise<any>;

interface RouteContext {
  path: string;
  params: Record<string, any>;
  data: any;
  app: HauntForgeApp;
}

class Router {
  private routes: Map<string, Handler>;
  private middleware: Middleware[];
  
  route(pattern: string, handler: Handler): void;
  middleware(fn: Middleware): void;
  resolve(path: string, data?: any): Promise<any>;
}
```

**Pattern Matching:**
- Supports exact matches: `/users`
- Supports parameters: `/users/:id`
- Supports wildcards: `/api/*`
- Supports event patterns: `player:move`, `game:join`

**Adapts to:**
- HTTP REST endpoints (Express-style)
- WebSocket message types
- CLI command patterns
- IPC message routing
- Custom event routing

### 3. State Manager (state.ts)

Redux-inspired state management with minimal boilerplate.

```typescript
type Action = {
  type: string;
  payload?: any;
};

type Reducer = (state: any, action: Action) => any;
type Listener = (state: any) => void;
type Unsubscribe = () => void;

class StateManager {
  private state: any;
  private reducers: Map<string, Reducer>;
  private listeners: Set<Listener>;
  
  getState(): any;
  dispatch(action: Action): void;
  subscribe(listener: Listener): Unsubscribe;
  registerReducer(actionType: string, reducer: Reducer): void;
}
```

**Features:**
- Immutable state updates
- Action-based mutations
- Subscription notifications
- Reducer composition
- Time-travel debugging support (via event log)

### 4. Event Bus (events.ts)

Publish-subscribe system for loose component coupling.

```typescript
type EventHandler = (data: any) => void | Promise<void>;

class EventBus {
  private handlers: Map<string, Set<EventHandler>>;
  
  emit(event: string, data?: any): Promise<void>;
  on(event: string, handler: EventHandler): Unsubscribe;
  once(event: string, handler: EventHandler): Unsubscribe;
  off(event: string, handler: EventHandler): void;
}
```

**Use Cases:**
- Plugin communication
- Component decoupling
- System monitoring
- Analytics tracking
- Real-time updates

### 5. Storage Abstraction (storage.ts)

Unified interface for data persistence across different backends.

```typescript
interface Filter {
  [key: string]: any;
}

interface StorageAdapter {
  get(key: string): Promise<any>;
  set(key: string, value: any): Promise<void>;
  delete(key: string): Promise<void>;
  query(filter: Filter): Promise<any[]>;
  close(): Promise<void>;
}

class Storage implements StorageAdapter {
  private adapter: StorageAdapter;
  
  constructor(adapter: StorageAdapter);
  
  get(key: string): Promise<any>;
  set(key: string, value: any): Promise<void>;
  delete(key: string): Promise<void>;
  query(filter: Filter): Promise<any[]>;
  close(): Promise<void>;
}
```

**Adapter Implementations:**
- MemoryAdapter (for testing)
- FileAdapter (JSON files)
- SQLiteAdapter
- PostgreSQLAdapter
- RedisAdapter
- MongoDBAdapter

### 6. Plugin System (plugin.interface.ts)

Contract for extending skeleton functionality.

```typescript
interface Plugin {
  name: string;
  version: string;
  install(app: HauntForgeApp): Promise<void>;
  uninstall?(app: HauntForgeApp): Promise<void>;
}

interface PluginContext {
  app: HauntForgeApp;
  router: Router;
  state: StateManager;
  events: EventBus;
  storage: Storage;
  logger: Logger;
}
```

**Plugin Lifecycle:**
1. Plugin registered via `app.use(plugin)`
2. `install()` method called with app context
3. Plugin configures routes, state, events
4. Plugin remains active until app shutdown
5. Optional `uninstall()` called on shutdown

### 7. Utilities

**Logger (logger.ts)**
```typescript
enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3
}

interface Logger {
  debug(message: string, meta?: any): void;
  info(message: string, meta?: any): void;
  warn(message: string, meta?: any): void;
  error(message: string, meta?: any): void;
}
```

**Error Handler (errors.ts)**
```typescript
class AppError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 500,
    public meta?: any
  );
}

function handleError(error: Error, context?: any): void;
```

## Data Models

### Core Application State

```typescript
interface AppState {
  status: 'initializing' | 'running' | 'stopping' | 'stopped';
  plugins: string[];
  startTime: number;
  metadata: Record<string, any>;
}
```

### Shadow Realms Game State

```typescript
interface GameState {
  rooms: Map<string, GameRoom>;
  players: Map<string, Player>;
}

interface GameRoom {
  id: string;
  name: string;
  players: string[];
  state: 'waiting' | 'active' | 'finished';
  map: GameMap;
}

interface Player {
  id: string;
  username: string;
  position: { x: number; y: number };
  health: number;
  inventory: Item[];
}

interface GameMap {
  width: number;
  height: number;
  tiles: Tile[][];
  obstacles: Obstacle[];
}
```

### MediVault Medical Records State

```typescript
interface MedicalState {
  patients: Map<string, Patient>;
  records: Map<string, MedicalRecord>;
  auditLog: AuditEntry[];
}

interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  ssn: string; // encrypted
  contactInfo: ContactInfo;
}

interface MedicalRecord {
  id: string;
  patientId: string;
  type: 'visit' | 'prescription' | 'lab' | 'imaging';
  date: string;
  provider: string;
  data: any; // encrypted
  attachments: string[];
}

interface AuditEntry {
  id: string;
  timestamp: number;
  userId: string;
  action: string;
  resourceType: string;
  resourceId: string;
  changes: any;
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property Reflection

After analyzing all acceptance criteria, I've identified several redundancies:
- Property 4.2 is redundant with 4.1 (if all handlers receive events, registered handlers are invoked)
- Property 5.1 and 5.2 can be combined into a single round-trip property
- Property 12.1 is redundant with 1.1 (both test app initialization with config)

The following properties represent the unique, non-redundant correctness guarantees:

### Core Bootstrap Properties

**Property 1: App initialization with configuration**
*For any* valid AppConfig object, creating a HauntForgeApp instance should initialize the application with all config settings properly applied to internal state.
**Validates: Requirements 1.1**

**Property 2: Plugin registration**
*For any* plugin implementing the Plugin interface, calling app.use(plugin) should install the plugin and make it accessible through the app's plugin registry.
**Validates: Requirements 1.2**

**Property 3: Plugin initialization on start**
*For any* set of registered plugins, calling app.start() should invoke the install method on all plugins in registration order.
**Validates: Requirements 1.3**

**Property 4: Graceful shutdown**
*For any* running application with plugins, calling app.stop() should invoke uninstall on all plugins (if defined) and clean up all resources without throwing errors.
**Validates: Requirements 1.4**

### Router Properties

**Property 5: Route registration**
*For any* route pattern and handler function, calling router.route(pattern, handler) should register the route such that it can be resolved later.
**Validates: Requirements 2.1**

**Property 6: Middleware execution order**
*For any* registered middleware and route handler, resolving a matching route should execute all middleware functions before the handler, in registration order.
**Validates: Requirements 2.2**

**Property 7: Route resolution and execution**
*For any* registered route pattern and matching request path, calling router.resolve(path) should execute the corresponding handler and return its result.
**Validates: Requirements 2.3**

### State Management Properties

**Property 8: State retrieval**
*For any* state value, calling getState() should return the current state without modification.
**Validates: Requirements 3.1**

**Property 9: State updates via actions**
*For any* registered reducer and dispatched action, the state should be updated according to the reducer logic and the new state should be retrievable via getState().
**Validates: Requirements 3.2**

**Property 10: Listener notification**
*For any* subscribed listener and state change, all listeners should be invoked with the new state after dispatch completes.
**Validates: Requirements 3.3**

**Property 11: Unsubscribe functionality**
*For any* subscribed listener, calling the returned unsubscribe function should prevent that listener from being invoked on future state changes.
**Validates: Requirements 3.4**

### Event Bus Properties

**Property 12: Event delivery to all handlers**
*For any* event name and set of registered handlers, emitting the event should invoke all handlers with the event data.
**Validates: Requirements 4.1**

**Property 13: Once handler behavior**
*For any* event registered with once(), the handler should be invoked exactly once when the event is emitted, then automatically unregistered.
**Validates: Requirements 4.3**

**Property 14: Unsubscribe prevents invocation**
*For any* event handler, calling the unsubscribe function should prevent the handler from being invoked on future event emissions.
**Validates: Requirements 4.4**

### Storage Properties

**Property 15: Storage round-trip**
*For any* key-value pair, calling set(key, value) followed by get(key) should return a value equal to the original value.
**Validates: Requirements 5.1, 5.2**

**Property 16: Delete removes data**
*For any* stored key-value pair, calling delete(key) followed by get(key) should return null or undefined.
**Validates: Requirements 5.3**

**Property 17: Query returns matching records**
*For any* filter criteria and stored data, calling query(filter) should return only records that match all filter conditions.
**Validates: Requirements 5.4**

### Plugin System Properties

**Property 18: Plugin install invocation**
*For any* plugin, calling app.use(plugin) should invoke the plugin's install method with a context containing the app instance and all core systems.
**Validates: Requirements 6.1, 11.2**

**Property 19: Plugin uninstall invocation**
*For any* plugin with an uninstall method, calling app.stop() should invoke the plugin's uninstall method.
**Validates: Requirements 6.2**

**Property 20: Plugin isolation**
*For any* two plugins with different names, data stored by one plugin should not be accessible or modifiable by the other plugin unless explicitly shared.
**Validates: Requirements 6.3**

**Property 21: Plugin installation error handling**
*For any* plugin whose install method throws an error, the app.use() call should propagate a descriptive error message.
**Validates: Requirements 11.3**

### Shadow Realms Game Properties

**Property 22: Player authentication and session creation**
*For any* player connection with valid credentials, the system should authenticate the player and add them to the active game session.
**Validates: Requirements 7.1**

**Property 23: Movement synchronization**
*For any* player movement command, the system should update the player's position in game state and broadcast the change to all connected players in the same room.
**Validates: Requirements 7.2**

**Property 24: Combat state updates**
*For any* valid attack command, the system should process combat logic (damage calculation, health updates) and update game state accordingly.
**Validates: Requirements 7.3**

### MediVault Medical Properties

**Property 25: Patient record encryption and audit**
*For any* patient record creation, the system should encrypt all sensitive fields (SSN, medical data) and create an audit log entry with timestamp and user information.
**Validates: Requirements 8.1**

**Property 26: Role-based access control**
*For any* patient record retrieval request, the system should verify the requesting user's role and permissions before returning data, denying access if unauthorized.
**Validates: Requirements 8.2**

**Property 27: Audit trail on modifications**
*For any* patient data modification, the system should create an immutable audit trail entry containing the timestamp, user ID, action type, and changed fields.
**Validates: Requirements 8.3**

**Property 28: Unauthorized access denial**
*For any* access attempt without proper authorization, the system should deny access, return an error, and log the security event.
**Validates: Requirements 8.4**

### Configuration Properties

**Property 29: Environment configuration merging**
*For any* provided configuration object and environment variables, the system should merge them with environment variables taking precedence over config file values.
**Validates: Requirements 12.2**

**Property 30: Configuration validation**
*For any* invalid configuration (missing required fields, wrong types), the system should throw a descriptive error before starting the application.
**Validates: Requirements 12.3**

### Error Handling Properties

**Property 31: Route handler error catching**
*For any* route handler that throws an error, the router should catch the error and return an appropriate error response without crashing the application.
**Validates: Requirements 13.1**

**Property 32: Plugin error isolation**
*For any* plugin that throws an error during operation, the system should log the error with context and continue running without crashing.
**Validates: Requirements 13.2**

**Property 33: Structured logging**
*For any* log message, the logger should output structured data including timestamp, severity level, message, and optional metadata.
**Validates: Requirements 13.3**

## Error Handling

### Error Hierarchy

```typescript
class AppError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 500,
    public meta?: any
  ) {
    super(message);
    this.name = 'AppError';
  }
}

class ValidationError extends AppError {
  constructor(message: string, meta?: any) {
    super(message, 'VALIDATION_ERROR', 400, meta);
    this.name = 'ValidationError';
  }
}

class NotFoundError extends AppError {
  constructor(resource: string, id: string) {
    super(`${resource} not found: ${id}`, 'NOT_FOUND', 404);
    this.name = 'NotFoundError';
  }
}

class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(message, 'UNAUTHORIZED', 401);
    this.name = 'UnauthorizedError';
  }
}
```

### Error Handling Strategy

1. **Route Handler Errors**: Caught by router middleware, logged, and converted to error responses
2. **Plugin Errors**: Caught during install/uninstall, logged with plugin context
3. **State Errors**: Reducer errors caught and logged, state remains unchanged
4. **Storage Errors**: Adapter errors wrapped with context, propagated to caller
5. **Validation Errors**: Thrown early with descriptive messages

### Error Response Format

```typescript
interface ErrorResponse {
  error: {
    code: string;
    message: string;
    statusCode: number;
    meta?: any;
  };
}
```

## Testing Strategy

### Dual Testing Approach

HauntForge uses both unit testing and property-based testing to ensure comprehensive correctness:

**Unit Tests** verify:
- Specific examples demonstrating correct behavior
- Edge cases (empty inputs, boundary values)
- Error conditions and error messages
- Integration between components

**Property-Based Tests** verify:
- Universal properties that hold across all inputs
- Invariants that must be maintained
- Round-trip properties (serialization, state updates)
- Behavioral contracts across random inputs

### Property-Based Testing Framework

**Library**: fast-check (for TypeScript/JavaScript)
**Configuration**: Minimum 100 iterations per property test

### Test Organization

```
packages/core/
├── src/
│   ├── app.ts
│   ├── app.test.ts          # Unit tests
│   ├── app.properties.test.ts  # Property tests
│   ├── router.ts
│   ├── router.test.ts
│   ├── router.properties.test.ts
│   └── ...
```

### Property Test Tagging

Each property-based test MUST include a comment linking to the design document:

```typescript
// Feature: hauntforge-skeleton, Property 15: Storage round-trip
test('storage round-trip property', async () => {
  await fc.assert(
    fc.asyncProperty(
      fc.string(),
      fc.anything(),
      async (key, value) => {
        await storage.set(key, value);
        const retrieved = await storage.get(key);
        expect(retrieved).toEqual(value);
      }
    ),
    { numRuns: 100 }
  );
});
```

### Test Coverage Goals

- **Core Skeleton**: 100% line coverage, all 33 properties tested
- **Shadow Realms**: 80% line coverage, properties 22-24 tested
- **MediVault**: 80% line coverage, properties 25-28 tested
- **Plugins**: 70% line coverage, integration tests

### Testing Workflow

1. Write implementation code
2. Write unit tests for specific examples and edge cases
3. Write property-based tests for universal properties
4. Run all tests (unit + property)
5. Fix any failures
6. Verify coverage meets goals

### Example Property Tests

**Router Property Test**:
```typescript
// Feature: hauntforge-skeleton, Property 7: Route resolution and execution
test('route resolution property', async () => {
  await fc.assert(
    fc.asyncProperty(
      fc.string(),
      fc.anything(),
      async (path, expectedResult) => {
        const router = new Router();
        router.route(path, async () => expectedResult);
        const result = await router.resolve(path);
        expect(result).toEqual(expectedResult);
      }
    ),
    { numRuns: 100 }
  );
});
```

**State Management Property Test**:
```typescript
// Feature: hauntforge-skeleton, Property 10: Listener notification
test('listener notification property', async () => {
  await fc.assert(
    fc.property(
      fc.anything(),
      fc.anything(),
      (initialState, newState) => {
        const state = new StateManager(initialState);
        let notified = false;
        state.subscribe(() => { notified = true; });
        state.dispatch({ type: 'SET', payload: newState });
        expect(notified).toBe(true);
      }
    ),
    { numRuns: 100 }
  );
});
```

## Deployment Architecture

### Development Environment

```
Local Development
├── Node.js 18+
├── TypeScript 5+
├── ESBuild (fast builds)
└── fast-check (property testing)
```

### Shadow Realms Deployment

```
Game Server
├── Node.js runtime
├── WebSocket server (ws library)
├── Redis (game state cache)
└── Memory storage (session data)

Client
├── HTML5 Canvas
├── WebSocket client
└── Static file serving
```

### MediVault Deployment

```
API Server
├── Node.js runtime
├── Express adapter
├── PostgreSQL (encrypted data)
└── SSL/TLS termination

Database
├── PostgreSQL 14+
├── pgcrypto extension
└── Audit log tables
```

### Production Considerations

1. **Monitoring**: Structured logs to stdout, collected by log aggregator
2. **Metrics**: Event bus emits metrics events for monitoring
3. **Health Checks**: `/health` endpoint via router
4. **Graceful Shutdown**: SIGTERM handler calls app.stop()
5. **Environment Config**: 12-factor app configuration via env vars

## Security Considerations

### Core Skeleton Security

- **Input Validation**: All route handlers validate inputs
- **Error Messages**: No sensitive data in error responses
- **Dependency Security**: Zero dependencies = minimal attack surface

### Shadow Realms Security

- **Authentication**: Token-based auth via Auth plugin
- **Rate Limiting**: Prevent spam attacks on game actions
- **Input Sanitization**: Validate all player commands
- **State Validation**: Server-authoritative game state

### MediVault Security

- **HIPAA Compliance**: 
  - Encryption at rest (pgcrypto)
  - Encryption in transit (TLS)
  - Audit logging (all access tracked)
  - Access controls (RBAC plugin)
- **Authentication**: SSO integration via Auth plugin
- **Authorization**: Role-based permissions on all endpoints
- **Data Minimization**: Only return necessary fields
- **Audit Trail**: Immutable log of all data access

## Performance Considerations

### Core Skeleton Performance

- **Async Operations**: All I/O is async/await
- **Event Loop**: Non-blocking operations throughout
- **Memory**: Minimal memory footprint (~10MB base)
- **Startup Time**: <100ms for core initialization

### Shadow Realms Performance

- **Target**: 60 FPS (16ms frame time)
- **Optimization**: 
  - Redis for fast state access
  - Binary WebSocket messages
  - Spatial partitioning for collision detection
  - Delta compression for state updates

### MediVault Performance

- **Target**: <200ms API response time
- **Optimization**:
  - Database connection pooling
  - Query optimization with indexes
  - Caching for frequently accessed data
  - Pagination for large result sets

## Future Extensibility

### Plugin Marketplace

- npm registry for plugin distribution
- Plugin discovery via tags
- Version compatibility checking
- Community-contributed plugins

### Additional Adapters

- **Storage**: DynamoDB, Cassandra, Neo4j
- **Transport**: gRPC, GraphQL, MQTT
- **Auth**: OAuth2, SAML, JWT
- **Monitoring**: Prometheus, DataDog, New Relic

### Framework Evolution

- Keep core minimal (<500 lines)
- Add functionality via plugins
- Maintain backward compatibility
- Community-driven feature requests

## Documentation Structure

```
docs/
├── README.md                 # Quick start guide
├── ARCHITECTURE.md           # This document
├── PLUGIN_GUIDE.md          # Plugin development
├── API_REFERENCE.md         # Core API docs
├── EXAMPLES.md              # Example applications
├── DEPLOYMENT.md            # Deployment guide
└── CONTRIBUTING.md          # Contribution guidelines
```

## Success Metrics

### Code Quality Metrics

- Core skeleton: <400 lines ✓
- Zero dependencies ✓
- 100% TypeScript ✓
- All properties tested ✓

### Functionality Metrics

- Two working example apps ✓
- Radically different domains ✓
- Shared skeleton code ✓
- Pattern consistency ✓

### Developer Experience Metrics

- Comprehension time: <30 minutes
- Time to first app: <2 hours
- Plugin development: <1 hour
- Documentation clarity: Excellent
