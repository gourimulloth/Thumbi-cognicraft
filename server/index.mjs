import { loadEnvFile } from 'node:process';
import { isIP } from 'node:net';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.mjs';
import { createCareService } from './care.mjs';

// Optional for ordinary local development; Manus injects protected values directly.
try { loadEnvFile(); } catch (error) { if (error.code !== 'ENOENT') throw error; }

const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '127.0.0.1';
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('Invalid PORT');

function isLiteralLoopback(value) {
  const address = value.toLowerCase().replace(/^\[|\]$/g, '').split('%')[0];
  if (isIP(address) === 4) return address.startsWith('127.');
  if (isIP(address) !== 6) return false;
  if (address === '::1') return true;
  const mapped = address.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  return Boolean(mapped && isIP(mapped[1]) === 4 && mapped[1].startsWith('127.'));
}

const careService = process.env.NODE_ENV !== 'production' && isLiteralLoopback(host)
  ? createCareService({ filePath: fileURLToPath(new URL('../data/care.json', import.meta.url)) })
  : null;
if (careService) await careService.init();

const listenHost = host.replace(/^\[|\]$/g, '');
const server = createApp({ careService });
server.requestTimeout = 30000;
server.headersTimeout = 10000;
server.on('error', error => {
  console.error(`Thumbi could not start (${error.code || 'server error'}).`);
  process.exit(1); // Never silently pick another port.
});
server.listen(port, listenHost, () => {
  careService?.start();
  console.log(`Thumbi is ready on ${listenHost}:${port}.`);
});
const stop = () => server.close(async () => {
  await careService?.close();
  process.exit(0);
});
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
