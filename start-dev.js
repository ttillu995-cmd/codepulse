const { spawn } = require('child_process');
const path = require('path');

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

const procs = [];

function startService(name, cwd, args) {
  const child = spawn(npmCmd, args, {
    cwd,
    stdio: 'inherit',
    shell: isWin
  });
  child.on('exit', (code) => {
    if (code !== null && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });
  procs.push(child);
  return child;
}

console.log('Starting CodePulse backend and frontend...');
startService('backend', path.join(__dirname, 'backend'), ['run', 'dev']);
startService('frontend', path.join(__dirname, 'frontend'), ['run', 'dev']);

const shutdown = () => {
  for (const p of procs) {
    if (!p.killed) p.kill('SIGINT');
  }
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
