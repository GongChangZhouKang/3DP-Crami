import { spawnSync } from 'node:child_process';

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: 'inherit', shell: process.platform === 'win32', ...options });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run('node', ['scripts/sync-showroom-assets.mjs', '--tokens-only']);
run('npm', ['run', 'typecheck', '--prefix', 'apps/vue-showroom']);
run('npm', ['run', 'build', '--prefix', 'apps/vue-showroom']);
run('npm', ['run', 'build:embed', '--prefix', 'apps/vue-showroom']);
run('node', ['scripts/sync-showroom-assets.mjs']);
run('npm', ['run', 'build']);
