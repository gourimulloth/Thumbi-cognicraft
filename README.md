# Thuna — your companion

A calm, single-screen Malayalam and English voice companion for elderly people. The app has a large microphone, a language toggle, visible conversation text, spoken Gemini replies, and a type-instead fallback. It is a sample-only hackathon prototype, not medical advice or emergency care.

## Try it

Choose English or മലയാളം. Tap the microphone, allow microphone access, and speak. Tap again to finish, or pause to let the browser finish recognition. Your words appear on screen; Gemini's short, gentle reply is displayed and read aloud. You can interrupt a reply with the microphone, replay it with **Read aloud**, or use **Stop speaking**. **New conversation** clears the in-memory chat.

The app never starts recording on its own. Language changes cancel listening, pending requests and playback, and start a fresh conversation. If a Gemini request fails, the app keeps your words in the typing field so you can resend them; it never invents a fallback AI reply.

## Development

Node.js 22 or later is required (tested with Node 24). There are no third-party runtime dependencies and no installation step is needed.

The Manus-managed preview uses the protected `GEMINI_API_KEY` value and a Session-local port. Development is started by Manus's declared dev command; do not run a second server on the same port.

For ordinary local development outside Manus, copy `.env.example` to `.env` and privately add your key. Never commit `.env`. Then run:

```sh
npm run dev
```

The default local listener is `127.0.0.1:3000`. Override `HOST` and `PORT` through the process environment when needed. The server never silently changes ports. Production Docker listens on `0.0.0.0`, honors `PORT`, and exposes `/api/health` for readiness.

```sh
npm run check
npm test
```

## How it works

`public/app.js` manages four states: ready, listening, thinking and speaking. `public/speech.js` wraps the browser's SpeechRecognition and SpeechSynthesis APIs. The browser sends only transcribed text and up to four recent exchanges to `POST /api/chat`. `server/app.mjs` validates and bounds the payload; `server/companion.mjs` calls Gemini using a server-only environment key. The base prompt is exactly the one requested, with language and no-diagnosis instructions added. A small formatter limits the displayed reply to three sentences and stops after its first question.

`GEMINI_MODEL` defaults to the documented free-tier `gemini-3.5-flash-lite`. Keep the Google AI Studio project on its free tier **with billing disabled**. The app uses no paid fallback or automatic upgrade. Google controls model availability and quotas; a quota or configuration error is shown clearly. A key from a billing-enabled project may incur Google's charges even for a free-tier-capable model, so the key's account configuration matters.

## Browser and language limits

Browser speech recognition is not supported everywhere. Try a supported Google Chrome browser with internet access. The Manus embedded preview may not expose SpeechRecognition; the type-instead path remains usable. If needed, open the running site in a supported external browser. Microphone access requires HTTPS or localhost and permission from the user.

English uses `en-IN`; Malayalam uses `ml-IN`. For speech synthesis, a matching language voice must be available on the browser/device. The app waits for voices to load and never silently reads Malayalam with an English voice. If a Malayalam voice is missing, the reply stays visible and the app explains that a matching voice is needed. Voice availability and real microphone behavior must be checked on the elderly user's actual device.

## Data and scope

Use **sample conversations only**, not real patient data. Thuna does not save audio or transcripts, use localStorage, or maintain a database. Recent chat exists in browser memory and disappears on reload, reset or language change. Browser recognition may send audio to its own service; transcript/history go to Gemini, whose free-tier terms may allow data use for product improvement. Do not claim the whole flow is local or private.

This build covers the requested voice-chat slice only. Family-photo reminiscence, medicine/meal reminders, memory trends and Telegram summaries are not implemented. The companion never claims to diagnose dementia; memory concerns are “changes to discuss with a doctor.”

## References

- [Gemini generateContent API](https://ai.google.dev/api/generate-content)
- [Gemini free-tier pricing](https://ai.google.dev/gemini-api/docs/pricing)
- [MDN SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)
- [MDN SpeechSynthesis](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis)
