const ML_DAYS = ['ഞായർ', 'തിങ്കൾ', 'ചൊവ്വ', 'ബുധൻ', 'വ്യാഴം', 'വെള്ളി', 'ശനി'];
const EN_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const ML_MONTHS = ['ജനുവരി', 'ഫെബ്രുവരി', 'മാർച്ച്', 'ഏപ്രിൽ', 'മേയ്', 'ജൂൺ', 'ജൂലൈ', 'ഓഗസ്റ്റ്', 'സെപ്റ്റംബർ', 'ഒക്ടോബർ', 'നവംബർ', 'ഡിസംബർ'];
const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function formatTodayDate(language = 'ml', now = new Date()) {
  const day = now.getDay();
  const month = now.getMonth();
  const date = now.getDate();
  const year = now.getFullYear();
  return language === 'en'
    ? `${EN_DAYS[day]}, ${EN_MONTHS[month]} ${date}, ${year}`
    : `${ML_DAYS[day]}, ${ML_MONTHS[month]} ${date}, ${year}`;
}

export function renderTodayDate(language = 'ml', id = 'date-text') {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = formatTodayDate(language);
    el.lang = language;
  }
}

let clockStarted = false;

export function startDateClock() {
  if (clockStarted) return;
  clockStarted = true;
  const refresh = () => renderTodayDate(document.documentElement.lang === 'en' ? 'en' : 'ml');
  window.setInterval(refresh, 30000);
  document.addEventListener('visibilitychange', refresh);
}
