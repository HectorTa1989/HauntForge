# HauntForge

> A minimalist, universal application skeleton in ~400 lines of TypeScript

HauntForge is a bare-bones framework that provides essential building blocks for any application type. With zero external dependencies in the core, it demonstrates how the same foundation can power radically different applications.

## Project Structure

```
hauntforge/
├── packages/
│   └── core/                 # Core skeleton (~400 lines, zero dependencies)
│       ├── src/
│       │   ├── app.ts       # Application bootstrap
│       │   ├── router.ts    # Universal routing
│       │   ├── state.ts     # State management
│       │   ├── events.ts    # Event bus
│       │   ├── storage.ts   # Storage abstraction
│       │   ├── plugin.interface.ts  # Plugin system
│       │   ├── logger.ts    # Structured logging
│       │   └── errors.ts    # Error handling
│       ├── package.json
│       └── tsconfig.json
├── examples/
│   ├── shadow-realms/       # Real-time multiplayer game
│   │   ├── src/
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── medivault/           # HIPAA-compliant medical records
│       ├── src/
│       ├── package.json
│       └── tsconfig.json
├── scripts/
│   └── build.js             # ESBuild configuration
├── package.json             # Monorepo root
├── tsconfig.json            # Root TypeScript config
└── jest.config.js           # Test configuration
```

## Quick Start

### Installation & Build

```bash
npm install
npm run build
```

### Run Demos 🎮🏥

**Option 1: Interactive Web UI (Recommended)**
```bash
npm run demo:ui
# Open http://localhost:3000 in your browser
```

**Option 2: Command Line**
```bash
# Run both example applications
npm run demo

# Or run individually
npm run demo:game      # Shadow Realms game server
npm run demo:medical   # MediVault medical records
```

See [QUICKSTART.md](QUICKSTART.md) for detailed demo instructions.

### Development

```bash
# Build specific package
npm run build:core
npm run build:shadow-realms
npm run build:medivault

# Run tests
npm test
npm run test:core

# Type check
npm run typecheck
```

## Core Features

- **Application Bootstrap**: Minimal app initialization and lifecycle management
- **Universal Router**: Handles HTTP, WebSocket, CLI, or custom routing patterns
- **State Management**: Redux-inspired predictable state updates
- **Event Bus**: Publish-subscribe for loose component coupling
- **Storage Abstraction**: Unified interface for any database backend
- **Plugin System**: Extend functionality without modifying core code

## Example Applications

Both applications are built on the **same ~337 line skeleton** but serve completely different purposes:

### 🎮 Shadow Realms
A real-time multiplayer game server demonstrating:
- Event-driven game mechanics
- Player state management
- Real-time action broadcasting
- Plugin-based game logic

**Run it:** `npm run demo:game`

### 🏥 MediVault
A HIPAA-compliant medical records system demonstrating:
- Role-based access control (RBAC)
- Audit trail logging
- Data encryption/masking
- Compliance patterns

**Run it:** `npm run demo:medical`

See [DEMO.md](DEMO.md) for detailed information about both applications.

## Development

This project uses:
- **TypeScript 5+** with strict mode
- **ESBuild** for fast compilation
- **Jest** for unit testing
- **fast-check** for property-based testing

## License

MIT © HectorTa1989
