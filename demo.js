#!/usr/bin/env node

// Demo runner script for HauntForge examples
import { spawn } from 'child_process';

const demos = [
  {
    name: '🎮 Shadow Realms (Multiplayer Game)',
    path: 'examples/shadow-realms/dist/index.js',
    description: 'Real-time game server with player management'
  },
  {
    name: '🏥 MediVault (Medical Records)',
    path: 'examples/medivault/dist/index.js',
    description: 'HIPAA-compliant medical records system'
  }
];

async function runDemo(demo) {
  console.log('\n' + '='.repeat(60));
  console.log(demo.name);
  console.log(demo.description);
  console.log('='.repeat(60) + '\n');

  return new Promise((resolve) => {
    const child = spawn('node', [demo.path], {
      stdio: 'inherit',
      shell: true
    });

    child.on('close', (code) => {
      console.log(`\n✅ ${demo.name} completed (exit code: ${code})\n`);
      resolve();
    });
  });
}

async function runAllDemos() {
  console.log('\n🚀 HauntForge Demo Runner\n');
  console.log('Running both example applications to showcase the skeleton...\n');

  for (const demo of demos) {
    await runDemo(demo);
    // Small delay between demos
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  console.log('\n' + '='.repeat(60));
  console.log('🎉 All demos completed!');
  console.log('='.repeat(60));
  console.log('\nBoth applications built on the same ~337 line skeleton!');
  console.log('See DEMO.md for more information.\n');
}

runAllDemos().catch(console.error);
