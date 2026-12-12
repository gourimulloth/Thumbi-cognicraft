import {
  applyLanguageCopy,
  getSavedLanguage,
  localizePhoto,
  saveLanguage,
} from './i18n.js';
import { renderRecallDashboard } from './recall-family.js';
import { createCareClient } from './care.js';

const PAGE_COPY = {
  ml: {
    title: 'കുടുംബം — തുമ്പി / Thumbi',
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
    empty: 'ഇതുവരെ ചിത്രങ്ങൾ ചേർത്തിട്ടില്ല.',
    sampleBadge: 'മാതൃക',
    remove: 'നീക്കം ചെയ്യൂ',
    readError: 'ഈ ചിത്രം വായിക്കാനായില്ല. മറ്റൊരു ചിത്രം തിരഞ്ഞെടുക്കൂ.',
    pickFirst: 'ദയവായി ഒരു ചിത്രം തിരഞ്ഞെടുക്കൂ.',
    savedOk: 'കുടുംബ ഓർമ്മ ചേർത്തു! “സംസാരിക്കാം” പേജിൽ തുമ്പി ഈ ചിത്രം കാണിക്കും.',
    saveFailed: 'ചിത്രം ചേർക്കാനായില്ല. എല്ലാ വിവരങ്ങളും നൽകി വീണ്ടും ശ്രമിക്കൂ.',
    loadFailed: 'ചിത്രങ്ങൾ ലോഡ് ചെയ്യാനായില്ല.',
    deleteFailed: 'നീക്കം ചെയ്യാനായില്ല. വീണ്ടും ശ്രമിക്കൂ.',
  },
  en: {
    title: 'Family — തുമ്പി / Thumbi',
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
    empty: 'No photos saved yet.',
    sampleBadge: 'Sample',
    remove: 'Remove',
    readError: 'Could not read this image. Please choose a JPG, PNG, or WebP photo.',
    pickFirst: 'Please choose a photo first.',
    savedOk: 'Family photo saved! Open Talk to see it on the companion screen.',
    saveFailed: 'Could not save photo. Please check all fields and try again.',
    loadFailed: 'Could not load family photos.',
    deleteFailed: 'Could not remove photo. Please try again.',
  },
};

const $ = id => document.getElementById(id);
let language = getSavedLanguage();
let preparedImageData = '';
let cachedPhotos = [];
let cachedCare = null;
let dashboardError = false;
let dashboardLoading = true;
const careClient = createCareClient();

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

function renderPhotos(photos) {
  cachedPhotos = photos;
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
    name.textContent = photo.name;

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

function applyLanguage(next, { persist = true } = {}) {
  language = next === 'en' ? 'en' : 'ml';
  if (persist) saveLanguage(language);
  applyLanguageCopy(language, PAGE_COPY);
  document.title = PAGE_COPY[language].title;
  showNotice('');
  renderPhotos(cachedPhotos);
  renderRecallDashboard(language, document, cachedCare, { loading: dashboardLoading, error: dashboardError });
  if (persist) careClient.post('/api/care/events', {
    id: crypto.randomUUID(), type: 'language', language, value: null,
  }).catch(() => {});
}

async function loadDashboard() {
  try {
    cachedCare = await careClient.status();
    dashboardError = !cachedCare.storageReady;
  } catch { cachedCare = null; dashboardError = true; }
  dashboardLoading = false;
  renderRecallDashboard(language, document, cachedCare, { error: dashboardError });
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

$('lang-ml').addEventListener('click', () => applyLanguage('ml'));
$('lang-en').addEventListener('click', () => applyLanguage('en'));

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

applyLanguage(language, { persist: false });
loadPhotos();
loadDashboard();
document.addEventListener('visibilitychange', () => { if (!document.hidden) loadDashboard(); });
setInterval(() => { if (!document.hidden) loadDashboard(); }, 30000);
