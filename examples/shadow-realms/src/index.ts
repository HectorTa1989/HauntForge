// Shadow Realms - Real-time multiplayer game demo
import { HauntForgeApp, Plugin, Action, RouteContext } from '@hauntforge/core';

// Game State Plugin
const GameStatePlugin: Plugin = {
  name: 'game-state',
  version: '1.0.0',
  install: async (app: any) => {
    // Initialize game state
    app.state.registerReducer('PLAYER_JOIN', (state: any, action: Action) => ({
      ...state,
      players: [...(state.players || []), action.payload]
    }));

    app.state.registerReducer('PLAYER_MOVE', (state: any, action: Action) => ({
      ...state,
      players: state.players.map((p: any) => 
        p.id === action.payload.id ? { ...p, position: action.payload.position } : p
      )
    }));

    app.logger.info('GameState plugin installed');
  }
};

// Game Routes Plugin
const GameRoutesPlugin: Plugin = {
  name: 'game-routes',
  version: '1.0.0',
  install: async (app: any) => {
    // Player join route
    app.router.route('player:join', async (ctx: RouteContext) => {
      const player = { id: ctx.data.playerId, name: ctx.data.name, position: { x: 0, y: 0 }, health: 100 };
      app.state.dispatch({ type: 'PLAYER_JOIN', payload: player });
      await app.events.emit('player:joined', player);
      return { success: true, player };
    });

    // Player move route
    app.router.route('player:move', async (ctx: RouteContext) => {
      app.state.dispatch({ type: 'PLAYER_MOVE', payload: ctx.data });
      await app.events.emit('player:moved', ctx.data);
      return { success: true, position: ctx.data.position };
    });

    // Get game state route
    app.router.route('game:state', async () => {
      return app.state.getState();
    });

    app.logger.info('GameRoutes plugin installed');
  }
};

// Create and start the game server
async function startGameServer() {
  const app = new HauntForgeApp({
    name: 'Shadow Realms',
    type: 'game-server'
  });

  // Install plugins
  await app.use(GameStatePlugin);
  await app.use(GameRoutesPlugin);

  // Listen for player events
  app.events.on('player:joined', (player) => {
    console.log(`🎮 Player joined: ${player.name} (ID: ${player.id})`);
  });

  app.events.on('player:moved', (data) => {
    console.log(`🏃 Player ${data.id} moved to (${data.position.x}, ${data.position.y})`);
  });

  // Start the app
  await app.start();

  console.log('\n🎮 Shadow Realms Game Server Running!\n');
  console.log('=== Demo Simulation ===\n');

  // Simulate some game actions
  await simulateGameplay(app);

  // Graceful shutdown
  setTimeout(async () => {
    console.log('\n=== Shutting down server ===');
    await app.stop();
    console.log('✅ Server stopped gracefully');
  }, 3000);
}

async function simulateGameplay(app: HauntForgeApp) {
  // Player 1 joins
  const player1 = await app.router.resolve('player:join', { 
    playerId: 'p1', 
    name: 'DarkKnight' 
  });
  console.log('Player 1 joined:', player1);

  await sleep(500);

  // Player 2 joins
  const player2 = await app.router.resolve('player:join', { 
    playerId: 'p2', 
    name: 'ShadowMage' 
  });
  console.log('Player 2 joined:', player2);

  await sleep(500);

  // Player 1 moves
  await app.router.resolve('player:move', { 
    id: 'p1', 
    position: { x: 10, y: 5 } 
  });

  await sleep(500);

  // Player 2 moves
  await app.router.resolve('player:move', { 
    id: 'p2', 
    position: { x: 8, y: 12 } 
  });

  await sleep(500);

  // Get final game state
  const gameState = await app.router.resolve('game:state');
  console.log('\n📊 Final Game State:', JSON.stringify(gameState, null, 2));
}

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Start the server
startGameServer().catch(console.error);
