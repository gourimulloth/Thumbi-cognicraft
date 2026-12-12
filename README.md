# Thumbi — your companion

A Malayalam/English voice companion for older adults, with the existing cream-and-gold kasavu design and static elephant mascot. Includes voice/text chat, family photo reminiscence, browser-local medicine/meal reminders, optional mood check-in, real aggregate recall chart, and a local Telegram summary/fall-simulation integration. This is a single-household hackathon prototype, not diagnosis, verified medication monitoring or emergency care.

## Use it

Choose മലയാളം or English. All copy, microphone recognition and spoken prompts follow the selected language. Tap the large mic to speak; use Type instead where recognition is unsupported. Thumbi gives short gentle replies. Browser speech defaults to pitch 1.0 and rate 0.85, prefers Google/Natural/Online-labelled voices within the selected language, and pauses briefly between sentences. A matching voice must be installed on the actual device; a visible fallback explains unavailable speech.

Talk keeps the elephant, latest exchange and large mic together. Voice settings, Type instead and Help are three labelled icon controls below the mic. History opens recent ordinary messages from this chat only; New chat, language switching and page exit clear them. Family contains the summary, trend chart, photos, reminder setup/records, optional mood, simulation and full privacy notes. Reminder and fall dialogs remain available on Talk and Family.

After each successful chat reply, three optional recall questions appear inline in the latest-message card and use the existing mic/text input. Skip is always available; Help retains a manual Try control. The short Talk notice truthfully states that raw answers are not saved but summary indicators are stored; Family has the full explanation. Raw answers are cleared and never enter Gemini/history or storage. Only completed-check counts, delays and repetition indicators are aggregated locally. Meals and fictional sample-photo names are unscored. The Family chart uses the last seven IST dates, with missing data **Not assessed**, never invented sample data or automatic red.

The accepted illustrative score is `round(70*matches/scored + 20*timely/total + 10*(1-repeated/total))`, green >=80, yellow >=50, red below 50. It is **unvalidated**; simple text matching can miss correct answers, and timing includes speaking/typing. These are **changes to discuss with a doctor, not a diagnosis**.

Mood is an optional Good / Okay / Low self-report on Family. Reminders show/speak only while Talk or Family is open and the device can play sound; I took it records a self-report, not proof of ingestion. The family summary counts due confirmations and overdue **not confirmed** occurrences, not definite taken/missed tablets. Reminder snapshots sync while either page is open. Missing/stale sync is identified in the summary rather than assumed adherence. User voice duration uses browser speech-activity events, not chat length or silence waiting for recognition. Unsupported timing is Unknown. Typing and Thumbi’s voice are excluded.

Manus runtime TTS availability could not be verified: required runtime credentials were absent in the checked environments. Cloud TTS has not been enabled or implemented; the app continues with the browser speech behavior above.

## Telegram and fall simulation

Protected `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` are loaded only by the server. The family must start the bot in a private chat or add it to the intended group. The app sends only to this fixed destination; no token or chat ID is returned to the browser.

The local Node server sends one daily summary at **8:00 PM Asia/Kolkata** with mood, medicine confirmations/not-confirmed counts and sync timestamp, unvalidated weekly recall colour or Not assessed, and approximate speech minutes. It excludes raw answers, chat transcripts, photos, stories, family names and medicine names. It can send while the page is closed **only if this computer, Node server and internet remain running**. It cannot guarantee delivery during sleep, shutdown, offline periods or a closed server. It does not create an OS startup task. It may catch up the current evening after restart, not days missed offline.

Family’s **Send test summary now** sends a clearly labelled test only when pressed, to that same configured destination. The guarded local route accepts a request UUID and language, never arbitrary text or a recipient. Separate persisted deduplication and a one-minute cooldown prevent duplicate/rapid sends without consuming the scheduled 8 PM summary. Failed or uncertain delivery is shown honestly; no automatic test resend is made. Automated verification uses mocked Telegram only.

**Simulate fall** is intentionally a test, not fall detection. It speaks “Are you okay?” in the selected language and starts a server-owned 30-second deadline. Press the very large **I’m fine** button before the deadline; the response must reach the server in time. Otherwise it sends a clearly labelled **SIMULATION — no response** Telegram alert. Closing/refreshing the page, Escape, new chat or changing language does not cancel the timer. A server restart can delay delivery. Network failure may prevent a response from arriving; the UI shows this honestly. Never rely on the simulation for emergency response.

Telegram success means API acceptance, not a family member reading the message. Normal ticks/restarts are deduplicated. Known-safe transient rejections receive bounded retries. Network/timeout outcomes may be uncertain and are not automatically resent because sendMessage has no idempotency key. The app distinguishes saved credentials, pending, accepted, failed and uncertain outcomes. No live Telegram message is sent by automated tests.

## Development and privacy

Node.js 22+; no third-party runtime dependencies or installation step. Manus runs the declared `web` command on the Session port—do not start a duplicate server. Protected environment values are injected, not written into source. For ordinary development outside Manus, privately fill `.env` from the blank `.env.example` and use `npm run dev`.

```sh
npm run check
npm test
```

Care APIs are **local-only**: loopback socket, localhost Host, same-origin checks and an ephemeral mutation capability header. Local care is disabled in production/nonloopback entrypoint mode. These are not public authentication. Do not expose this prototype publicly or on a LAN with real records. Public hosting requires separately approved authentication, durable database storage and scheduler setup; it is not part of this change.

Care data lives in ignored `data/care.json` with at most 30 days of aggregate records and delivery state, atomically written and excluded from checkpoints. Ordinary OS account permissions apply; files are not encrypted. Corrupt/unreadable state disables sending rather than resetting delivery history. Browser reminder schedules/confirmations remain in this origin’s localStorage; photos have a separate local JSON store. This is one household/browser, not multi-user sync.

Recent ordinary chat exists only in browser memory; browser recognition may send audio to its vendor, and ordinary chat/history plus photo-story context go to Gemini. Care aggregates/recall answers are not sent to Gemini. Keep Google AI Studio billing disabled; no paid fallback is used. Obtain the person’s permission and avoid sensitive disclosures in ordinary chat.

Tests use fictional input and mocked Gemini/Telegram. Real microphone availability, audible selected-language prompts and live Telegram receipt need testing on the user’s device. A saved Manus version is not publication; this change is not published.

## References

- [Telegram Bot API](https://core.telegram.org/bots/api)
- [Gemini generateContent API](https://ai.google.dev/api/generate-content)
- [Browser SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)
- [Browser SpeechSynthesis](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis)
