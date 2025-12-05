# HauntForge Quick Start 🚀

Get the demos running in 30 seconds!

## 1. Install & Build

```bash
npm install
npm run build
```

## 2. Run Demos

### Option A: Interactive Web UI (🌟 Recommended)
```bash
npm run demo:ui
```
Then open **http://localhost:3000** in your browser for an eye-catching interactive demo!

### Option B: Command Line Demos

**Run Both Sequentially:**
```bash
npm run demo
```

**Run Individual Demos:**
```bash
npm run demo:game      # Shadow Realms (Game Server)
npm run demo:medical   # MediVault (Medical Records)
```

## What You'll See

### 🎮 Shadow Realms Demo
- Players joining the game
- Real-time movement tracking
- Game state synchronization
- Event-driven gameplay

### 🏥 MediVault Demo
- Patient record creation
- Role-based access control
- Audit trail logging
- Security enforcement

## The Magic ✨

Both applications are built on the **same ~337 line skeleton**:
- Router (40 lines)
- State Manager (60 lines)
- Event Bus (45 lines)
- Storage (55 lines)
- Logger (35 lines)
- Errors (40 lines)
- Plugin System (16 lines)
- App Bootstrap (46 lines)

**Total: ~337 lines of core code**

## Next Steps

1. Check out `DEMO.md` for detailed information
2. Explore `packages/core/src/` to see the skeleton code
3. Look at `examples/*/src/index.ts` to see how plugins work
4. Run tests: `npm run test:core`
5. Build your own app using the skeleton!

---

**HauntForge** - One skeleton, infinite possibilities
