// Demo only: no storage, network, medical interpretation, or retained live transcripts.
export const RECALL_COPY = {
  en: {
    heading: 'A little recall demo',
    privacy: 'Demo only. Answers stay in this check, are not sent to the chat AI or saved, and do not change the Family chart. Use fictional details.',
    progress: (step) => `Question ${step} of 3 · Take your time`,
    day: 'What day is it today?',
    family: 'What is the name of the person in this photo?',
    noPhoto: 'What is the name of someone in your family?',
    meal: 'What did you have for your last meal?',
    mealNote: 'There is no known meal to compare, so this answer is not marked right or wrong.',
    photoNote: 'No photo is available. This answer will not be marked right or wrong.',
    inputHint: 'Use the big microphone or type your answer below.',
    answerPlaceholder: 'Type your answer here…',
    skip: 'Skip this check',
    tryDemo: 'Try the 3-question demo',
    done: 'Thank you for sharing. We can talk again whenever you like.',
    discarded: 'This check has ended. Its answers have been cleared.',
    dashboard: 'See the fictional Family chart',
    dashboardHeading: 'Family dashboard · Sample week',
    sampleNotice: 'Fictional sample records only. This chart is not based on anyone’s answers, photos, reminders, or health.',
    disclaimer: 'changes to discuss with a doctor, not a diagnosis.',
    weekly: 'Weekly sample score',
    matched: 'Sample answer matches',
    delay: 'Average sample response delay',
    repeats: 'Repeated sample answers',
    seconds: 'seconds',
    dailyHeading: 'Seven fictional days',
    green: 'Green', yellow: 'Yellow', red: 'Red',
    legend: 'Demo color bands: Green 80–100 · Yellow 50–79 · Red 0–49. These are design examples, not clinical cutoffs.',
    method: 'Illustrative score: 70% answer matches + 20% responses within 10 seconds + 10% non-repeated answers. The weekly score uses all 21 fictional answers. A repetition means the same answer within a three-question check. Timing and repetition are not medical findings.',
    mealLimit: 'The sample meal has a fictional expected answer. In a live demo, meals are not scored because there is no reliable answer to compare.',
    recordsHeading: 'View fictional records and scoring',
    questions: { day: 'Today’s day', family: 'Photo name', meal: 'Last meal' },
    correct: 'Match', incorrect: 'No match', unscored: 'Not scored',
    repeated: 'Repeated', notRepeated: 'Not repeated',
    days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  },
  ml: {
    heading: 'ഓർമ്മ ചോദ്യങ്ങളുടെ മാതൃക',
    privacy: 'മാതൃക മാത്രം. ഉത്തരങ്ങൾ ഈ ചോദ്യങ്ങൾക്കായി മാത്രം ഉപയോഗിക്കും; സംഭാഷണ സേവനത്തിലേക്ക് അയയ്ക്കുകയോ സൂക്ഷിക്കുകയോ ചെയ്യില്ല. കുടുംബത്തിലെ ചാർട്ട് മാറില്ല. സാങ്കൽപ്പിക വിവരങ്ങൾ മാത്രം പറയൂ.',
    progress: (step) => `ചോദ്യം ${step} / 3 · പതുക്കെ പറഞ്ഞാൽ മതി`,
    day: 'ഇന്ന് ഏത് ദിവസമാണ്?',
    family: 'ഈ ചിത്രത്തിലുള്ള ആളുടെ പേരെന്താണ്?',
    noPhoto: 'നിങ്ങളുടെ കുടുംബത്തിലുള്ള ഒരാളുടെ പേര് പറയാമോ?',
    meal: 'അവസാനം എന്താണ് കഴിച്ചത്?',
    mealNote: 'താരതമ്യം ചെയ്യാൻ ഭക്ഷണവിവരം ഇല്ല. അതിനാൽ ഈ ഉത്തരം ശരിയോ തെറ്റോ എന്ന് നോക്കില്ല.',
    photoNote: 'ഇപ്പോൾ ചിത്രമില്ല. ഈ ഉത്തരം ശരിയോ തെറ്റോ എന്ന് നോക്കില്ല.',
    inputHint: 'വലിയ മൈക്കിൽ തൊട്ട് പറയാം. അല്ലെങ്കിൽ താഴെ എഴുതാം.',
    answerPlaceholder: 'ഉത്തരം ഇവിടെ എഴുതൂ…',
    skip: 'ഈ ചോദ്യങ്ങൾ ഒഴിവാക്കാം',
    tryDemo: 'മൂന്ന് മാതൃകാ ചോദ്യങ്ങൾ പരീക്ഷിക്കാം',
    done: 'പറഞ്ഞതിന് നന്ദി. ഇഷ്ടമുള്ളപ്പോൾ നമുക്ക് വീണ്ടും സംസാരിക്കാം.',
    discarded: 'ചോദ്യങ്ങൾ കഴിഞ്ഞു. ഉത്തരങ്ങൾ മായ്ച്ചു.',
    dashboard: 'കുടുംബത്തിനുള്ള സാങ്കൽപ്പിക ചാർട്ട് കാണാം',
    dashboardHeading: 'കുടുംബത്തിനായി · മാതൃകാ ആഴ്ച',
    sampleNotice: 'സാങ്കൽപ്പിക രേഖകൾ മാത്രം. ആരുടെയും ഉത്തരങ്ങളോ ചിത്രങ്ങളോ ഓർമ്മിപ്പിക്കലുകളോ ആരോഗ്യവിവരങ്ങളോ ഈ ചാർട്ടിന് അടിസ്ഥാനമല്ല.',
    disclaimer: 'ഡോക്ടറുമായി ചർച്ച ചെയ്യേണ്ട മാറ്റങ്ങൾ, രോഗനിർണയമല്ല.',
    weekly: 'ആഴ്ചയിലെ മാതൃകാ സ്കോർ',
    matched: 'ഒത്തുവന്ന മാതൃകാ ഉത്തരങ്ങൾ',
    delay: 'മാതൃകാ മറുപടികളുടെ ശരാശരി സമയം',
    repeats: 'ആവർത്തിച്ച മാതൃകാ ഉത്തരങ്ങൾ',
    seconds: 'സെക്കൻഡ്',
    dailyHeading: 'ഏഴ് സാങ്കൽപ്പിക ദിവസങ്ങൾ',
    green: 'പച്ച', yellow: 'മഞ്ഞ', red: 'ചുവപ്പ്',
    legend: 'മാതൃകാ നിറങ്ങൾ: പച്ച 80–100 · മഞ്ഞ 50–79 · ചുവപ്പ് 0–49. ഇവ രൂപകൽപ്പനയ്ക്കുള്ള ഉദാഹരണങ്ങൾ മാത്രം; വൈദ്യപരമായ പരിധികളല്ല.',
    method: 'മാതൃകാ സ്കോർ: 70% ഒത്തുവന്ന ഉത്തരങ്ങൾ + 20% പത്ത് സെക്കൻഡിനുള്ളിലെ മറുപടികൾ + 10% ആവർത്തിക്കാത്ത ഉത്തരങ്ങൾ. ആഴ്ചയിലെ സ്കോർ 21 സാങ്കൽപ്പിക ഉത്തരങ്ങൾ ഉപയോഗിച്ചാണ്. മൂന്ന് ചോദ്യങ്ങളിൽ ഒരേ ഉത്തരം വീണ്ടും പറയുന്നതാണ് ആവർത്തനം. സമയവും ആവർത്തനവും വൈദ്യപരമായ കണ്ടെത്തലുകളല്ല.',
    mealLimit: 'മാതൃകാ ഭക്ഷണത്തിന് സാങ്കൽപ്പിക ഉത്തരമുണ്ട്. നേരിട്ട് പരീക്ഷിക്കുമ്പോൾ താരതമ്യം ചെയ്യാൻ ഉറപ്പുള്ള വിവരമില്ലാത്തതിനാൽ ഭക്ഷണത്തിന്റെ ഉത്തരം വിലയിരുത്തില്ല.',
    recordsHeading: 'സാങ്കൽപ്പിക രേഖകളും കണക്കും കാണാം',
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
  const aliases = value => [value, `${value}യാണ്`, `${value}ആണ്`];
  return [
    { id: 'day', text: copy.day, note: '', accepted: language === 'en' ? [day] : [...aliases(day), ...aliases(mlFullDays[dayIndex])] },
    { id: 'family', text: name ? copy.family : copy.noPhoto, note: name ? '' : copy.photoNote, accepted: name ? (language === 'ml' ? aliases(name) : [name]) : [] },
    { id: 'meal', text: copy.meal, note: copy.mealNote, accepted: [] },
  ];
}

// Raw/normalized answers exist only until this check completes or is cancelled.
export function createRecallFlow({ clock = () => performance.now() } = {}) {
  let questions = [];
  let index = 0;
  let previous = [];
  let readyAt = 0;
  const clear = () => { questions = []; previous = []; index = 0; readyAt = 0; };
  return {
    get active() { return index < questions.length; },
    get question() { return questions[index] || null; },
    get step() { return index + 1; },
    start(language, photo, date = new Date()) {
      clear();
      questions = createRecallQuestions(language, photo, date);
      readyAt = clock();
      return questions[0];
    },
    markReady() { if (index < questions.length) readyAt = clock(); },
    submit(raw) {
      if (index >= questions.length || !normalizeAnswer(raw) || String(raw).length > 1200) return null;
      const answer = normalizeAnswer(raw);
      const indicator = {
        question: questions[index].id,
        correct: answerMatches(raw, questions[index].accepted),
        delaySeconds: Math.max(0, Math.round((clock() - readyAt) / 100) / 10),
        repeated: previous.includes(answer),
      };
      previous.push(answer);
      index += 1;
      const complete = index === questions.length;
      if (complete) clear();
      else readyAt = clock();
      // Callers may inspect this transient indicator, but must not persist it.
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

export function scoreRecallRecords(records) {
  if (!records.length) return null;
  const scored = records.filter(record => typeof record.correct === 'boolean');
  if (!scored.length) return null;
  const matches = scored.filter(record => record.correct).length;
  const timely = records.filter(record => record.delaySeconds <= 10).length;
  const repeated = records.filter(record => record.repeated).length;
  const score = Math.round(70 * matches / scored.length + 20 * timely / records.length + 10 * (1 - repeated / records.length));
  return {
    score, color: score >= 80 ? 'green' : score >= 50 ? 'yellow' : 'red',
    matches, scored: scored.length, total: records.length, repeated,
    averageDelay: Math.round(records.reduce((sum, record) => sum + record.delaySeconds, 0) / records.length * 10) / 10,
  };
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
