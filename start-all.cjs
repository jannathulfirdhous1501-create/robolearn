#!/usr/bin/env node

/**
 * RoboLearn Full-Stack Runner
 * Starts both the backend API server (port 4000) and frontend client (port 3000) concurrently.
 */

const { spawn, execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const net = require('net');

const ROOT_DIR = __dirname;
const CLIENT_DIR = path.join(ROOT_DIR, 'client');
const SERVER_DIR = path.join(ROOT_DIR, 'server');
const CORE_DIR = path.join(ROOT_DIR, 'packages', 'circuit-core');

console.log('\x1b[36m%s\x1b[0m', '============================================================');
console.log('\x1b[1m\x1b[35m%s\x1b[0m', '               ROBOLEARN FULL-STACK PLATFORM               ');
console.log('\x1b[36m%s\x1b[0m', '============================================================');
console.log('  🌐 Frontend:      \x1b[32mhttp://localhost:3000\x1b[0m');
console.log('  ⚙️  Backend API:   \x1b[34mhttp://localhost:4000\x1b[0m');
console.log('  🔐 Admin Portal:  \x1b[33mhttp://localhost:3000/admin/login\x1b[0m');
console.log('  👤 Admin Login:   \x1b[33madmin@robolearn.local / Admin@1234\x1b[0m');
console.log('\x1b[36m%s\x1b[0m', '============================================================\n');

// 1. Ensure circuit-core is built
if (!fs.existsSync(path.join(CORE_DIR, 'dist', 'index.js'))) {
  console.log('\x1b[33m[SETUP]\x1b[0m Building circuit-core simulation package...');
  try {
    execSync('npm run build:core', { cwd: ROOT_DIR, stdio: 'inherit' });
    console.log('\x1b[32m[SETUP]\x1b[0m Circuit core built successfully.\n');
  } catch (err) {
    console.error('\x1b[31m[ERROR]\x1b[0m Failed to build circuit-core. Continuing anyway...');
  }
}

// 2. Check MongoDB port
const checkMongo = new Promise((resolve) => {
  const socket = new net.Socket();
  socket.setTimeout(1200);
  socket.on('connect', () => {
    socket.destroy();
    resolve(true);
  });
  socket.on('error', () => {
    socket.destroy();
    resolve(false);
  });
  socket.on('timeout', () => {
    socket.destroy();
    resolve(false);
  });
  socket.connect(27017, '127.0.0.1');
});

checkMongo.then((mongoRunning) => {
  if (mongoRunning) {
    console.log('\x1b[32m[DATABASE]\x1b[0m MongoDB is running on port 27017.');
  } else {
    console.log('\x1b[33m[DATABASE WARNING]\x1b[0m MongoDB is not responding on 127.0.0.1:27017.');
    console.log('  Please ensure your local MongoDB service is started (`net start MongoDB` or `mongod`).\n');
  }

  // 3. Start Backend Server
  console.log('\x1b[34m[SERVER]\x1b[0m Starting Backend API on port 4000...');
  const isWin = process.platform === 'win32';
  const npmCmd = isWin ? 'npm.cmd' : 'npm';

  const serverProc = spawn(npmCmd, ['run', 'dev', '-w', 'server'], {
    cwd: ROOT_DIR,
    shell: true,
    stdio: ['inherit', 'pipe', 'pipe'],
    env: { ...process.env, PORT: '4000' }
  });

  serverProc.stdout.on('data', (data) => {
    process.stdout.write(`\x1b[34m[SERVER]\x1b[0m ${data.toString()}`);
  });

  serverProc.stderr.on('data', (data) => {
    process.stderr.write(`\x1b[34m[SERVER]\x1b[0m ${data.toString()}`);
  });

  serverProc.on('exit', (code) => {
    console.log(`\x1b[34m[SERVER]\x1b[0m Process exited with code ${code}`);
  });

  // 4. Start Client Dev Server
  console.log('\x1b[32m[CLIENT]\x1b[0m Starting Frontend Vite Dev Server on port 3000...');
  const clientProc = spawn(npmCmd, ['run', 'dev', '-w', 'client', '--', '--open=false'], {
    cwd: ROOT_DIR,
    shell: true,
    stdio: ['inherit', 'pipe', 'pipe'],
    env: { ...process.env, PORT: '3000' }
  });

  clientProc.stdout.on('data', (data) => {
    process.stdout.write(`\x1b[32m[CLIENT]\x1b[0m ${data.toString()}`);
  });

  clientProc.stderr.on('data', (data) => {
    process.stderr.write(`\x1b[32m[CLIENT]\x1b[0m ${data.toString()}`);
  });

  clientProc.on('exit', (code) => {
    console.log(`\x1b[32m[CLIENT]\x1b[0m Process exited with code ${code}`);
  });

  // 5. Clean Exit Handling
  function shutdown() {
    console.log('\n\x1b[33m[SHUTDOWN]\x1b[0m Stopping RoboLearn servers...');
    try {
      if (isWin) {
        if (serverProc.pid) execSync(`taskkill /pid ${serverProc.pid} /T /F`, { stdio: 'ignore' });
        if (clientProc.pid) execSync(`taskkill /pid ${clientProc.pid} /T /F`, { stdio: 'ignore' });
      } else {
        serverProc.kill('SIGTERM');
        clientProc.kill('SIGTERM');
      }
    } catch (e) {}
    process.exit(0);
  }

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
});
