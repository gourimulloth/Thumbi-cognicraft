const ML_DAYS = ['ഞായർ', 'തിങ്കൾ', 'ചൊവ്വ', 'ബുധൻ', 'വ്യാഴം', 'വെള്ളി', 'ശനി'];
const EN_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const ML_MONTHS = ['ജനുവരി', 'ഫെബ്രുവരി', 'മാർച്ച്', 'ഏപ്രിൽ', 'മേയ്', 'ജൂൺ', 'ജൂലൈ', 'ഓഗസ്റ്റ്', 'സെപ്റ്റംബർ', 'ഒക്ടോബർ', 'നവംബർ', 'ഡിസംബർ'];
const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function renderTodayDate(mlId = 'date-ml', enId = 'date-en') {
  const now = new Date();
  const day = now.getDay();
  const month = now.getMonth();
  const date = now.getDate();
  const year = now.getFullYear();
  const ml = document.getElementById(mlId);
  const en = document.getElementById(enId);
  if (ml) ml.textContent = `${ML_DAYS[day]}, ${ML_MONTHS[month]} ${date}, ${year}`;
  if (en) en.textContent = `${EN_DAYS[day]}, ${EN_MONTHS[month]} ${date}, ${year}`;
}
