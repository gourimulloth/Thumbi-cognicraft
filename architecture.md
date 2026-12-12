# Thumbi architecture

## Approach

A dependency-free Node.js ESM server serves static HTML/CSS/JavaScript and calls Gemini's REST API using a server-only environment key. Browser Web Speech APIs provide recognition and playback. No paid integration or managed database is added. The owner approved real local aggregate reporting to Telegram as a single-household prototype; it is not a public health monitoring platform.

## Files and responsibilities

- `server/app.mjs`: static `/`, `/family`, `/about`, health, route manifest, validated/rate-limited chat, photo CRUD and guarded local care APIs.
- `server/companion.mjs`: Thumbi's friendly elephant persona, selected-language instructions, short replies, photo-story grounding, safety boundaries, and Gemini request.
- `server/photos.mjs`: localized sample photo memories plus validated photo store. Local JSON photo persistence is a prototype, not a durable production database.
- `server/index.mjs`: environment loading, strict port startup and local care scheduler lifecycle. Managed `web` listens on Session port 3000 locally; Docker honors `PORT` with care disabled.
- `public/index.html`, `public/app.js`: Talk UI, state/speech orchestration, photo selection, and language switching.
- `public/family.*`, `public/about.*`: localized Family and About pages.
- `public/i18n.js`, `public/date.js`: saved language, shared labels, localized photo fields, and live date/day display on all pages.
- `public/speech.js`: speech recognition, selected-language voice ranking (Google/Natural/Online names first), pitch 1.0/rate 0.85 defaults, and sentence-by-sentence playback with a short pause. English retains its existing recognition lifecycle; Malayalam uses `ml-IN`, a user-silence window, bounded restart after premature engine endings, and a 35-second hard cap.
- Manus runtime TTS was checked but enabling credentials/catalog availability could not be verified. The app continues to use browser speech with visible language-safe fallback, not an unimplemented cloud endpoint.
- `public/reminders.js`: browser-local daily medicine/meal schedules, due-minute polling, once-per-day occurrence keys, pending alert queue, localized dialog and speech, explicit acknowledgement records, and today's record.
- `public/routine.js`: separate browser-local daily activity schedule, localized fictional samples, normalization/time ordering, current/next selection, Family CRUD and Talk tap-to-speak card.
- `public/recall.js`: localized question dictionary, transient answer matching/timing helpers and illustrative scoring. Malayalam answers are participation-only and unscored; English matching is unchanged. Legacy fictional fixtures are pure test examples, not live chart data.
- `public/recall-talk.js`: try/skip actions, three-question progression, language-specific intro/answer feedback sequencing, complete-check aggregate emission and raw-answer clearing before the chat/history path.
- `public/recall-family.js`: real aggregate weekly score, labeled daily progress bars, empty/unknown states and expandable aggregate counts; never raw answers.
- `tests/`: Node tests for domain rules, speech wrappers, reminder/date behavior, and local HTTP routes. Provider calls are mocked.

## Reminder ownership and limits

Reminders use the existing application's browser lifecycle, not Manus tasks or an external scheduler. Family owns setup and today's records; both Talk and Family initialize the same reminder controller and alert dialog. The controller does not require a setup form to run. Schedules (`thumbi-reminders`), occurrence keys (`thumbi-reminders-fired`), and acknowledgements (`thumbi-reminders-taken`, latest 300) live in localStorage on the current browser origin. Records include scheduled time plus actual local acknowledgement date/time. No reminder data is sent to Gemini. Poll every 15 seconds while either page runs and reload schedules on visibility/storage changes; daily times follow the device clock. Simultaneously due reminders are queued. Native `<dialog>` provides modal focus handling and a large primary confirmation; Not yet never writes a taken record.

A closed page, sleeping device, absent compatible voice, browser autoplay restriction, or disabled sound can prevent the browser reminder appearing. No verified medicine-ingestion claim is made. No service worker or push reminder delivery is added. Reporting snapshots go separately to the local care server, whose daily Telegram timer has its own computer/server/internet limitations.

## Daily routine ownership and limits

The shared routine module uses only `thumbi-daily-routine` in localStorage, separate from reminder schedules/records and care reporting. It seeds four localized fictional examples only on first use; a persisted empty array stays empty. Items have an ID, a validated `HH:mm` time, selected-language labels and a sample flag. Family creates, edits and deletes through native fields/buttons and safe textContent rendering. Labels can be entered independently in Malayalam and English; a missing translation uses a localized generic activity name, never the other language's text. Editing a sample turns it into a custom item.

Now means the latest item at or before the current local minute today, not a completion claim. Next means the first later item or the first item tomorrow; before today's first item, Now is empty. Talk uses a large native button card with selected-language time/name/sample labels. It renders each minute, on language/storage changes and on foreground/pageshow return; tap refreshes before speaking. Pagehide clears the minute timer and pageshow restores it for browser back/forward caching. Existing `playText()` supplies the selected locale, voice, pitch, rate and retry/fallback without Gemini calls. Active listening/thinking/recall and modal alerts take priority. No alarms, care events, Telegram payloads or completion records are generated by routines. Scoped CSS reuses the cream/gold/green palette and naturally stacks on phones.

## Recall ownership and limits

The Talk controller starts recall after a successful ordinary chat reply finishes speaking or shows its visual fallback. It asks one local question at a time via the existing reply, mic, and text UI; no extra AI calls are made for recall. Timing is approximate elapsed time from question speech completion/fallback to answer submission, including speaking/typing time. Repetition is exact NFKC-normalized answer equality within the same three questions. English day/name matching is a simple local demonstration, not robust semantic grading. Malayalam uses the exact owner-provided spoken copy and accepts every non-empty answer with `correct:null`; English meal correctness and missing-photo correctness are also unknown (`null`). No error or score is shown to correct the person.

Only transient normalized answers are held during a check for within-check repetition; raw and normalized answers are never persisted. Completed checks emit sanitized match/delay/repetition indicators to the local care service, which immediately reduces them to daily counts and delay totals. Malayalam correctness is always `null`, so the chart remains Not assessed without scored English responses. Incomplete checks are discarded. Completion, Skip, reset, language switching, reminder interruption and page exit clear transient answers. Recall text never enters chat history or `/api/chat`; sample photo names are unscored as real family recall. Browser recognition can use a vendor service; this is not an offline audio guarantee.

Family now reads the real last seven IST dates, never fictional sample fixtures. Its accepted illustrative score is `round(70 * match rate + 20 * fraction of responses <= 10 seconds + 10 * non-repeated fraction)`. Green >=80, yellow >=50, red below 50. Missing data/no scored responses = Not assessed. These arbitrary unvalidated thresholds are not clinical cutoffs. Color is paired with labels and scores; native progress elements need no inline styles under CSP. All copy rerenders with the selected language.

Recall metadata is inline under the latest chat question, not a separate card. A short notice distinguishes discarded raw answers from stored summary indicators; full privacy/matching/scoring limits are on Family. The manual Try control remains in Help. History renders only the existing bounded ordinary-chat array, safely via textContent, in a native dialog. Recall prompts and answers never enter it. New chat and language changes clear History.

## Local care integration

`server/care.mjs` owns serialized atomic JSON persistence under ignored `data/care.json`, at most 30 days of aggregates, request deduplication, summary formatting, Telegram HTTPS transport and application-owned timing. `public/care.js` owns mood check-in, sync status, Fall modal and API calls. No credentials, raw answers, names, photos or medication names are in care state. Files have ordinary OS-account protection, not encryption. Corrupt/unreadable state disables sending rather than losing deduplication. Public responses contain redacted statuses only.

Local care API is enabled explicitly by the local entrypoint, guarded by a loopback socket and localhost Host, same-origin checks and an ephemeral mutation capability header. It is disabled outside local mode; these guards are not a substitute for cloud authentication. Production needs a separately approved login/durable-storage/scheduler design. No publication in this task.

Daily server timer targets 20:00 Asia/Kolkata, persists a claim before sending, deduplicates days/restarts and catches up only the current evening. Bounded retries apply only to known-safe transient failures. Unknown network/timeout outcomes are marked uncertain with no automatic resend because Telegram sendMessage has no idempotency key. A Telegram success means accepted by Telegram, not read by a person. No process/internet means no reliable delivery; user accepted this. Browser closure alone does not stop it.

Family offers an explicit manual test summary using guarded `POST /api/care/summary/test` with only a UUID request ID and selected language. The server controls content and recipient, persists separate test-send deduplication and a one-minute cooldown, and labels the message as a test without consuming the daily summary. There is no automatic uncertain-send retry. UI shows redacted status and prevents double presses. Tests inject transport/clock/store and never contact Telegram.

Fall simulation is launched only by the Family Demo tools button. Its dialog is opened only for that explicit same-page action; restored status on load/refresh is marked dismissed, and Close test result or pagehide clears the local dialog without acknowledging the test. The server stores an absolute deadline 30 seconds after start; refresh, page closure and language change cannot cancel it. Telegram send is eligible only after a waiting test reaches its deadline without acknowledgement. Tests use injected clocks/transport, never actual Telegram messages. Server restart can delay delivery until it runs again. Every alert says SIMULATION and no response; never real fall detection or emergency-service dispatch.

Reminder UI keeps its established browser-local scheduling, but syncs today's dated occurrence timestamps and confirmations to care state for reporting. Due removed occurrences remain for that day's report; future removed occurrences are cancelled. Future schedules are not called missed. Sync freshness and absent data are explicit. Mood is optional self-report. Speech duration uses recognition speechstart/speechend events only, excludes silence/typing/companion voice, and is Unknown if timing is unsupported. No audio retained.

## Visual and interaction design

Preserve the Kerala kasavu identity: warm cream `#fbf6eb`, ivory `#fffdf7`, woven gold `#b68425`/`#d4a843`, and deep green `#163827`/`#244a38`. Compact Talk has date/day and language toggle, unchanged stacked തുമ്പി/Thumbi wordmark, centered mascot, latest exchange, large mic, then three labelled SVG icon buttons for Voice settings, Type instead and Help. Only one drawer is open at a time. Type uses a single-row textarea with a normal Send button. Family presents summary, chart, photo, reminders and full privacy as consistent cards. Typography is at least 22px, controls use standard 64px or large 104px minimum heights, and narrow screens scroll naturally without overlapping content. Native fields, dialogs and accessible focus outlines support simple interaction.

`public/forest-background.png` is the owner-provided fixed viewport backdrop. A 2.5px CSS blur and 55% cream wash keep it soft; a single shared, aria-hidden layer places ten low-opacity CSS leaves along the screen edges behind the page content. Leaves use lightweight transform-only 16–25 second loops, disabled by the global reduced-motion rule. No image compositing, video or animation dependency is required.

`public/thumbi-avatar.png` is a transparent cutout of the owner's full-body elephant illustration. There is no gold circle. Talk renders it in normal flow at roughly 40vh on laptop and 35vh on phone, with a soft CSS ground shadow and existing gaps protecting other content from its small movements. Its native button forwards activation to the unchanged microphone button and shares its disabled/pressed state and selected-language label. About keeps its compact static size. Idle breathing sway, listening tilt/glow, thinking sway and speaking bounce are CSS-only; reduced motion disables animation.

Talk uses a versioned reference to that existing PNG. `public/mascot-icon.png` is a transparent 512px contained resize of the same illustration, used by shared header logos and favicons. `assets/images/icon.png` contains identical bytes for the existing `app.config.ts` branding icon. No PWA manifest/service worker was previously configured, so none is added.

Only the logo and language choices are intentionally bilingual. All other copy follows the selected Malayalam or English mode instantly. New reminders use the same palette, borders, rounded buttons, and responsive single-column layout.

## Security and deployment

`GEMINI_API_KEY`, `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` are environment-only. CSP permits self-hosted scripts/styles and self/data images; no inline scripts/styles. Automated checks use loopback and mocked Gemini/Telegram with fictional test data. Use Managed Git checkpoint without publication. Ignored data/ and .env never enter checkpoints. A limited browser visual check inspected the local Talk layout; actual microphone/audio and Telegram receipt are not claimed verified. The language-server launcher was denied execution; use existing Node syntax checks and persistent tests as diagnostics fallback.
