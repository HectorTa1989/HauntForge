# HauntForge Setup Guide

## Initial Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Verify TypeScript configuration**
   ```bash
   npm run typecheck
   ```

3. **Build the project**
   ```bash
   npm run build
   ```

## Project Structure

The monorepo is organized as follows:

- **packages/core**: The core skeleton with zero runtime dependencies
- **examples/shadow-realms**: Real-time multiplayer game example
- **examples/medivault**: Medical records system example
- **scripts**: Build and utility scripts

## Development Workflow

### Building

```bash
# Build everything
npm run build

# Build specific packages
npm run build:core
npm run build:shadow-realms
npm run build:medivault
```

### Testing

```bash
# Run all tests
npm test

# Run core tests only
npm run test:core
```

### Type Checking

```bash
# Check all packages
npm run typecheck
```

## Configuration Details

### TypeScript
- Strict mode enabled
- ES2022 target
- ESM modules
- Full type checking with no implicit any

### ESBuild
- Fast compilation
- Source maps enabled
- Bundle optimization
- Platform: Node.js 18+

### Jest + fast-check
- Property-based testing with fast-check
- Minimum 100 iterations per property test
- ESM support via ts-jest
- Coverage reporting enabled

## Next Steps

After setup, you can begin implementing the core skeleton components:
1. Logger and error handling
2. Event bus
3. State manager
4. Storage abstraction
5. Universal router
6. Plugin system
7. Application bootstrap

Each component should be implemented with corresponding property-based tests.
