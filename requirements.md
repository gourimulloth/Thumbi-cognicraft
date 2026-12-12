# Thuna requirements

Build the requested voice-chat slice of the two-day hackathon app, not the wider future photo, reminder, trend or Telegram features.

## Main experience

- One very large microphone button on a calm, simple screen for elderly users.
- Malayalam and English toggle; Malayalam uses `ml-IN`, English uses `en-IN` for speech recognition and playback. The screen's essential instructions and controls change with the selected language.
- One tap listens; another tap finishes. Speech-to-text is visible before and after sending, Gemini's reply is visible and read aloud automatically when a compatible browser voice is available.
- Show ready, listening, thinking and speaking states in text, not only color. Do not record automatically or create overlapping listening/API/speaking sessions.
- Use this exact base system prompt: "You are a warm, patient companion for an elderly person. Speak in short, simple sentences. Ask one question at a time. Never correct them. If they seem confused, reassure them gently."
- Add a selected-language instruction and the project safety boundary: never claim to diagnose dementia; describe memory concerns only as changes to discuss with a doctor. Gentle companion, not medical advice or emergency care.
- Short response cap and a single-question formatting guard. Limit in-memory history to recent turns; never use real patient data.

## Accessibility and honest fallbacks

- Large fonts, high contrast, touch-friendly controls, keyboard support, visible focus, meaningful labels and live status text.
- Never request microphone permission except after a user action. Tell the user how to allow access if it is denied.
- Browser recognition is not universally supported. Explain the limitation and provide a type-instead path.
- Malayalam speech playback requires a Malayalam voice on the browser/device. Do not silently use an English voice for Malayalam; display the reply and explain the missing voice. Include read-again and stop-speaking controls.
- Replay never starts listening. Language change and New conversation cancel all in-flight activity and clear the conversation.
- Provide recovery for no speech, network failures, unsupported language, API timeout, invalid key and free-tier quota exhaustion. Never replace a failed Gemini request with a fake AI reply.

## Privacy and services

- Gemini uses a server-only `GEMINI_API_KEY` environment variable, configured through protected Manus input; no keys in code, browser responses, source control or logs.
- Use documented free-tier Gemini and free browser speech APIs only. No paid fallback. Billing must remain disabled in Google AI Studio; rates and availability are controlled by Google.
- Sample conversations only. Explain that speech may be processed by the browser's recognition service, and transcript/history are sent to Gemini. The app itself saves no recordings or conversations; no database.
- Validate and limit request bodies and history, apply modest request throttling, provide unauthenticated readiness and route manifest.
- Keep code simple and easy to explain; add repeatable tests for server behavior and reply rules. Verify HTTP and code diagnostics; real microphone and device voice behavior require the user's browser.
