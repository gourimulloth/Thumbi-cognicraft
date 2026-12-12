import { renderTodayDate } from './date.js';

const $ = id => document.getElementById(id);
let preparedImageData = '';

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
        if (dataUrl.length > 640000) {
          resolve(canvas.toDataURL('image/jpeg', 0.65));
        } else {
          resolve(dataUrl);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function renderPhotos(photos) {
  const list = $('photo-list');
  list.innerHTML = '';
  if (!photos.length) {
    const empty = document.createElement('p');
    empty.className = 'lbl-en';
    empty.textContent = 'ഇതുവരെ ചിത്രങ്ങൾ ചേർത്തിട്ടില്ല / No photos saved yet.';
    list.appendChild(empty);
    return;
  }

  for (const photo of photos) {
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
      pill.textContent = 'മാതൃക / Sample';
      meta.appendChild(pill);
    }

    top.append(img, meta);
    item.appendChild(top);

    const actions = document.createElement('div');
    actions.className = 'button-row';

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'action-button danger';
    removeBtn.innerHTML = '<span class="lbl-ml" lang="ml">നീക്കം ചെയ്യൂ</span><span class="lbl-en" lang="en">Remove</span>';
    removeBtn.addEventListener('click', async () => {
      removeBtn.disabled = true;
      try {
        const res = await fetch(`/api/photos/${encodeURIComponent(photo.id)}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('delete-failed');
        try {
          if (sessionStorage.getItem('thuna-session-photo-id') === photo.id) {
            sessionStorage.removeItem('thuna-session-photo-id');
          }
        } catch {}
        await loadPhotos();
      } catch {
        removeBtn.disabled = false;
        showNotice('നീക്കം ചെയ്യാനായില്ല. വീണ്ടും ശ്രമിക്കൂ. / Could not remove photo. Please try again.');
      }
    });

    actions.appendChild(removeBtn);
    item.appendChild(actions);
    list.appendChild(item);
  }
}

async function loadPhotos() {
  try {
    const res = await fetch('/api/photos');
    const data = await res.json();
    renderPhotos(Array.isArray(data.photos) ? data.photos : []);
  } catch {
    showNotice('ചിത്രങ്ങൾ ലോഡ് ചെയ്യാനായില്ല. / Could not load family photos.');
  }
}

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
    showNotice('ഈ ചിത്രം വായിക്കാനായില്ല. മറ്റൊരു ചിത്രം തിരഞ്ഞെടുക്കൂ. / Could not read this image. Please choose a JPG, PNG, or WebP photo.');
  }
});

$('photo-form').addEventListener('submit', async event => {
  event.preventDefault();
  showNotice('');
  if (!preparedImageData) {
    showNotice('ദയവായി ഒരു ചിത്രം തിരഞ്ഞെടുക്കൂ. / Please choose a photo first.');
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
      sessionStorage.setItem('thuna-session-photo-id', data.photo.id);
    } catch {}
    $('photo-form').reset();
    preparedImageData = '';
    $('photo-preview-box').classList.add('hidden');
    showNotice('കുടുംബ ഓർമ്മ ചേർത്തു! ഇപ്പോൾ “സംസാരിക്കാം / Talk” പേജിൽ തുണ ഈ ചിത്രത്തെക്കുറിച്ച് ചോദിക്കും. / Family photo saved! Open Talk to see Thuna gently ask about it.');
    await loadPhotos();
  } catch {
    showNotice('ചിത്രം ചേർക്കാനായില്ല. എല്ലാ വിവരങ്ങളും നൽകി വീണ്ടും ശ്രമിക്കൂ. / Could not save photo. Please check all fields and try again.');
  } finally {
    button.disabled = false;
  }
});

renderTodayDate();
loadPhotos();
