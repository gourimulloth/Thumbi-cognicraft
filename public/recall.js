// Raw answers stay transient; only completed-check indicators may be aggregated locally.
export const RECALL_COPY = {
  en: {
    heading: 'A few gentle recall questions',
    privacy: 'Optional. Answers are cleared, not saved or sent to the chat AI. Only completed-check counts and timing are saved locally and shared in the family summary. These are unvalidated observations, not a diagnosis.',
    shortPrivacy: 'Optional. Raw answers are not saved; summary indicators are stored. Details on Family.',
    progress: (step) => `Question ${step} of 3 · Take your time`,
    day: 'What day is it today?',
    family: 'What is the name of the person in this photo?',
    noPhoto: 'What is the name of someone in your family?',
    meal: 'What did you have for your last meal?',
    mealNote: 'There is no known meal to compare, so this answer is not marked right or wrong.',
    photoNote: 'Without a personal photo name to compare, this answer is not marked right or wrong. Fictional sample photos are not scored.',
    inputHint: 'Use the big microphone or type your answer below.',
    answerPlaceholder: 'Type your answer here…',
    skip: 'Skip this check',
    tryDemo: 'Try three gentle questions',
    done: 'Thank you for sharing. We can talk again whenever you like.',
    discarded: 'This check has ended. Its answers have been cleared.',
    dashboard: 'See the local Family chart',
    dashboardHeading: 'Family dashboard · Last seven days',
    sampleNotice: 'Real local aggregate observations, not fictional examples. No raw recall answers are saved. Unvalidated and not a medical assessment.',
    disclaimer: 'changes to discuss with a doctor, not a diagnosis.',
    weekly: 'Weekly illustrative score',
    matched: 'Observed answer matches',
    delay: 'Average response delay',
    repeats: 'Repeated answers within a check',
    seconds: 'seconds',
    dailyHeading: 'Last seven days · India time',
    green: 'Green', yellow: 'Yellow', red: 'Red',
    legend: 'Demo color bands: Green 80–100 · Yellow 50–79 · Red 0–49. These are design examples, not clinical cutoffs.',
    method: 'Unvalidated illustrative score: 70% match rate among scored answers + 20% responses within 10 seconds + 10% non-repeated answers. It uses all completed-check observations in seven days, not the average daily score. Repetition means the same answer inside a three-question check. Timing includes speaking or typing and is not a medical finding.',
    mealLimit: 'Meals, missing photos and fictional sample photos are not scored. Simple text matching can miss valid answers. Missing days are Not assessed, not zero or red.',
    recordsHeading: 'View aggregate counts and scoring',
    notAssessed: 'Not assessed', loading: 'Loading local observations…',
    loadError: 'Could not load local observations. No sample data has been substituted.',
    checks: 'Completed checks',
    questions: { day: 'Today’s day', family: 'Photo name', meal: 'Last meal' },
    correct: 'Match', incorrect: 'No match', unscored: 'Not scored',
    repeated: 'Repeated', notRepeated: 'Not repeated',
    days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  },
  ml: {
    heading: 'ചില ലളിതമായ ഓർമ്മ ചോദ്യങ്ങൾ',
    privacy: 'ഇഷ്ടമുണ്ടെങ്കിൽ മാത്രം മറുപടി പറയൂ. ഉത്തരങ്ങൾ സൂക്ഷിക്കുകയോ സംഭാഷണ സേവനത്തിലേക്ക് അയയ്ക്കുകയോ ചെയ്യില്ല. പൂർത്തിയായ ചോദ്യങ്ങളുടെ കണക്കും സമയവും മാത്രം ഈ കമ്പ്യൂട്ടറിൽ സൂക്ഷിച്ച് വീട്ടുകാർക്ക് അറിയിക്കും. ഇത് വൈദ്യപരമായി ഉറപ്പാക്കിയ പരിശോധനയോ രോഗനിർണയമോ അല്ല.',
    shortPrivacy: 'ഇഷ്ടമുണ്ടെങ്കിൽ മാത്രം. ഉത്തരങ്ങൾ സൂക്ഷിക്കില്ല; സംഗ്രഹ സൂചകങ്ങൾ സൂക്ഷിക്കും. വിശദാംശങ്ങൾ കുടുംബ പേജിൽ.',
    progress: (step) => `ചോദ്യം ${step} / 3 · പതുക്കെ പറഞ്ഞാൽ മതി`,
    intro: 'ചെറിയ മൂന്ന് ചോദ്യങ്ങൾ ചോദിക്കട്ടെ? ഇഷ്ടമില്ലെങ്കിൽ വേണ്ടാട്ടോ.',
    day: 'ഇന്ന് ഏത് ദിവസമാണെന്ന് ഓർമ്മയുണ്ടോ?',
    family: 'ഈ ഫോട്ടോയിൽ ആരാണെന്ന് പറയാമോ?',
    noPhoto: 'ഈ ഫോട്ടോയിൽ ആരാണെന്ന് പറയാമോ?',
    meal: 'ഇന്ന് രാവിലെ എന്താണ് കഴിച്ചത്?',
    thanks: 'നന്നായി, നന്ദി!',
    skipped: 'സാരമില്ല, നമുക്ക് അടുത്തതിലേക്ക് പോകാം.',
    noSpeech: 'കേട്ടില്ലല്ലോ, ഒന്നുകൂടി പറയാമോ?',
    mealNote: 'താരതമ്യം ചെയ്യാൻ ഭക്ഷണവിവരം ഇല്ല. അതിനാൽ ഈ ഉത്തരം ശരിയോ തെറ്റോ എന്ന് നോക്കില്ല.',
    photoNote: 'താരതമ്യം ചെയ്യാൻ സ്വന്തം ചിത്രത്തിലെ പേര് ഇല്ലെങ്കിൽ ഉത്തരം വിലയിരുത്തില്ല. സാങ്കൽപ്പിക മാതൃകാ ചിത്രങ്ങൾ കണക്കിൽ ഉൾപ്പെടുത്തില്ല.',
    inputHint: 'വലിയ മൈക്കിൽ തൊട്ട് പറയാം. അല്ലെങ്കിൽ താഴെ എഴുതാം.',
    answerPlaceholder: 'ഉത്തരം ഇവിടെ എഴുതൂ…',
    skip: 'ഈ ചോദ്യങ്ങൾ ഒഴിവാക്കാം',
    tryDemo: 'മൂന്ന് ലളിതമായ ചോദ്യങ്ങൾ നോക്കാം',
    done: 'എല്ലാം കഴിഞ്ഞു. നന്നായി പറഞ്ഞു, നന്ദി!',
    discarded: 'ചോദ്യങ്ങൾ കഴിഞ്ഞു. ഉത്തരങ്ങൾ മായ്ച്ചു.',
    dashboard: 'കുടുംബത്തിനുള്ള കണക്കുകൾ കാണാം',
    dashboardHeading: 'കുടുംബത്തിനായി · കഴിഞ്ഞ ഏഴ് ദിവസം',
    sampleNotice: 'ഈ കമ്പ്യൂട്ടറിലെ യഥാർത്ഥ കണക്കുകൾ; സാങ്കൽപ്പിക ഉദാഹരണങ്ങളല്ല. ഉത്തരങ്ങൾ സൂക്ഷിക്കില്ല. ഇത് വൈദ്യപരമായി ഉറപ്പാക്കിയ പരിശോധനയല്ല.',
    disclaimer: 'ഡോക്ടറുമായി ചർച്ച ചെയ്യേണ്ട മാറ്റങ്ങൾ, രോഗനിർണയമല്ല.',
    weekly: 'ആഴ്ചയിലെ ഉദാഹരണ സ്കോർ',
    matched: 'ഒത്തുവന്ന ഉത്തരങ്ങളുടെ എണ്ണം',
    delay: 'മറുപടികളുടെ ശരാശരി സമയം',
    repeats: 'മൂന്ന് ചോദ്യങ്ങളിൽ ആവർത്തിച്ച ഉത്തരങ്ങൾ',
    seconds: 'സെക്കൻഡ്',
    dailyHeading: 'കഴിഞ്ഞ ഏഴ് ദിവസം · ഇന്ത്യൻ സമയം',
    green: 'പച്ച', yellow: 'മഞ്ഞ', red: 'ചുവപ്പ്',
    legend: 'മാതൃകാ നിറങ്ങൾ: പച്ച 80–100 · മഞ്ഞ 50–79 · ചുവപ്പ് 0–49. ഇവ രൂപകൽപ്പനയ്ക്കുള്ള ഉദാഹരണങ്ങൾ മാത്രം; വൈദ്യപരമായ പരിധികളല്ല.',
    method: 'ഉറപ്പാക്കാത്ത ഉദാഹരണ സ്കോർ: 70% വിലയിരുത്തിയ ഉത്തരങ്ങളിലെ ഒത്തുവരവ് + 20% പത്ത് സെക്കൻഡിനുള്ളിലെ മറുപടികൾ + 10% ആവർത്തിക്കാത്ത ഉത്തരങ്ങൾ. കഴിഞ്ഞ ഏഴ് ദിവസത്തെ പൂർത്തിയായ ചോദ്യങ്ങളുടെ കണക്കാണ് ഉപയോഗിക്കുന്നത്. ഒരേ മൂന്ന് ചോദ്യങ്ങളിൽ ഉത്തരം വീണ്ടും പറയുന്നതാണ് ആവർത്തനം. സംസാരിക്കാനും എഴുതാനുമുള്ള സമയവും ഉൾപ്പെടും. ഇവ വൈദ്യപരമായ കണ്ടെത്തലുകളല്ല.',
    mealLimit: 'ഭക്ഷണം, ചിത്രമില്ലാത്ത പേര്, സാങ്കൽപ്പിക മാതൃകാ ചിത്രം എന്നിവ വിലയിരുത്തില്ല. ശരിയായ ഉത്തരം പോലും ലളിതമായ താരതമ്യത്തിൽ ഒത്തുവരണമെന്നില്ല. രേഖകളില്ലാത്ത ദിവസം ചുവപ്പോ പൂജ്യമോ അല്ല.',
    recordsHeading: 'കണക്കും രീതിയും കാണാം',
    notAssessed: 'വിലയിരുത്തിയിട്ടില്ല', loading: 'ഈ കമ്പ്യൂട്ടറിലെ കണക്കുകൾ എടുക്കുന്നു…',
    loadError: 'കണക്കുകൾ ലഭിച്ചില്ല. പകരം സാങ്കൽപ്പിക വിവരങ്ങൾ കാണിക്കുന്നില്ല.',
    checks: 'പൂർത്തിയായ ചോദ്യക്കൂട്ടങ്ങൾ',
    questions: { day: 'ഇന്നത്തെ ദിവസം', family: 'ചിത്രത്തിലെ പേര്', meal: 'അവസാന ഭക്ഷണം' },
    correct: 'ഒത്തുവന്നു', incorrect: 'ഒത്തുവന്നില്ല', unscored: 'വിലയിരുത്തിയില്ല',
    repeated: 'ആവർത്തിച്ചു', notRepeated: 'ആവർത്തിച്ചില്ല',
    days: ['ഞായർ', 'തിങ്കൾ', 'ചൊവ്വ', 'ബുധൻ', 'വ്യാഴം', 'വെള്ളി', 'ശനി'],
  },
};

export function normalizeAnswer(value) {
  return String(value || '').normalize('NFKC').toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
}

export function answerMatches(answer, accepted) {
  if (!accepted.length) return null;
  const padded = ` ${normalizeAnswer(answer)} `;
  return accepted.some(value => padded.includes(` ${normalizeAnswer(value)} `));
}

export function createRecallQuestions(language = 'ml', photo = null, now = new Date()) {
  const copy = RECALL_COPY[language];
  const dayIndex = now.getDay();
  const day = copy.days[dayIndex];
  const mlFullDays = ['ഞായറാഴ്ച', 'തിങ്കളാഴ്ച', 'ചൊവ്വാഴ്ച', 'ബുധനാഴ്ച', 'വ്യാഴാഴ്ച', 'വെള്ളിയാഴ്ച', 'ശനിയാഴ്ച'];
  const name = photo?.[language]?.name || photo?.name || '';
  if (language === 'ml') return [
    { id: 'day', text: copy.day, note: '', accepted: [] },
    { id: 'family', text: copy.family, note: copy.photoNote, accepted: [] },
    { id: 'meal', text: copy.meal, note: copy.mealNote, accepted: [] },
  ];
  const scorableName = photo?.isSample ? '' : name;
  const aliases = value => [value, `${value}യാണ്`, `${value}ആണ്`];
  return [
    { id: 'day', text: copy.day, note: '', accepted: language === 'en' ? [day] : [...aliases(day), ...aliases(mlFullDays[dayIndex])] },
    { id: 'family', text: name ? copy.family : copy.noPhoto, note: scorableName ? '' : copy.photoNote, accepted: scorableName ? (language === 'ml' ? aliases(scorableName) : [scorableName]) : [] },
    { id: 'meal', text: copy.meal, note: copy.mealNote, accepted: [] },
  ];
}

// Raw/normalized answers exist only until this check completes or is cancelled.
export function createRecallFlow({ clock = () => performance.now() } = {}) {
  let questions = [];
  let index = 0;
  let participationOnly = false;
  let previous = [];
  let readyAt = 0;
  const clear = () => { questions = []; previous = []; index = 0; readyAt = 0; };
  return {
    get active() { return index < questions.length; },
    get question() { return questions[index] || null; },
    get step() { return index + 1; },
    start(language, photo, date = new Date()) {
      clear();
      participationOnly = language === 'ml';
      questions = createRecallQuestions(language, photo, date);
      readyAt = clock();
      return questions[0];
    },
    markReady() { if (index < questions.length) readyAt = clock(); },
    submit(raw) {
      if (index >= questions.length || !(participationOnly ? String(raw ?? '').trim() : normalizeAnswer(raw)) || String(raw).length > 1200) return null;
      const answer = normalizeAnswer(raw);
      const indicator = {
        question: questions[index].id,
        correct: participationOnly ? null : answerMatches(raw, questions[index].accepted),
        delaySeconds: Math.max(0, Math.round((clock() - readyAt) / 100) / 10),
        repeated: previous.includes(answer),
      };
      previous.push(answer);
      index += 1;
      const complete = index === questions.length;
      if (complete) clear();
      else readyAt = clock();
      // Contains no answer string; callers may aggregate only completed checks.
      return { indicator, complete };
    },
    clear,
  };
}

// Fully fictional seven-day fixture. These never read or accept live answers.
const SAMPLE_WEEK = [
  [[true, 4, false], [true, 6, false], [true, 7, false]],
  [[true, 5, false], [true, 8, false], [true, 12, false]],
  [[true, 6, false], [false, 16, false], [true, 9, false]],
  [[false, 18, false], [true, 7, false], [false, 20, true]],
  [[true, 5, false], [true, 8, false], [true, 9, false]],
  [[true, 11, false], [false, 14, false], [true, 8, true]],
  [[true, 6, false], [true, 9, false], [true, 8, false]],
];

export function scoreRecallTotals({ matches, scored, total, timely, repeated, delayTotal }) {
  if (scored < 1 || total < 1) return null;
  const score = Math.round(70 * matches / scored + 20 * timely / total + 10 * Math.max(0, total - repeated) / total);
  return {
    score, color: score >= 80 ? 'green' : score >= 50 ? 'yellow' : 'red',
    matches, scored, total, repeated,
    averageDelay: Math.round(delayTotal / total * 10) / 10,
  };
}

export function scoreRecallRecords(records) {
  if (!records.length) return null;
  const scored = records.filter(record => typeof record.correct === 'boolean');
  if (!scored.length) return null;
  const matches = scored.filter(record => record.correct).length;
  const timely = records.filter(record => record.delaySeconds <= 10).length;
  const repeated = records.filter(record => record.repeated).length;
  return scoreRecallTotals({ matches, scored: scored.length, total: records.length, timely, repeated,
    delayTotal: records.reduce((sum, record) => sum + record.delaySeconds, 0) });
}

export function getSampleWeek() {
  return SAMPLE_WEEK.map((day, index) => ({
    dayIndex: (index + 1) % 7,
    records: day.map(([correct, delaySeconds, repeated], q) => ({
      question: ['day', 'family', 'meal'][q], correct, delaySeconds, repeated, isSample: true,
    })),
    ...scoreRecallRecords(day.map(([correct, delaySeconds, repeated]) => ({ correct, delaySeconds, repeated }))),
  }));
}
