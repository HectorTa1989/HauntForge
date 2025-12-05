import * as esbuild from 'esbuild';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

const targets = {
  core: {
    entryPoint: 'packages/core/src/index.ts',
    outfile: 'packages/core/dist/index.js',
    external: []
  },
  'shadow-realms': {
    entryPoint: 'examples/shadow-realms/src/index.ts',
    outfile: 'examples/shadow-realms/dist/index.js',
    external: ['ws']
  },
  medivault: {
    entryPoint: 'examples/medivault/src/index.ts',
    outfile: 'examples/medivault/dist/index.js',
    external: ['pg']
  }
};

async function build(target) {
  const config = targets[target];
  
  if (!config) {
    console.error(`Unknown target: ${target}`);
    console.log(`Available targets: ${Object.keys(targets).join(', ')}`);
    process.exit(1);
  }

  console.log(`Building ${target}...`);

  try {
    await esbuild.build({
      entryPoints: [join(rootDir, config.entryPoint)],
      bundle: true,
      platform: 'node',
      target: 'node18',
      format: 'esm',
      outfile: join(rootDir, config.outfile),
      external: config.external,
      sourcemap: true,
      minify: false,
      logLevel: 'info'
    });

    console.log(`✓ Built ${target} successfully`);
  } catch (error) {
    console.error(`✗ Build failed for ${target}:`, error);
    process.exit(1);
  }
}

async function buildAll() {
  for (const target of Object.keys(targets)) {
    await build(target);
  }
}

const targetArg = process.argv[2];

if (targetArg) {
  build(targetArg);
} else {
  buildAll();
}
