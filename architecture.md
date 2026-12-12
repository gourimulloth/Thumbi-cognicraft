# Thuna architecture

## Approach

A dependency-free Node.js server serves a small HTML, CSS and JavaScript app. The browser handles one-touch speech recognition and speech synthesis through the Web Speech API. The server calls Gemini's generateContent REST endpoint using `process.env.GEMINI_API_KEY`; the credential is never returned to the browser. The default model is the documented free-tier `gemini-3.5-flash-lite`, configurable with `GEMINI_MODEL`. Keep the AI Studio project on its free tier with billing disabled. No paid fallback, database, authentication, background recording, or analytics SDK is added.

## Structure

- `server/app.mjs`: HTTP routes, bounded input validation, request throttling, static serving.
- `server/companion.mjs`: exact requested system prompt, language instruction, short reply formatting and provider call.
- `server/index.mjs`: environment loading and server startup; local preview binds to loopback with the Session port from the command.
- `public/index.html`, `public/styles.css`, `public/app.js`: accessible, responsive single screen.
- `public/speech.js`: browser recognition and voice selection helpers.
- `tests/`: persistent Node tests for real HTTP routes and companion rules; external Gemini isolated with a test-only provider function.

Conversation exists only in browser memory and resets on reload, language change, or New conversation. The server keeps no transcript, audio, patient profile, or chat logs. Only text and a short in-memory history go to Gemini. Browser recognition may send audio to its own recognition provider. Gemini free-tier data may be used by Google to improve its products; sample conversations only.

## Design

**Design movement:** warm editorial minimalism, inspired by a quiet Kerala veranda rather than a medical dashboard.

**Principles:** one unmistakable primary action; generous spacing; readable contrast and exceptionally large text; calm, honest feedback with no pressure to respond quickly.

**Palette:** warm ivory (`#f7f5ee`) and pale sage (`#edf2eb`) evoke familiar natural materials. Deep forest green (`#244a38`) anchors the microphone and readable headings; restrained clay highlights distinguish the user's speech. Color never communicates a state alone.

**Layout:** a quiet top bar with the handcrafted Thuna wordmark on the left and a large two-option language control on the right. An asymmetrical desktop composition places greeting, status and the 200px microphone on the left, with the latest spoken exchange on the right. Mobile stacks these in a single reading order. No unnecessary navigation, feature cards, or stock photography.

**Signature elements:** a simple sprouting-line companion mark; a soft circular microphone halo; fine dividing rules and an understated `YOUR EVERYDAY COMPANION` eyebrow.

**Interactions:** one tap starts listening, another tap finishes. Recording never starts automatically. Speaking stops before listening. Clear Thinking and Speaking states prevent overlapping requests. Read again and Stop speaking provide control. A discreet type-instead option remains available when recognition is unavailable.

**Animation:** only a slow microphone halo while listening and a small gentle state indicator. Respect `prefers-reduced-motion`; no autoplay audio or entrance animations.

**Typography:** Georgia for short English editorial headlines; system sans-serif with Nirmala UI and Kartika fallbacks for Malayalam and body text. Main conversational text is 28–36px, primary action labels 26px, secondary controls at least 20px. Controls are at least 56px tall with clear focus outlines.

**Brand essence:** a gentle voice beside you, in the language that feels like home. Patient, familiar, reassuring.

**Brand voice:** short human sentences, one question at a time. Examples: “I’m here. Take your time.” and “Tap the microphone. We can talk.”

**Wordmark:** a small leaf-like line mark with a bespoke lowercase serif `thuna` wordmark and a plain companion descriptor. Signature color: forest green.

## Managed delivery

Manus-managed website, server enabled, database disabled. Local preview is platform-managed and listens at the declared Session port on 127.0.0.1. Docker production uses PORT (default 3000) and 0.0.0.0. Publishing remains a separate user-controlled step. Save a tested version through separate Managed Git without changing user Git.
