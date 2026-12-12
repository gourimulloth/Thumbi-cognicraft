# Thumbi architecture

## Approach

A dependency-free Node.js ESM server serves static HTML/CSS/JavaScript and calls Gemini's REST API using a server-only environment key. Browser Web Speech APIs provide recognition and playback. There is no paid integration, authentication, or managed database. Use sample data only.

## Files and responsibilities

- `server/app.mjs`: static `/`, `/family`, `/about`, health, route manifest, validated/rate-limited chat, and photo CRUD.
- `server/companion.mjs`: Thumbi's friendly elephant persona, selected-language instructions, short replies, photo-story grounding, safety boundaries, and Gemini request.
- `server/photos.mjs`: localized sample photo memories plus validated photo store. Local JSON photo persistence is a prototype, not a durable production database.
- `server/index.mjs`: environment loading and strict port startup. Managed `web` command listens on Session port 3000 locally; Docker honors `PORT`.
- `public/index.html`, `public/app.js`: Talk UI, state/speech orchestration, photo selection, and language switching.
- `public/family.*`, `public/about.*`: localized Family and About pages.
- `public/i18n.js`, `public/date.js`: saved language, shared labels, localized photo fields, and live date/day display on all pages.
- `public/speech.js`: speech recognition/voice selection and playback (pitch 1.1, rate 0.9 defaults).
- `public/reminders.js`: browser-local daily medicine/meal schedules, due-minute polling, once-per-day occurrence keys, pending alert queue, localized dialog and speech, explicit acknowledgement records, and today's record.
- `tests/`: Node tests for domain rules, speech wrappers, reminder/date behavior, and local HTTP routes. Provider calls are mocked.

## Reminder ownership and limits

Reminders use the existing application's browser lifecycle, not Manus tasks or an external scheduler. Schedules (`thumbi-reminders`), occurrence keys (`thumbi-reminders-fired`), and acknowledgements (`thumbi-reminders-taken`, latest 300) live in localStorage on the current browser origin. Records include scheduled time plus actual local acknowledgement date/time. No reminder data is sent to Gemini. Poll every 15 seconds while the Talk page runs and check again on visibility return; daily times follow the device clock. Simultaneously due reminders are queued. Native `<dialog>` provides modal focus handling and a large primary confirmation; Not yet never writes a taken record.

A closed page, sleeping device, absent compatible voice, browser autoplay restriction, or disabled sound can prevent delivery. This is a hackathon demonstration, not clinical adherence monitoring. No claim of verified medicine ingestion is made. No service worker, push delivery, family sync, trends, or Telegram integration is introduced.

## Visual and interaction design

Preserve the Kerala kasavu identity: warm cream `#fbf6eb`, ivory `#fffdf7`, woven gold `#b68425`/`#d4a843`, and deep green `#163827`/`#244a38`. The centered column starts with a large date/day and top language toggle, then stacked തുമ്പി/Thumbi elephant wordmark, mascot, large mic, and clear cards. Minimum 24px typography; date 32px (30px on phones); prominent reminder confirmation about 100px high with 32px text. Native form fields and accessible focus outlines support simple interaction.

Only the logo and language choices are intentionally bilingual. All other copy follows the selected Malayalam or English mode instantly. Listening glow, thinking breath, and speaking bounce remain CSS-only on the static mascot; reduced motion disables animations. New reminders use the same palette, borders, rounded buttons, and responsive single-column layout.

## Security and deployment

`GEMINI_API_KEY` is environment-only, the CSP permits self-hosted scripts/styles and self/data images, and there are no inline scripts/styles. Automated checks stay on loopback with mock Gemini, not saved patient or photo data. Use Managed Git to save checkpoints and publish only when authorized. Browser-local reminder storage is separate per origin/device and is not durable shared hosting storage.
