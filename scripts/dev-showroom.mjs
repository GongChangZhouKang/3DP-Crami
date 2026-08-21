import { spawn } from 'node:child_process';

const children = [];
const start = (command, args, env = process.env) => {
  const child = spawn(command, args, { stdio: 'inherit', shell: process.platform === 'win32', env });
  children.push(child);
  child.on('exit', code => { if (code && code !== 0) shutdown(code); });
};
const shutdown = (code = 0) => { for (const child of children) if (!child.killed) child.kill(); process.exit(code); };
process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

start('node', ['scripts/sync-showroom-assets.mjs', '--tokens-only']);
start('npm', ['run', 'dev', '--prefix', 'apps/vue-showroom']);
start('npm', ['run', 'dev'], { ...process.env, VITE_SHOWROOM_DEV_PROXY: '1' });
