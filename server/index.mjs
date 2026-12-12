import { loadEnvFile } from 'node:process';
import { createApp } from './app.mjs';

// Optional for ordinary local development; Manus injects protected values directly.
try { loadEnvFile(); } catch (error) { if (error.code !== 'ENOENT') throw error; }

const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '127.0.0.1';
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('Invalid PORT');

const server = createApp();
server.requestTimeout = 30000;
server.headersTimeout = 10000;
server.on('error', error => {
  console.error(`Thumbi could not start (${error.code || 'server error'}).`);
  process.exit(1); // Never silently pick another port.
});
server.listen(port, host, () => console.log(`Thumbi is ready on ${host}:${port}.`));
process.on('SIGTERM', () => server.close(() => process.exit(0)));
process.on('SIGINT', () => server.close(() => process.exit(0)));
