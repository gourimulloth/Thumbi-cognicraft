import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, sep, extname } from 'node:path';
import { CompanionError, DEFAULT_MODEL, getCompanionReply } from './companion.mjs';
import { createPhotoStore } from './photos.mjs';
import { CareError } from './care.mjs';

const PUBLIC_DIR = resolve(fileURLToPath(new URL('../public/', import.meta.url)));
const DEFAULT_PHOTOS_FILE = resolve(fileURLToPath(new URL('../data/photos.json', import.meta.url)));
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon',
};

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

function loopbackAddress(address) {
  if (typeof address !== 'string') return false;
  const normalized = address.toLowerCase().replace(/^::ffff:/, '');
  return normalized === '::1' || /^127(?:\.\d{1,3}){3}$/.test(normalized);
}

function requestIsLocalSameOrigin(req) {
  if (!loopbackAddress(req.socket.remoteAddress)) return false;
  const rawHost = req.headers.host;
  if (typeof rawHost !== 'string' || !rawHost) return false;
  let hostUrl;
  try { hostUrl = new URL(`http://${rawHost}`); } catch { return false; }
  if (hostUrl.username || hostUrl.password || hostUrl.pathname !== '/' || hostUrl.search || hostUrl.hash) return false;
  const hostname = hostUrl.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (hostname !== 'localhost' && !loopbackAddress(hostname)) return false;
  if (String(req.headers['sec-fetch-site'] || '').toLowerCase() === 'cross-site') return false;
  const rawOrigin = req.headers.origin;
  if (rawOrigin === undefined) return true;
  if (typeof rawOrigin !== 'string' || rawOrigin === 'null') return false;
  let origin;
  try { origin = new URL(rawOrigin); } catch { return false; }
  if (origin.username || origin.password || origin.pathname !== '/' || origin.search || origin.hash) return false;
  const secure = Boolean(req.socket.encrypted);
  if (origin.protocol !== (secure ? 'https:' : 'http:')) return false;
  const originHost = origin.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  const hostPort = hostUrl.port || (secure ? '443' : '80');
  const originPort = origin.port || (origin.protocol === 'https:' ? '443' : '80');
  return originHost === hostname && originPort === hostPort;
}

async function readJson(req, maxBytes = 24000) {
  if (!req.headers['content-type']?.startsWith('application/json')) {
    throw new CompanionError('invalid-request', 415);
  }
  const buffers = [];
  let length = 0;
  for await (const chunk of req) {
    length += chunk.length;
    if (length > maxBytes) throw new CompanionError('too-long', 413);
    buffers.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(buffers).toString('utf8')); }
  catch { throw new CompanionError('invalid-request', 400); }
}

export function validateChat(body) {
  if (!body || !['ml', 'en'].includes(body.language) || typeof body.message !== 'string') {
    throw new CompanionError('invalid-request', 400);
  }
  const message = body.message.trim();
  if (!message || message.length > 1200) throw new CompanionError('invalid-request', 400);
  const history = body.history ?? [];
  if (!Array.isArray(history) || history.length > 8 || history.length % 2 !== 0) {
    throw new CompanionError('invalid-request', 400);
  }
  const safeHistory = history.map((entry, index) => {
    const expected = index % 2 === 0 ? 'user' : 'assistant';
    if (!entry || entry.role !== expected || typeof entry.text !== 'string' || !entry.text.trim() || entry.text.length > 1200) {
      throw new CompanionError('invalid-request', 400);
    }
    return { role: entry.role, text: entry.text.trim() };
  });
  let photoContext = null;
  if (body.photoContext !== undefined && body.photoContext !== null) {
    const ctx = body.photoContext;
    if (typeof ctx !== 'object') throw new CompanionError('invalid-request', 400);
    const name = typeof ctx.name === 'string' ? ctx.name.trim() : '';
    const relationship = typeof ctx.relationship === 'string' ? ctx.relationship.trim() : '';
    const story = typeof ctx.story === 'string' ? ctx.story.trim() : '';
    if (!name || name.length > 80 || !relationship || relationship.length > 80 || !story || story.length > 500) {
      throw new CompanionError('invalid-request', 400);
    }
    photoContext = { name, relationship, story };
  }
  if (body.calmMode !== undefined && typeof body.calmMode !== 'boolean') {
    throw new CompanionError('invalid-request', 400);
  }
  return { message, language: body.language, history: safeHistory, photoContext, calmMode: body.calmMode === true };
}

export function createApp({
  apiKey = process.env.GEMINI_API_KEY,
  model = process.env.GEMINI_MODEL || DEFAULT_MODEL,
  fetchImpl = fetch,
  rateLimit = 8,
  photoStore = createPhotoStore({ filePath: DEFAULT_PHOTOS_FILE }),
  careService = null,
} = {}) {
  const requests = new Map();
  return createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), geolocation=()');
    // No frame-ancestors restriction: the Manus preview embeds this page.
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; font-src 'self'; frame-src https://www.youtube-nocookie.com https://player.vimeo.com; object-src 'none'; base-uri 'self'; form-action 'self'");
    try {
      const pathname = decodeURIComponent(new URL(req.url || '/', 'http://localhost').pathname);
      if (req.method === 'GET' && pathname === '/api/health') {
        json(res, 200, { ok: true, geminiConfigured: Boolean(apiKey), model });
        return;
      }
      if (pathname === '/api/care' || pathname.startsWith('/api/care/')) {
        if (!careService) { json(res, 404, { error: 'not-found' }); return; }
        if (!requestIsLocalSameOrigin(req)) { json(res, 403, { error: 'invalid-request' }); return; }
        if (pathname === '/api/care' && req.method === 'GET') {
          json(res, 200, await careService.status());
          return;
        }
        if (req.method !== 'POST') { json(res, 405, { error: 'method-not-allowed' }); return; }
        const current = await careService.status();
        if (typeof req.headers['x-thumbi-care'] !== 'string' || req.headers['x-thumbi-care'] !== current.csrfToken) {
          json(res, 403, { error: 'invalid-request' }); return;
        }
        const body = await readJson(req, 32000);
        if (pathname === '/api/care/events') {
          json(res, 200, await careService.event(body));
          return;
        }
        if (pathname === '/api/care/fall') {
          json(res, 200, await careService.startFall(body));
          return;
        }
        if (pathname === '/api/care/fall/ack') {
          if (!body || typeof body !== 'object' || Array.isArray(body)
            || Object.keys(body).length !== 1 || typeof body.id !== 'string') throw new CareError('invalid-request', 400);
          json(res, 200, await careService.acknowledgeFall(body.id));
          return;
        }
        if (pathname === '/api/care/summary/test') {
          json(res, 200, { testSummary: await careService.testSummary(body) });
          return;
        }
        json(res, 404, { error: 'not-found' });
        return;
      }
      if (pathname === '/api/photos') {
        if (req.method === 'GET') {
          json(res, 200, { photos: await photoStore.list() });
          return;
        }
        if (req.method === 'POST') {
          if (req.headers['sec-fetch-site'] === 'cross-site') {
            json(res, 403, { error: 'invalid-request' }); return;
          }
          const body = await readJson(req, 800000);
          const photo = await photoStore.add(body);
          json(res, 201, { photo });
          return;
        }
        json(res, 405, { error: 'method-not-allowed' }); return;
      }
      if (pathname.startsWith('/api/photos/')) {
        if (req.method !== 'DELETE') { json(res, 405, { error: 'method-not-allowed' }); return; }
        if (req.headers['sec-fetch-site'] === 'cross-site') {
          json(res, 403, { error: 'invalid-request' }); return;
        }
        const id = pathname.slice('/api/photos/'.length);
        if (!id || id.includes('/')) { json(res, 400, { error: 'invalid-request' }); return; }
        const removed = await photoStore.remove(id);
        json(res, removed ? 200 : 404, removed ? { ok: true } : { error: 'not-found' });
        return;
      }
      if (pathname === '/api/chat') {
        if (req.method !== 'POST') { json(res, 405, { error: 'method-not-allowed' }); return; }
        if (req.headers['sec-fetch-site'] === 'cross-site') {
          json(res, 403, { error: 'invalid-request' }); return;
        }
        const input = validateChat(await readJson(req));
        const now = Date.now();
        // Use the socket address, never trust a caller-supplied forwarding header.
        const key = req.socket.remoteAddress || 'unknown';
        for (const [address, bucket] of requests) {
          if (now - bucket.start > 60000) requests.delete(address);
        }
        const bucket = requests.get(key) || { start: now, count: 0 };
        if (bucket.count >= rateLimit || (requests.size >= 2000 && !requests.has(key))) {
          res.setHeader('Retry-After', '60');
          json(res, 429, { error: 'rate-limit' }); return;
        }
        bucket.count += 1;
        requests.set(key, bucket);
        const reply = await getCompanionReply({ ...input, apiKey, model, fetchImpl });
        json(res, 200, { reply });
        return;
      }
      if (pathname.startsWith('/api/')) { json(res, 404, { error: 'not-found' }); return; }
      if (!['GET', 'HEAD'].includes(req.method || '')) { json(res, 405, { error: 'method-not-allowed' }); return; }
      if (pathname.split('/').some(part => part.startsWith('.') && part !== '')) {
        json(res, 404, { error: 'not-found' }); return;
      }
      const routes = { '/': 'index.html', '/family': 'family.html', '/family/': 'family.html', '/about': 'about.html', '/about/': 'about.html' };
      const page = routes[pathname] || `.${pathname}`;
      const file = resolve(PUBLIC_DIR, page);
      if (!file.startsWith(`${PUBLIC_DIR}${sep}`)) {
        json(res, 404, { error: 'not-found' }); return;
      }
      try {
        const content = await readFile(file);
        res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
        res.end(req.method === 'HEAD' ? undefined : content);
      } catch { json(res, 404, { error: 'not-found' }); }
    } catch (error) {
      if (res.destroyed || res.writableEnded) return;
      if (error instanceof CompanionError) json(res, error.status, { error: error.code });
      else if (error instanceof CareError) json(res, error.status, { error: error.code });
      else json(res, 500, { error: 'server-error' });
      // Never log transcripts, provider response bodies, or credentials.
    }
  });
}
