import { spawn } from 'node:child_process';
import net from 'node:net';

const procs = [];
const REQUIRED_PORTS = [3000, 3001, 5173];

function run(name, cmd, args, cwd) {
  const child = spawn(cmd, args, {
    cwd,
    stdio: 'inherit',
    shell: true,
  });
  child.on('exit', (code) => {
    if (code !== 0) {
      // If one server crashes, stop the rest.
      shutdown(code);
    }
  });
  procs.push({ name, child });
}

function shutdown(code = 0) {
  for (const { child } of procs) {
    if (!child.killed) child.kill();
  }
  process.exit(code);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

function isPortBusy(port) {
  return new Promise((resolve) => {
    const tester = net
      .createServer()
      .once('error', () => resolve(true))
      .once('listening', () => {
        tester.close(() => resolve(false));
      })
      .listen(port, '0.0.0.0');
  });
}

async function validatePorts() {
  const busy = [];
  for (const port of REQUIRED_PORTS) {
    // eslint-disable-next-line no-await-in-loop
    const inUse = await isPortBusy(port);
    if (inUse) busy.push(port);
  }
  if (busy.length) {
    console.error(
      `[dev-all] Port(s) already in use: ${busy.join(', ')}.\n`
      + 'Stop existing processes on these ports and retry.',
    );
    process.exit(1);
  }
}

const root = process.cwd();

await validatePorts();
run('backend', 'npm', ['run', 'dev'], root);
run('dashboard', 'npm', ['run', 'dashboard'], root);
run('landing', 'npm', ['--prefix', 'landingpage-codespaces-', 'run', 'dev'], root);
