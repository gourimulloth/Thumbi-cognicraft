# Thumbi requirements

Thumbi (തുമ്പി) is a two-day hackathon voice companion for older adults living alone in Kerala. Keep code simple and dependency-free, with no paid integrations. On 12 December 2026 the owner explicitly approved real local mood, reminder confirmations, speech duration and aggregate recall indicators for Telegram delivery. This is a single-household local prototype, not a production health service.

## Experience and brand

- Preserve Kerala kasavu cream, gold and dark green, large buttons, and a phone-friendly single column. The compact interface uses at least 22px text and two control sizes: standard and large mic/confirmation. Keep the current branding, language toggle and elephant unchanged by this screen reorganization.
- Talk focuses on the date, centered elephant, latest one or two messages, large mic, and a three-icon row for Voice settings, Type instead and Help. Type opens a compact input and normal Send button. Keep recent chat history in an accessible History dialog, in page memory only. Avoid unnecessary scrolling where practical without shrinking accessible text or hiding content on small screens.
- Use the owner-provided forest illustration as a fixed full-screen background, softly blurred 2–3px and washed with a cream overlay at about 55% opacity. Keep foreground text, elephant, and buttons clear and high-contrast.
- Add 8–10 subtle CSS leaves at the screen edges, drifting down and swaying over 15–25 seconds. Keep them behind the interface and turn off their animation when `prefers-reduced-motion` is enabled. Do not add video or heavy dependencies.
- Show today's local date and weekday in large text at the top; update if the page remains open after midnight.
- Stack തുമ്പി above Thumbi in the logo, with the small elephant mark. Use the supplied full-body elephant as a transparent PNG at `public/thumbi-avatar.png`. Remove the circular gold frame. Talk shows it centered over the forest at about 40% of laptop viewport height and 35% on phone, with a soft ground shadow. Keep the About mascot compact.
- Keep the existing elephant PNG available at the Talk image URL. Use a resized copy of that same mascot for the shared logo/favicon and the already-configured app icon; do not add PWA functionality or alter any other feature for this restoration.
- Use CSS-only idle breathing sway, listening glow with slight tilt, thinking side-to-side sway, and small speaking bounce. Respect reduced motion. Tapping the Talk mascot or activating its native button with Enter/Space invokes the same action as the microphone. Keep the mascot in normal flow with space for movement so text, buttons and chat cannot overlap it. Preserve all other features and language behavior.
- Taglines: Malayalam “തുമ്പി ഒന്നും മറക്കില്ല. എന്നും കൂടെ.”; English “Thumbi never forgets. Always by your side.”
- Prominent `[മലയാളം | English]` toggle on every page. Show only the selected language except the logo and the language choices themselves. Switch immediately and persist after refresh, preserving the earlier saved language when upgrading.

## Voice and conversation

- One large mic button. Recognize Malayalam (`ml-IN`) or English (`en-IN`), show the transcript, send it to Gemini via the server, display the reply, and speak it in the selected language.
- Thumbi is a gentle friendly elephant companion and warm friend, not a granddaughter. Speak in at most two short simple sentences with one question at a time. Never correct or quiz the person casually. Respond patiently to repetition. Do not invent family facts.
- Refer pain, dizziness, or emergencies to family or a doctor. Never diagnose dementia or other conditions; say “changes to discuss with a doctor”.
- Prefer a voice labelled Google, Natural, or Online within the selected language before default system voices; use pitch 1.0 and rate 0.85. Keep voice selection and pitch controls. Split speech by sentence with a short pause between sentences. Do not automatically read Malayalam in an English voice. Show an honest visual fallback if speech is unavailable.
- Preserve Type instead, Read aloud, Stop, and New chat. Cancel old requests and speech when switching language. Do not fake AI replies on failure.

## Family and About

- `/family`: photo upload with name, relationship, and story. Keep sample photos; show one per session on Talk. Only introduce the photo when asked or after several conversation turns.
- Family contains consistent cards for family summary, aggregate memory trends, photo upload and saved photos, reminder setup/records, optional mood, test-summary sending, fall simulation, and the full data/privacy explanation. Talk keeps reminder and fall alert dialogs active; moving setup must not stop alerts or care-event collection.
- `/about`: show the exact user-provided English or Malayalam passage in the chosen language. It describes the intended companion scope; do not treat it as authorization to add unrequested features.

## Daily routine

- Family adds a daily activity and local time, with Edit, Save changes, Cancel and Delete. Keep the existing design, mascot, language behavior and other features unchanged.
- Talk adds one large “Now / Next” card. Now is the latest scheduled item at or before the current local minute today; before the first item it shows no current item. Next is the next later item, wrapping to the first item tomorrow after the last one. This describes the schedule, not verified activity completion.
- Tapping the card reads a short selected-language summary using the existing voice settings and speech fallback. Do not automatically speak routines or interrupt active listening, AI requests, recall questions or alert dialogs.
- Include four fictional examples: breakfast, tablet, walk, and call family at 8 PM. Mark them “Sample” (മാതൃക in Malayalam). Keep custom names in the language in which they were entered; Family can edit a name separately in each language. If no name exists in the selected language, show a localized generic name rather than the other language's text.
- Persist schedules in this browser only, shared between Talk and Family on the same origin. Deleted samples must not reappear after refresh, including when all items are deleted. Refresh the card on time changes, foreground return, stored schedule changes and language switch.
- Routines are not alarms, medicine confirmations or medical instructions. Use their own storage key; do not send them to Gemini, Telegram or the care server, and do not alter existing reminders.

## Evening calm mode

- Family's existing Demo tools card contains a calm-mode start-time setting, default 4:00 PM (`16:00`). Save it in this browser, separately from routines and reminders. Calm mode runs from that local device time until midnight each day while Talk is open; refresh on time, foreground and setting changes.
- During calm mode, Thumbi uses extra-short reassuring replies, never argues or corrects, and asks no recall questions. Suppress both automatic checks and the manual Help demo; discard an unfinished recall check when calm mode begins. Keep medical safety advice and all existing language behavior.
- Reuse the chosen browser voice and pitch, but speak slower (rate 0.7) and softer (volume 0.65) only during calm mode. Outside it, preserve rate 0.85 and full volume. Actual playback depends on the browser and device.
- Talk shows a calm card asking “Would you like music or to look at photos?” with two large selected-language buttons. Photos scrolls to today's existing session family photo. No Music screen exists, so retain the Music button and show an honest localized not-available message, not a broken route or an added music feature.
- “Preview calm mode” under Family Demo tools opens Talk in temporary calm mode for that visit only, without changing the saved time. It does not start the fall simulation, send Telegram, or make an AI request. Refresh or leaving Talk clears preview; scheduled calm mode still applies.
- Preserve all unrelated features, layout, mascot, routine behavior, reminders and care integrations.

## Daily mood check-in

- After Talk's first greeting each Asia/Kolkata day, show three large face buttons labelled Happy, Okay and Sad (selected-language Malayalam equivalents). It is optional; the person can continue talking without choosing. Do not infer mood from voice or chat.
- On explicit choice, Thumbi displays and speaks one fixed, warm, short sentence in the selected language. Use existing voice settings, calm override and honest speech fallback. Do not make an AI request, add mood/reply text to chat history, or start recall from the mood response.
- Save only the choice enum (`good`, `okay`, `low`), with date metadata necessary for once-daily behavior; never store response text, free text or audio. A saved choice does not prompt again on refresh, New chat or language switch. A new day waits for its first greeting; do not interrupt an ongoing chat to greet.
- Reuse the local care event path, Family's existing today-mood card and the 8 PM Telegram summary. Keep labels consistent with Happy/Okay/Sad, and preserve all other summary content and scheduling. Local reporting remains unavailable in the published app.
- Family's saved mood suppresses a duplicate Talk check-in. If a browser-cached choice has not reached care, retry through the existing queue and show unconfirmed reporting honestly. Do not retry yesterday's queued choice as today's mood. With browser storage unavailable, retain the choice in page memory and use care status when available; refresh persistence cannot be guaranteed if both are unavailable.
- Listening, thinking, speech, recall, reminders and fall tests take priority over mood choices. Preserve all unrelated screens, language behavior, mascot, design and features; tests use fictional choices and mocked Telegram only.

## Daily reminders

- On the Family page, allow a medicine or meal reminder at a selected local time; repeat daily until removed. No dose recommendations, medication names, or real patient data are needed for this prototype.
- Pop up an accessible alert and speak it in the currently selected language while Talk or Family is open and the device/browser can play audio. Do not promise closed-app, locked-phone, or sleep-mode delivery.
- Make the primary confirmation very large: “I took it” for medicine or “I ate” for a meal, with Malayalam equivalents.
- Record a confirmation only when explicitly pressed, including reminder type, scheduled time, local date, and actual acknowledgement time. Show today's record on the same screen. “Not yet” dismisses without a taken record.
- Keep schedules and records in this browser's localStorage and sync dated occurrences to the authorized local reporting service. Raw schedule details are not sent to the chat AI or synced to family devices; only summary counts go to Telegram. Survive refresh. Alert once per reminder per day and queue simultaneous reminders rather than dropping them. Keep empty state and page-open/audio limitations visible.

## Real aggregate recall and Family dashboard

- Outside calm mode, after each successfully completed chat reply, ask three simple questions inline in chat, one at a time: today's weekday, the name in the current uploaded/sample family photo, and the last meal. Keep the existing large mic and text input. No separate recall card. Keep an optional Try control under Help that works without Gemini when calm mode is inactive; a Skip link is always available during the check. Talk briefly states that raw answers are not saved but summary indicators are stored; Family contains the full explanation.
- The owner superseded the earlier demo-only choice with **real aggregate recall colour**. Never persist raw or normalized answers or send them to Gemini/history. Retain only counts of matches, scored/total responses, timely responses, repetition, delay total and completed checks on the local server. Save a check only on completion; discard incomplete checks on Skip, interruption, new chat, language switch or page exit. Browser recognition may still process microphone audio.
- In Malayalam, use exactly these natural spoken prompts: intro “ചെറിയ മൂന്ന് ചോദ്യങ്ങൾ ചോദിക്കട്ടെ? ഇഷ്ടമില്ലെങ്കിൽ വേണ്ടാട്ടോ.”; day “ഇന്ന് ഏത് ദിവസമാണെന്ന് ഓർമ്മയുണ്ടോ?”; photo “ഈ ഫോട്ടോയിൽ ആരാണെന്ന് പറയാമോ?”; meal “ഇന്ന് രാവിലെ എന്താണ് കഴിച്ചത്?”; after each answer “നന്നായി, നന്ദി!”; skipped “സാരമില്ല, നമുക്ക് അടുത്തതിലേക്ക് പോകാം.”; no speech “കേട്ടില്ലല്ലോ, ഒന്നുകൂടി പറയാമോ?”; end “എല്ലാം കഴിഞ്ഞു. നന്നായി പറഞ്ഞു, നന്ദി!”
- In Malayalam, any non-empty answer completes its question without correctness matching; emit `correct:null` so the Family view stays Not assessed when there are no scored answers. Keep approximate delay and transient within-check repetition indicators, but never persist raw answers. English matching/scoring remains unchanged. In Malayalam, use `ml-IN`, show `കേൾക്കുന്നു…`, wait eight seconds of silence after the latest speech/result before ending, and automatically expose Type instead with a friendly message after recognition failure or silence; speech-start failure also offers a Malayalam retry button. Switching language immediately refreshes labels, chat and voice locale.
- Demonstrate simple English answer matching, response delay after question speech/fallback, and exact normalized answer repetition within the three-question check. Never correct or grade the person aloud. Without a known meal or an available photo name, mark the corresponding English live answer unscored rather than guessing.
- `/family` reads real aggregate observations for the last seven Asia/Kolkata dates. Missing days or no scored responses = Not assessed, never red or zero. Fictional fixtures are not a live fallback; sample photo names are not scored as real family-memory matches. Pair score with color names, denominators and delays.
- Keep the accepted illustrative formula: 70% match rate + 20% responses within 10 seconds + 10% non-repeated answers. Green >=80, yellow >=50, red <50. These arbitrary, unvalidated values are not clinical cutoffs. Display “changes to discuss with a doctor, not a diagnosis.” and its Malayalam equivalent. Follow the selected language immediately.
- Preserve the avatar, kasavu design, photo form, voice settings and reminders. No validated cognitive assessment or multi-user family sync is claimed.

## Local daily Telegram summary and fall simulation

- Owner accepted defaults: one summary at 8:00 PM Asia/Kolkata. Computer, Node server and internet must be running; no sleep/offline/shutdown delivery guarantee. Page closure alone must not cancel server scheduling. No cloud cron, paid host, publication or OS task is requested.
- Family offers “Send test summary now”, sending only on explicit press to the same fixed configured destination. Label it as a test, deduplicate request IDs, prevent overlapping/rapid sends, keep daily scheduled-summary deduplication separate, and report accepted/failed/uncertain outcomes honestly. Implementation tests mock Telegram and never send a real test message.
- Keep optional Happy / Okay / Sad mood controls on Family and the daily Talk check-in; both write only the same mood enum, without AI inference. Count medicine reminder confirmations and overdue occurrences not confirmed, not verified taken/missed tablets. Sync today's timestamped browser schedules and acknowledgements to the server, with visible sync status. Future occurrences must not count as missed; retain due occurrences if a schedule is removed.
- Measure approximate user speech activity with browser speechstart/speechend events, excluding typing, recognition wait and companion voice. Missing events = Unknown, not fabricated zero. No audio retained.
- Send only to protected TELEGRAM_CHAT_ID via protected TELEGRAM_BOT_TOKEN. Include date, self-reported mood, medicine confirmations/not-confirmed counts and sync freshness, unvalidated weekly recall colour or Not assessed, and approximate speech minutes. Exclude transcripts, photos, names/stories and medicine names. Keep all keys out of files, logs and browser responses.
- Use an ignored local data/care.json store with at most 30 days of aggregate data and persistent send deduplication. Restrict real-data routes to loopback/localhost and same-origin requests. Single-household use only. Public deployment needs separately approved authentication, durable storage and scheduling. Bound known-safe retries; unknown network outcomes are uncertain and are not auto-resent. Corrupt state disables delivery rather than resetting send history.
- Family’s small Demo tools card contains “Send test summary now” and “Simulate fall (test)”; the Talk page has no simulation button. The fall dialog opens only after the explicit Family button press, never on load, refresh, language change or navigation. Dismiss restored dialog/result UI on load, Close test result and page exit without acknowledging or cancelling the server test.
- Ask “Are you okay?” aloud in the selected language and show a very large I'm fine button for a user-started test. Start a server-owned 30-second deadline; acknowledge only if the request reaches the server before it. A Telegram fall alert can be sent only after that deadline actually expires without a timely response. Never claim real fall detection or emergency care.
- Prevent overlapping simulations. Refresh/page closure/language change must not reset or silently acknowledge the server timer. Escape must not dismiss it as safe. Show pending, acknowledged, sent, failed or uncertain states honestly; explain network and computer-off limitations. A new chat does not cancel a test.

## Services and verification

- Manus-managed website; checkpointing is not publication. Keep API keys only in environment variables, never code, logs, or browser responses.
- Gemini `gemini-3.5-flash-lite` via protected `GEMINI_API_KEY`; browser Web Speech API for recognition/playback. No third-party runtime dependencies.
- Use Manus runtime TTS only if its enabled catalog and credentials are available, with browser fallback. Availability could not be verified in the checked desktop/Sandbox environments, so browser playback remains active; no cloud TTS implementation or enabled-service claim.
- Validate and throttle chat input; keep health and route manifest available. Use mocked provider tests and local-only verification; do not send saved photo stories to external APIs in tests.
- Reminders, recall and fall simulation are hackathon features, not reliable medication monitoring, medical advice, verified ingestion, diagnosis or emergency services. Tests use fictional data and mocked Telegram; no messages during implementation verification. A limited local browser visual check is available; real microphone/audio and actual Telegram receipt remain unverified user checks.
