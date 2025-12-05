# HauntForge Demo Guide 🎮🏥

Quick guide to run the HauntForge example applications.

## Prerequisites

```bash
# Install dependencies (if not already done)
npm install

# Build all packages
npm run build
```

## Running the Demos

### 🎮 Shadow Realms (Multiplayer Game)

A real-time multiplayer game server demonstrating:
- Event-driven architecture
- State management for game entities
- Player join/move mechanics
- Real-time event broadcasting

```bash
node examples/shadow-realms/dist/index.js
```

**What it demonstrates:**
- ✅ Plugin system (GameState, GameRoutes)
- ✅ Event bus for player actions
- ✅ State management for game state
- ✅ Router for game commands
- ✅ Graceful shutdown

### 🏥 MediVault (Medical Records System)

A HIPAA-compliant medical records system demonstrating:
- Role-based access control (RBAC)
- Audit logging for compliance
- Encrypted/masked sensitive data
- Middleware for authorization

```bash
node examples/medivault/dist/index.js
```

**What it demonstrates:**
- ✅ Plugin system (AuditLog, RBAC, MedicalRecords)
- ✅ Middleware for access control
- ✅ Storage abstraction for patient records
- ✅ Event-driven audit logging
- ✅ Security and compliance patterns

## What Both Demos Show
```
npm run demo:ui
```

Both applications are built on the **same ~337 line core skeleton** but serve completely different purposes:

| Feature | Shadow Realms | MediVault |
|---------|---------------|-----------|
| **Domain** | Gaming | Healthcare |
| **Transport** | WebSocket-ready | REST API-ready |
| **State** | Game entities | Patient records |
| **Events** | Player actions | Audit trails |
| **Security** | Game rules | HIPAA compliance |

## Architecture Highlights

### Core Skeleton (~337 lines)
- **Router** (40 lines): Universal routing
- **State** (60 lines): Redux-like state management
- **Events** (45 lines): Pub/sub event bus
- **Storage** (55 lines): Database abstraction
- **Logger** (35 lines): Structured logging
- **Errors** (40 lines): Error handling
- **Plugin** (16 lines): Plugin interface
- **App** (46 lines): Application bootstrap

### Plugin Architecture

Both demos use plugins to extend the core:

**Shadow Realms Plugins:**
- `GameStatePlugin`: Manages player state
- `GameRoutesPlugin`: Handles game commands

**MediVault Plugins:**
- `AuditLogPlugin`: Tracks all data access
- `RBACPlugin`: Enforces role-based permissions
- `MedicalRecordsPlugin`: CRUD operations for records

## Development Commands

```bash
# Build everything
npm run build

# Build specific package
npm run build:core
npm run build:shadow-realms
npm run build:medivault

# Run tests
npm test

# Run core tests only
npm run test:core
```

## Key Takeaways

1. **Minimalism**: ~337 lines of core code powers both applications
2. **Flexibility**: Same skeleton, radically different use cases
3. **Plugin-First**: All domain logic lives in plugins
4. **Type Safety**: Full TypeScript with strict mode
5. **Zero Dependencies**: Core uses only Node.js built-ins
6. **Testability**: 2,200+ property-based test cases

## Next Steps

- Add WebSocket transport for Shadow Realms
- Add PostgreSQL adapter for MediVault
- Build web clients for both applications
- Add more plugins (Auth, Physics, Encryption)
- Deploy to production

---

**Built with HauntForge** - The minimalist universal application skeleton
