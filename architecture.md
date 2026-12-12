# Ormma architecture

## Approach

A dependency-free Node.js server serves a lightweight HTML, CSS, and JavaScript web app. The browser manages one-touch speech recognition and speech synthesis through the Web Speech API. The server calls Gemini's `generateContent` REST endpoint with `process.env.GEMINI_API_KEY`, defaulting to the free-tier `gemini-3.5-flash-lite` model (overridable via `GEMINI_MODEL`). No paid services, database, authentication, or third-party runtime packages are used.

## Structure

- `server/app.mjs`: HTTP routes (`/api/health`, `/api/chat`), strict input validation, request throttling, and static file serving.
- `server/companion.mjs`: exact requested system prompt, Malayalam/English language rules, short single-question formatting, and Gemini REST call.
- `server/index.mjs`: environment loading and strict-port server startup (`127.0.0.1` on the Session port locally; `0.0.0.0` honoring `PORT` in Docker).
- `public/index.html`, `public/styles.css`, `public/app.js`: uncluttered, centered, Kerala kasavu single-screen UI with 24px+ bilingual labels.
- `public/speech.js`: browser SpeechRecognition and SpeechSynthesis helpers.
- `public/ormma-avatar.png`: user-supplied static companion illustration.
- `tests/`: persistent Node tests for companion rules, real HTTP routes, and speech wrappers.

## Design

**Design Movement:** Kerala kasavu handloom warmth — calm, dignified, uncluttered editorial simplicity inspired by traditional off-white cotton and woven antique gold zari.

**Core Principles:** One unmistakable centered flow (date -> Ormma -> big microphone -> conversation); minimum 24px typography everywhere; AAA-level ink contrast on warm cream; Malayalam first with clear English underneath.

**Color Philosophy:** Warm handloom cream (`#FBF6EB`) and pure warm ivory (`#FFFDF7`) reduce glare for older eyes. Woven kasavu gold (`#C9962E`, `#E2BE68`) provides familiar cultural warmth along borders and halos. Deep temple teak (`#1D150C`) and warm umber (`#4A3720`) guarantee high legibility, while deep antique bronze (`#6B4509`) anchors the primary microphone button and warm kumkum (`#8F2B1D`) marks active listening.

**Layout Paradigm:** Serene centered single-column composition with a subtle kasavu zari top border stripe, today's date and day prominently displayed at the top, Ormma's centered avatar portrait and status right in the middle, one very large microphone button directly beneath, and the latest exchange in a clean gold-trimmed ivory card below.

**Signature Elements:** Top woven kasavu gold border strip; static Ormma portrait framed in warm gold with simple CSS-only state rings; stacked Malayalam + English bilingual typography throughout.

**Interaction Philosophy:** One tap to speak, one tap to finish; zero autoplay, zero clutter, zero hidden gestures. Listening, thinking, and speaking states are always communicated in both text and gentle visual cues.

**Animation:** Strictly simple CSS effects on the static avatar image—a soft golden pulse/glow while listening (`ormma-listen-glow`), calm breathing thinking dots while thinking, and a gentle vertical bounce while speaking (`ormma-speak-bounce`). No lip-sync or complex animation; all motion disables cleanly under `prefers-reduced-motion`.

**Typography System:** System sans-serif stack with `Nirmala UI` and `Kartika` for crisp Malayalam script alongside clean English legibility, paired with `Georgia` for the Ormma wordmark. Every visible label and control is at least `24px`, with Ormma's replies at `28px–34px`.

**Brand Essence:** A familiar, patient voice of Kerala warmth—unhurried, respectful, reassuring.

**Brand Voice:** Gentle, short, everyday phrasing with one question at a time. Examples: “നമസ്കാരം. ഞാൻ കൂടെയുണ്ട്.” (“Hello. I’m here with you.”) and “സംസാരിക്കാൻ തൊടൂ” (“Tap to talk”).

**Wordmark & Logo:** Stacked bilingual `ഓർമ്മ` / `Ormma` mark paired with a fine kasavu gold zari bar. Signature brand color: antique kasavu gold (`#C9962E`) paired with deep bronze (`#6B4509`).
