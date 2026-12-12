# Thumbi requirements

Thumbi (തുമ്പി) is a two-day hackathon voice companion for older adults living alone in Kerala. Use sample data only. Keep code simple and dependency-free, with no paid integrations or real patient records.

## Experience and brand

- Preserve the centered Kerala kasavu cream-and-gold layout, dark green text, minimum 24px fonts, large buttons, and phone-friendly single column.
- Show today's local date and weekday in large text at the top; update if the page remains open after midnight.
- Stack തുമ്പി above Thumbi in the logo, with the small elephant mark. Use `public/thumbi-avatar.png` as a static mascot. Only simple CSS listening glow, thinking breath, and speaking bounce; respect reduced motion.
- Taglines: Malayalam “ഞാൻ ഓർക്കും, എന്നും കൂടെ”; English “Elephants never forget. Always by your side.”
- Prominent `[മലയാളം | English]` toggle on every page. Show only the selected language except the logo and the language choices themselves. Switch immediately and persist after refresh, preserving the earlier saved language when upgrading.

## Voice and conversation

- One large mic button. Recognize Malayalam (`ml-IN`) or English (`en-IN`), show the transcript, send it to Gemini via the server, display the reply, and speak it in the selected language.
- Thumbi is a gentle friendly elephant companion and warm friend, not a granddaughter. Speak in at most two short simple sentences with one question at a time. Never correct or quiz the person casually. Respond patiently to repetition. Do not invent family facts.
- Refer pain, dizziness, or emergencies to family or a doctor. Never diagnose dementia or other conditions; say “changes to discuss with a doctor”.
- Prefer a gentle compatible voice, pitch 1.1 and rate 0.9. Keep voice selection and pitch controls. Do not automatically read Malayalam in an English voice. Show an honest visual fallback if speech is unavailable.
- Preserve Type instead, Read aloud, Stop, and New chat. Cancel old requests and speech when switching language. Do not fake AI replies on failure.

## Family and About

- `/family`: photo upload with name, relationship, and story. Keep sample photos; show one per session on Talk. Only introduce the photo when asked or after several conversation turns.
- `/about`: show the exact user-provided English or Malayalam passage in the chosen language. It describes the intended companion scope; do not treat it as authorization to add unrequested features.

## Daily reminders

- On the Talk page, allow a medicine or meal reminder at a selected local time; repeat daily until removed. No dose recommendations, medication names, or real patient data are needed for this prototype.
- Pop up an accessible alert and speak it in the currently selected language while the Talk page is open and the device/browser can play audio. Do not promise closed-app, locked-phone, or sleep-mode delivery.
- Make the primary confirmation very large: “I took it” for medicine or “I ate” for a meal, with Malayalam equivalents.
- Record a confirmation only when explicitly pressed, including reminder type, scheduled time, local date, and actual acknowledgement time. Show today's record on the same screen. “Not yet” dismisses without a taken record.
- Keep schedules and records in this browser's localStorage; not synced to family devices or sent to the AI. Survive refresh. Alert once per reminder per day and queue simultaneous reminders rather than dropping them. Keep empty state and page-open/audio limitations visible.

## Services and verification

- Manus-managed website; checkpointing is not publication. Keep API keys only in environment variables, never code, logs, or browser responses.
- Gemini `gemini-3.5-flash-lite` via protected `GEMINI_API_KEY`; browser Web Speech API for recognition/playback. No third-party runtime dependencies.
- Validate and throttle chat input; keep health and route manifest available. Use mocked provider tests and local-only verification; do not send saved photo stories to external APIs in tests.
- Reminders are a hackathon prototype, not a reliable medication monitoring service, medical advice, or evidence of actual ingestion. Family trends and Telegram delivery are not implemented in this slice.
