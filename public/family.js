import {
  applyLanguageCopy,
  finishLanguageBoot,
  getSavedLanguage,
  localizePhoto,
  saveLanguage,
  watchSavedLanguage,
} from './i18n.js';
import { renderRecallDashboard } from './recall-family.js';
import { createCareClient, initCare } from './care.js';
import { initReminders } from './reminders.js';
import { clampPitch, DEFAULT_PITCH, DEFAULT_RATE, speak } from './speech.js';
import { RECALL_COPY } from './recall.js';
import { initFamilyRoutine } from './routine.js';
import { CALM_COPY, CALM_TIME_KEY, calmVoiceSettings, getCalmTime, isCalmTime, requestCalmPreview, saveCalmTime, validCalmTime } from './calm-mode.js';
import { initFamilyImportantThings } from './important-things.js';
import { initFamilyMusic } from './music.js';
import { initFamilyWhosWho } from './whos-who.js';
import { initCaregiverGate } from './caregiver.js';
import { initCaregiverSettings } from './caregiver-settings.js';
import { initCaregiverHub } from './caregiver-hub.js';
import { getVoiceVolume } from './quiet-mode.js';

const PAGE_COPY = {
  ml: {
    title: 'പരിപാലകർ — തുമ്പി / Thumbi',
    uploadHeading: 'കുടുംബ ചിത്രം ചേർക്കൂ',
    uploadIntro: 'ഒരു സെഷനിൽ ഒരു ചിത്രം തുമ്പി കാണിക്കും. നിങ്ങൾ നൽകുന്ന ഓർമ്മ അടിസ്ഥാനമാക്കി തുമ്പി സ്നേഹത്തോടെ സംസാരിക്കും.',
    choosePhoto: 'ചിത്രം തിരഞ്ഞെടുക്കൂ',
    nameLabel: 'പേര്',
    namePlaceholder: 'ഉദാ: മീര',
    relLabel: 'ബന്ധം',
    relPlaceholder: 'ഉദാ: ചെറുമകൾ',
    storyLabel: 'ചെറിയ ഓർമ്മ',
    storyPlaceholder: 'എവിടെ, എപ്പോൾ എടുത്ത ചിത്രമാണെന്ന് ചെറുതായി എഴുതൂ',
    savePhoto: 'കുടുംബ ഓർമ്മ ചേർക്കൂ',
    savedHeading: 'ചേർത്ത കുടുംബ ചിത്രങ്ങൾ',
    genericSavedPhoto: 'കുടുംബ ചിത്രം',
    empty: 'ഇതുവരെ ചിത്രങ്ങൾ ചേർത്തിട്ടില്ല.',
    sampleBadge: 'മാതൃക',
    remove: 'നീക്കം ചെയ്യൂ',
    readError: 'ഈ ചിത്രം വായിക്കാനായില്ല. മറ്റൊരു ചിത്രം തിരഞ്ഞെടുക്കൂ.',
    pickFirst: 'ദയവായി ഒരു ചിത്രം തിരഞ്ഞെടുക്കൂ.',
    savedOk: 'കുടുംബ ഓർമ്മ ചേർത്തു! “സംസാരിക്കാം” പേജിൽ തുമ്പി ഈ ചിത്രം കാണിക്കും.',
    saveFailed: 'ചിത്രം ചേർക്കാനായില്ല. എല്ലാ വിവരങ്ങളും നൽകി വീണ്ടും ശ്രമിക്കൂ.',
    loadFailed: 'ചിത്രങ്ങൾ ലോഡ് ചെയ്യാനായില്ല.',
    deleteFailed: 'നീക്കം ചെയ്യാനായില്ല. വീണ്ടും ശ്രമിക്കൂ.',
    privacyHeading: 'വിവരങ്ങളും സ്വകാര്യതയും',
    recallPrivacy: RECALL_COPY.ml.privacy,
    chatPrivacy: 'സാധാരണ സംഭാഷണവും തിരഞ്ഞെടുത്ത ചിത്രത്തിലെ പേരും ബന്ധവും കഥയും മറുപടിക്കായി ജെമിനിയിലേക്ക് അയയ്ക്കും. സംഭാഷണത്തിന്റെ അടുത്തകാല സന്ദേശങ്ങൾ ഈ പേജിലെ താൽക്കാലിക ഓർമ്മയിൽ മാത്രം. ബ്രൗസറിന്റെ ശബ്ദ സേവനം മൈക്ക് ശബ്ദം കൈകാര്യം ചെയ്തേക്കാം; തുമ്പി ശബ്ദം സൂക്ഷിക്കില്ല.',
    reminderPrivacy: 'ഓർമ്മിപ്പിക്കൽ സമയവും സ്ഥിരീകരണവും ഈ ബ്രൗസറിൽ സൂക്ഷിക്കും. സംസാര പേജോ കുടുംബ പേജോ തുറന്നിരിക്കണം; കമ്പ്യൂട്ടർ ഉറങ്ങുകയോ പേജ് അടയ്ക്കുകയോ ചെയ്താൽ ഓർമ്മിപ്പിക്കൽ ഉറപ്പില്ല. ചേർത്ത ചിത്രങ്ങളും കഥകളും നീക്കം ചെയ്യുന്നതുവരെ ഈ കമ്പ്യൂട്ടറിൽ സൂക്ഷിക്കും.',
    localPrivacy: 'ഇത് ഒരു വീട്ടിനുള്ള പ്രാദേശിക മാതൃക മാത്രം; കുടുംബ ഉപകരണങ്ങൾക്കിടയിൽ സ്വയമേവ വിവരങ്ങൾ പങ്കിടില്ല. പൂർത്തിയായ ചോദ്യങ്ങളുടെ ഒത്തുവരവ്, സമയം, ആവർത്തനം എന്നിവയുടെ കണക്കുകൾ മാത്രം മുപ്പത് ദിവസം വരെ സൂക്ഷിക്കും. പൂർത്തിയാകാത്ത ചോദ്യങ്ങളുടെ ഉത്തരങ്ങൾ മായും. സൂചകങ്ങൾ ഉറപ്പാക്കിയ പരിശോധനയല്ല; ഡോക്ടറുമായി ചർച്ച ചെയ്യേണ്ട മാറ്റങ്ങൾ, രോഗനിർണയമല്ല.',
  },
  en: {
    title: 'Caregiver — തുമ്പി / Thumbi',
    uploadHeading: 'Add a family photo',
    uploadIntro: 'Thumbi shows one photo per session on the main screen and uses your short story gently as background.',
    choosePhoto: 'Choose photo',
    nameLabel: 'Name',
    namePlaceholder: 'e.g. Meera',
    relLabel: 'Relationship',
    relPlaceholder: 'e.g. Granddaughter',
    storyLabel: 'Short story',
    storyPlaceholder: 'Write a short memory about when and where this was taken',
    savePhoto: 'Save family photo',
    savedHeading: 'Saved family photos',
    genericSavedPhoto: 'Family photo',
    empty: 'No photos saved yet.',
    sampleBadge: 'Sample',
    remove: 'Remove',
    readError: 'Could not read this image. Please choose a JPG, PNG, or WebP photo.',
    pickFirst: 'Please choose a photo first.',
    savedOk: 'Family photo saved! Open Talk to see it on the companion screen.',
    saveFailed: 'Could not save photo. Please check all fields and try again.',
    loadFailed: 'Could not load family photos.',
    deleteFailed: 'Could not remove photo. Please try again.',
    privacyHeading: 'Data and privacy',
    recallPrivacy: RECALL_COPY.en.privacy,
    chatPrivacy: 'Ordinary chat text and the selected photo’s name, relationship and story are sent to Gemini for replies. Recent chat history stays only in page memory. Browser speech services may process microphone audio; Thumbi does not save audio.',
    reminderPrivacy: 'Reminder schedules and confirmations stay in this browser. Keep Talk or Family open; reminders are not guaranteed when the page is closed or the computer sleeps. Uploaded photos and stories stay on this computer until removed.',
    localPrivacy: 'Single-household local prototype, not automatic sync between family devices. Only completed-check totals for matches, timing and repetition are stored for up to 30 days. Incomplete checks are discarded. These indicators are unvalidated: changes to discuss with a doctor, not a diagnosis.',
  },
};

const $ = id => document.getElementById(id);
let language = getSavedLanguage();
let familyReady = false, familyLanguage = null, familyStop = () => {};
let settingsManager = null;
let hubManager = null;
let caregiverGate = null;
function chooseLanguage(next, persist = true) {
  const selected = next === 'en' ? 'en' : 'ml';
  if (persist && selected === language) return;
  language = selected; if (persist) saveLanguage(language);
  if (familyLanguage) familyLanguage(language, { persist });
  else { applyLanguageCopy(language, PAGE_COPY); document.title = PAGE_COPY[language].title; }
  caregiverGate?.render(); settingsManager?.setLanguage();
  hubManager?.render();
}
$('lang-ml').addEventListener('click', () => chooseLanguage('ml'));
$('lang-en').addEventListener('click', () => chooseLanguage('en'));
caregiverGate = initCaregiverGate({ mode: 'family', getLanguage: () => language,
  onUnlock: () => queueMicrotask(() => { if (!familyReady) { familyReady = true; startFamily(); } }),
  onLock: () => { hubManager?.close({ restoreFocus: false }); familyStop(); settingsManager?.clear(); },
});
hubManager = initCaregiverHub({ getLanguage: () => language, getGate: () => caregiverGate });
watchSavedLanguage(() => language, next => chooseLanguage(next, false));
chooseLanguage(language, false);
finishLanguageBoot();
function startFamily() {
let preparedImageData = '';
let cachedPhotos = [];
let cachedCare = null;
let dashboardError = false;
let dashboardLoading = true;
const routineManager = initFamilyRoutine({ language });
const importantManager = initFamilyImportantThings({ language });
const musicManager = initFamilyMusic({ language });
const whosWhoManager = initFamilyWhosWho({
  language, prepareImage: resizeImageFile,
  uploadPhoto: async payload => {
    const res = await fetch('/api/photos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const data = await res.json();
    if (!res.ok || !data.photo) throw new Error(data.error || 'photo-save-failed');
    return data.photo;
  },
  removePhoto: async id => {
    const res = await fetch(`/api/photos/${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('photo-cleanup-failed');
    return true;
  },
  onPhotosChanged: photos => renderPhotos(photos, { syncWho: false }),
});
const careClient = createCareClient();
let careManager = null;
let speechController = null;
let calmSettingStatus = '';
function stopSpeech() { speechController?.abort(); window.speechSynthesis?.cancel(); }
function voiceSettings() {
  try {
    const saved = localStorage.getItem('thumbi-voice-pitch');
    return calmVoiceSettings(isCalmTime(getCalmTime()), { voiceURI: localStorage.getItem(`thumbi-voice-uri-${language}`) || '',
      pitch: saved && Number(saved) !== 1.1 ? clampPitch(saved) : DEFAULT_PITCH, rate: DEFAULT_RATE, volume: getVoiceVolume() });
  } catch { return calmVoiceSettings(isCalmTime(getCalmTime()), { pitch: DEFAULT_PITCH, rate: DEFAULT_RATE, volume: getVoiceVolume() }); }
}
const reminderManager = initReminders({
  language, getVoiceSettings: voiceSettings, beforeAlert: stopSpeech,
  onChange: () => careManager?.syncReminders(),
  canAlert: () => caregiverGate.unlocked && !$('caregiver-dialog').open && !careManager?.active && !$('fall-dialog').open,
});
careManager = initCare({
  language, client: careClient, getReminders: () => reminderManager.snapshot(),
  beforeFall: stopSpeech, onFallEnd: () => { stopSpeech(); reminderManager.check(); },
  playPrompt: (text, onError) => {
    stopSpeech();
    speechController = new AbortController();
    speak({ text, language, ...voiceSettings(), signal: speechController.signal, onError }).catch(onError);
  },
  onStatus: (state, { error }) => {
    cachedCare = state; dashboardError = error; dashboardLoading = false;
    renderRecallDashboard(language, document, cachedCare, { error });
    hubManager.update(cachedCare, { error });
  },
});

function showNotice(text) {
  const box = $('family-notice');
  box.textContent = text || '';
  box.classList.toggle('hidden', !text);
}

function resizeImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read-failed'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('invalid-image'));
      img.onload = () => {
        const maxDim = 800;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        resolve(dataUrl.length > 640000 ? canvas.toDataURL('image/jpeg', 0.65) : dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function renderPhotos(photos, { syncWho = true } = {}) {
  cachedPhotos = photos;
  if (syncWho) whosWhoManager.setPhotos(photos);
  const copy = PAGE_COPY[language];
  const list = $('photo-list');
  list.innerHTML = '';
  if (!photos.length) {
    const empty = document.createElement('p');
    empty.className = 'lbl-en';
    empty.textContent = copy.empty;
    list.appendChild(empty);
    return;
  }

  for (const rawPhoto of photos) {
    const photo = localizePhoto(rawPhoto, language);
    const item = document.createElement('article');
    item.className = 'saved-photo-item';

    const top = document.createElement('div');
    top.className = 'saved-photo-top';

    const img = document.createElement('img');
    img.className = 'saved-photo-thumb';
    img.src = photo.imageData;
    img.alt = photo.name;

    const meta = document.createElement('div');
    meta.className = 'saved-photo-meta';

    const name = document.createElement('h3');
    name.className = 'saved-photo-name';
    name.textContent = photo.name || copy.genericSavedPhoto;

    const rel = document.createElement('p');
    rel.className = 'saved-photo-rel';
    rel.textContent = photo.relationship;

    const story = document.createElement('p');
    story.className = 'saved-photo-story';
    story.textContent = photo.story;

    meta.append(name, rel, story);
    if (photo.isSample) {
      const pill = document.createElement('span');
      pill.className = 'sample-pill';
      pill.textContent = copy.sampleBadge;
      meta.appendChild(pill);
    }

    top.append(img, meta);
    item.appendChild(top);

    const actions = document.createElement('div');
    actions.className = 'button-row';

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'action-button danger';
    removeBtn.textContent = copy.remove;
    removeBtn.addEventListener('click', async () => {
      removeBtn.disabled = true;
      try {
        const res = await fetch(`/api/photos/${encodeURIComponent(photo.id)}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('delete-failed');
        try {
          if (sessionStorage.getItem('thumbi-session-photo-id') === photo.id) {
            sessionStorage.removeItem('thumbi-session-photo-id');
          }
        } catch {}
        await loadPhotos();
      } catch {
        removeBtn.disabled = false;
        showNotice(PAGE_COPY[language].deleteFailed);
      }
    });

    actions.appendChild(removeBtn);
    item.appendChild(actions);
    list.appendChild(item);
  }
}

function renderCalmSettings() {
  const copy = CALM_COPY[language];
  $('calm-start-label').textContent = copy.startLabel;
  $('calm-setting-note').textContent = copy.settingNote;
  $('calm-setting-status').textContent = copy[calmSettingStatus] || '';
  $('preview-calm-mode').textContent = copy.preview;
  $('calm-preview-note').textContent = copy.previewNote;
  $('calm-start-time').value = getCalmTime();
}

function applyLanguage(next, { persist = true } = {}) {
  language = next === 'en' ? 'en' : 'ml';
  if (persist) saveLanguage(language);
  stopSpeech();
  applyLanguageCopy(language, PAGE_COPY);
  reminderManager.setLanguage(language);
  routineManager.setLanguage(language);
  importantManager.setLanguage(language);
  musicManager.setLanguage(language);
  whosWhoManager.setLanguage(language);
  careManager.setLanguage(language);
  document.title = PAGE_COPY[language].title;
  showNotice('');
  renderPhotos(cachedPhotos);
  renderCalmSettings();
  renderRecallDashboard(language, document, cachedCare, { loading: dashboardLoading, error: dashboardError });
  hubManager.update(cachedCare, { loading: dashboardLoading, error: dashboardError });
}

async function loadPhotos() {
  try {
    const res = await fetch('/api/photos');
    const data = await res.json();
    renderPhotos(Array.isArray(data.photos) ? data.photos : []);
  } catch {
    showNotice(PAGE_COPY[language].loadFailed);
  }
}

familyLanguage = applyLanguage;
familyStop = stopSpeech;

$('calm-start-time').addEventListener('change', () => {
  const time = $('calm-start-time').value;
  calmSettingStatus = !validCalmTime(time) ? 'invalid' : saveCalmTime(time) ? 'saved' : 'saveFailed';
  $('calm-setting-status').textContent = CALM_COPY[language][calmSettingStatus];
});
$('preview-calm-mode').addEventListener('click', () => {
  if (!requestCalmPreview()) {
    calmSettingStatus = 'previewFailed';
    $('calm-setting-status').textContent = CALM_COPY[language].previewFailed;
    return;
  }
  window.location.assign('/#calm-card');
});
window.addEventListener('storage', event => {
  if (event.key === CALM_TIME_KEY || event.key === null) { calmSettingStatus = ''; renderCalmSettings(); }
});

$('photo-file').addEventListener('change', async event => {
  showNotice('');
  const file = event.target.files?.[0];
  if (!file) {
    preparedImageData = '';
    $('photo-preview-box').classList.add('hidden');
    return;
  }
  try {
    preparedImageData = await resizeImageFile(file);
    $('photo-preview').src = preparedImageData;
    $('photo-preview-box').classList.remove('hidden');
  } catch {
    preparedImageData = '';
    $('photo-preview-box').classList.add('hidden');
    showNotice(PAGE_COPY[language].readError);
  }
});

$('photo-form').addEventListener('submit', async event => {
  event.preventDefault();
  showNotice('');
  if (!preparedImageData) {
    showNotice(PAGE_COPY[language].pickFirst);
    return;
  }
  const button = $('save-photo-button');
  button.disabled = true;
  try {
    const res = await fetch('/api/photos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: $('photo-name').value.trim(),
        relationship: $('photo-relationship').value.trim(),
        story: $('photo-story').value.trim(),
        imageData: preparedImageData,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.photo) throw new Error(data.error || 'save-failed');
    try {
      sessionStorage.setItem('thumbi-session-photo-id', data.photo.id);
    } catch {}
    $('photo-form').reset();
    preparedImageData = '';
    $('photo-preview-box').classList.add('hidden');
    showNotice(PAGE_COPY[language].savedOk);
    await loadPhotos();
  } catch {
    showNotice(PAGE_COPY[language].saveFailed);
  } finally {
    button.disabled = false;
  }
});

settingsManager = initCaregiverSettings({ getLanguage: () => language, gate: caregiverGate, onReset: renderCalmSettings });
applyLanguage(language, { persist: false });
loadPhotos();
window.addEventListener('pagehide', stopSpeech);

}
