import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { CompanionError } from './companion.mjs';

const svgDataUrl = svg => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;

const SAMPLE_POOKKALAM_SVG = svgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440">
  <defs>
    <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f7ecd2"/>
      <stop offset="100%" stop-color="#ebd5a7"/>
    </linearGradient>
  </defs>
  <rect width="640" height="440" fill="url(#bg1)"/>
  <rect x="20" y="20" width="600" height="400" rx="24" fill="none" stroke="#b68425" stroke-width="5"/>
  <circle cx="320" cy="245" r="122" fill="#234d35"/>
  <circle cx="320" cy="245" r="98" fill="#d9822b"/>
  <circle cx="320" cy="245" r="72" fill="#f2c14e"/>
  <circle cx="320" cy="245" r="46" fill="#fff8e8"/>
  <circle cx="320" cy="245" r="22" fill="#b84a27"/>
  <g fill="#2d5e41">
    <ellipse cx="145" cy="120" rx="48" ry="18" transform="rotate(-24 145 120)"/>
    <ellipse cx="495" cy="120" rx="48" ry="18" transform="rotate(24 495 120)"/>
  </g>
  <text x="320" y="82" text-anchor="middle" font-family="Georgia, serif" font-size="30" font-weight="700" fill="#163827">Onam Morning · Thrissur</text>
  <text x="320" y="400" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="22" fill="#2c4e3c">Sample Family Memory — Meera</text>
</svg>`);

const SAMPLE_TEA_SVG = svgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440">
  <defs>
    <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#efe6cf"/>
      <stop offset="100%" stop-color="#dde4d1"/>
    </linearGradient>
  </defs>
  <rect width="640" height="440" fill="url(#bg2)"/>
  <rect x="20" y="20" width="600" height="400" rx="24" fill="none" stroke="#b68425" stroke-width="5"/>
  <circle cx="490" cy="120" r="44" fill="#e5b856" opacity="0.75"/>
  <path d="M90 330 Q210 265 340 310 T560 300 L560 390 L90 390 Z" fill="#2f5d42" opacity="0.25"/>
  <rect x="235" y="210" width="110" height="86" rx="18" fill="#fffdf7" stroke="#8a6016" stroke-width="4"/>
  <path d="M345 228 h22 a18 18 0 0 1 0 36 h-22" fill="none" stroke="#8a6016" stroke-width="5"/>
  <path d="M210 302 h170" stroke="#8a6016" stroke-width="6" stroke-linecap="round"/>
  <path d="M270 192 q10 -18 0 -32 M300 188 q10 -18 0 -32" fill="none" stroke="#b68425" stroke-width="4" stroke-linecap="round"/>
  <text x="320" y="84" text-anchor="middle" font-family="Georgia, serif" font-size="30" font-weight="700" fill="#163827">Evening Tea · Kottayam</text>
  <text x="320" y="400" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="22" fill="#2c4e3c">Sample Family Memory — Arun &amp; Lakshmi</text>
</svg>`);

export const SAMPLE_PHOTOS = [
  {
    id: 'sample-meera-onam',
    name: 'Meera',
    relationship: 'Granddaughter / ചെറുമകൾ',
    story: 'Taken on Onam morning on the Thrissur veranda right after making a bright marigold and jasmine pookkalam together.',
    imageData: SAMPLE_POOKKALAM_SVG,
    isSample: true,
    createdAt: '2026-01-01T08:00:00.000Z',
  },
  {
    id: 'sample-arun-tea',
    name: 'Arun and Lakshmi',
    relationship: 'Son and Daughter-in-law / മകനും മരുമകളും',
    story: 'Taken during a quiet rainy evening by the coconut garden in Kottayam while sharing warm pazham pori and evening tea.',
    imageData: SAMPLE_TEA_SVG,
    isSample: true,
    createdAt: '2026-01-01T07:00:00.000Z',
  },
];

const ALLOWED_IMAGE_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

export function validatePhotoInput(body) {
  if (!body || typeof body !== 'object') {
    throw new CompanionError('invalid-photo', 400);
  }
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const relationship = typeof body.relationship === 'string' ? body.relationship.trim() : '';
  const story = typeof body.story === 'string' ? body.story.trim() : '';
  const imageData = typeof body.imageData === 'string' ? body.imageData.trim() : '';

  if (!name || name.length > 80 || !relationship || relationship.length > 80 || !story || story.length > 500) {
    throw new CompanionError('invalid-photo', 400);
  }
  if (!imageData || imageData.length > 650000 || !ALLOWED_IMAGE_RE.test(imageData)) {
    throw new CompanionError('invalid-photo', 400);
  }
  return { name, relationship, story, imageData };
}

export function createPhotoStore({ filePath = null } = {}) {
  let photos = null;

  async function ensureLoaded() {
    if (photos) return photos;
    if (filePath) {
      try {
        const raw = await readFile(filePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          photos = parsed;
          return photos;
        }
      } catch {
        // First run or missing file: initialize cleanly with sample memories.
      }
    }
    photos = SAMPLE_PHOTOS.map(item => ({ ...item }));
    return photos;
  }

  async function persist() {
    if (!filePath || !photos) return;
    try {
      await mkdir(dirname(filePath), { recursive: true });
      await writeFile(filePath, JSON.stringify(photos, null, 2), 'utf8');
    } catch {
      // Keep running in memory if the deployment filesystem is read-only.
    }
  }

  return {
    async list() {
      const items = await ensureLoaded();
      return items.map(item => ({ ...item }));
    },
    async add(input) {
      const clean = validatePhotoInput(input);
      const items = await ensureLoaded();
      if (items.length >= 20) {
        throw new CompanionError('photo-limit', 400);
      }
      const photo = {
        id: `photo_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        ...clean,
        isSample: false,
        createdAt: new Date().toISOString(),
      };
      items.unshift(photo);
      await persist();
      return { ...photo };
    },
    async remove(id) {
      const items = await ensureLoaded();
      const index = items.findIndex(item => item.id === id);
      if (index === -1) return false;
      items.splice(index, 1);
      await persist();
      return true;
    },
  };
}
