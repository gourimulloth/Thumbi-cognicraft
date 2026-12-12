# Ormma requirements

Build the requested voice-chat companion slice of the two-day hackathon app, not the wider future photo, reminder, trend, or Telegram features.

## Main experience

- Companion name is **Ormma** (`ഓർമ്മ`).
- Warm cream background with gold accents inspired by Kerala kasavu, high contrast, uncluttered single-column screen for elderly users.
- Show today's date and day prominently at the top in Malayalam with English underneath.
- Display the user-supplied companion image (`public/ormma-avatar.png`) centered as a static avatar with simple CSS effects only: a soft golden glow/pulse when listening, a calm thinking state, and a gentle CSS bounce when speaking. No lip-sync or complex animation.
- Place one very large microphone button directly below the avatar.
- Main labels appear in Malayalam with English underneath, at a minimum font size of 24px across visible UI controls and text.
- Malayalam and English voice toggle (`ml-IN` and `en-IN`) controls speech recognition, Gemini reply language, and spoken playback. Default to Malayalam (`ml`).
- One tap listens; another tap finishes. Speech-to-text is visible before and after sending, and Gemini's reply is visible and read aloud automatically when a compatible browser voice is available.
- Show ready, listening, thinking, and speaking states in text and avatar CSS state, never color alone. Never record automatically or allow overlapping sessions.
- Keep the exact base system prompt: "You are a warm, patient companion for an elderly person. Speak in short, simple sentences. Ask one question at a time. Never correct them. If they seem confused, reassure them gently."
- Add the selected-language instruction and safety boundary: never claim to diagnose dementia; describe memory concerns only as changes to discuss with a doctor. Gentle companion, not medical advice or emergency care.
- Enforce a short response cap and single-question formatting guard, limit in-memory history to recent turns, and use sample data only.

## Accessibility and honest fallbacks

- Minimum 24px font size, high contrast, large touch targets (>= 60px), keyboard support, visible focus outlines, meaningful ARIA labels, and live status text.
- Respect `prefers-reduced-motion` for all CSS avatar and button animations.
- Request microphone access only on user tap, with clear Malayalam and English guidance if permission is denied.
- Provide a clean Type instead fallback when browser speech recognition is unavailable or preferred.
- Wait for browser voices to load and never silently read Malayalam with an English voice; keep the reply visible and explain if a Malayalam voice is missing. Include Read aloud, Stop speaking, and New chat controls.
- Language switch and New chat cancel all in-flight activity and reset conversation state. Never replace a failed Gemini request with a fake AI reply.

## Privacy and services

- Gemini uses a server-only `GEMINI_API_KEY` environment variable through Manus protected secrets; no keys in code, browser responses, source control, or logs.
- Use documented free-tier Gemini (`gemini-3.5-flash-lite`) and free browser Web Speech APIs only, with no paid fallback.
- Sample conversations only; no database, no saved recordings, and clear privacy notes in Help.
- Validate and throttle chat requests on the server, keep `/api/health` unauthenticated, and serve `/manus-routes.json`.
