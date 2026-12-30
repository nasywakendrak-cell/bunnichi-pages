const GOOGLE_SHEETS_API_URL = '';
const FALLBACK_BACKGROUND = '#FDF1F4';
const FALLBACK_FOREGROUND = '#4A3138';
let sharedReviews = [];
let selectedRating = 5;
let reviewLoadError = '';

function showImageFallback(event) {
  const image = event.target;
  if (!(image instanceof HTMLImageElement) || image.dataset.fallbackApplied) return;
  image.dataset.fallbackApplied = 'true';
  event.stopImmediatePropagation();

  const label = (image.alt || 'Foto Bunnichi').slice(0, 80);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750" viewBox="0 0 600 750"><rect width="600" height="750" fill="${FALLBACK_BACKGROUND}"/><circle cx="300" cy="300" r="110" fill="#F7C6D0"/><text x="300" y="325" text-anchor="middle" font-size="100">🐰</text><text x="300" y="500" text-anchor="middle" fill="${FALLBACK_FOREGROUND}" font-family="sans-serif" font-size="28">${escapeSvgText(label)}</text></svg>`;
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function escapeSvgText(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&apos;'
  })[character]);
}

document.addEventListener('error', showImageFallback, true);

function renderSharedReviews() {
  const list = document.getElementById('rating-list');
  list.replaceChildren();
  if (!sharedReviews.length) {
    const empty = document.createElement('p');
    empty.className = 'text-xs text-slateSoft';
    empty.textContent = reviewLoadError || (GOOGLE_SHEETS_API_URL
      ? 'Belum ada ulasan.'
      : 'Ulasan bersama belum aktif. Admin perlu memasang URL Apps Script.');
    list.appendChild(empty);
    return;
  }

  sharedReviews.forEach((review) => {
    const card = document.createElement('div');
    card.className = 'bg-white p-2.5 rounded-xl border border-blush text-xs';
    const heading = document.createElement('div');
    heading.className = 'flex justify-between font-bold text-ink';
    const name = document.createElement('span');
    name.textContent = review.name;
    const stars = document.createElement('span');
    stars.className = 'text-amber-400';
    stars.textContent = `${'★'.repeat(review.stars)}${'☆'.repeat(5 - review.stars)}`;
    const text = document.createElement('p');
    text.className = 'text-charcoal mt-0.5';
    text.textContent = review.text;
    heading.append(name, stars);
    card.append(heading, text);
    list.appendChild(card);
  });
}

function callSheetsApi(params) {
  return new Promise((resolve, reject) => {
    if (!GOOGLE_SHEETS_API_URL) {
      reject(new Error('Penyimpanan bersama belum dikonfigurasi.'));
      return;
    }

    const callbackName = `bunnichiCallback${Date.now()}${Math.floor(Math.random() * 100000)}`;
    const script = document.createElement('script');
    const timeout = window.setTimeout(() => {
      cleanup();
      reject(new Error('Google Sheets tidak merespons. Coba lagi nanti.'));
    }, 15000);
    const cleanup = () => {
      window.clearTimeout(timeout);
      delete window[callbackName];
      script.remove();
    };

    window[callbackName] = (response) => {
      cleanup();
      if (!response || response.ok !== true) {
        reject(new Error(response?.error || 'Google Sheets gagal memproses permintaan.'));
        return;
      }
      resolve(response);
    };
    script.onerror = () => {
      cleanup();
      reject(new Error('Tidak dapat terhubung ke Google Sheets. Periksa URL deployment.'));
    };

    const query = new URLSearchParams({ ...params, callback: callbackName });
    script.src = `${GOOGLE_SHEETS_API_URL}${GOOGLE_SHEETS_API_URL.includes('?') ? '&' : '?'}${query}`;
    document.head.appendChild(script);
  });
}

async function loadSharedReviews() {
  if (!GOOGLE_SHEETS_API_URL) {
    renderSharedReviews();
    return;
  }
  try {
    const response = await callSheetsApi({ action: 'list' });
    sharedReviews = response.reviews;
    reviewLoadError = '';
    renderSharedReviews();
  } catch (error) {
    reviewLoadError = error.message;
    renderSharedReviews();
    showToast(error.message);
  }
}

window.renderReviews = renderSharedReviews;
window.handleFeedback = async function handleFeedback(event) {
  event.preventDefault();
  const name = document.getElementById('fb-nama').value.trim();
  const message = document.getElementById('fb-pesan').value.trim();
  try {
    await callSheetsApi({ action: 'feedback', name, text: message });
    event.target.reset();
    showToast('Kritik & saran berhasil dikirim. Terima kasih!');
  } catch (error) {
    showToast(error.message);
  }
};

window.handleRating = async function handleRating(event) {
  event.preventDefault();
  const name = document.getElementById('rt-nama').value.trim();
  const text = document.getElementById('rt-ulasan').value.trim();
  try {
    await callSheetsApi({
      action: 'review',
      name,
      text,
      stars: String(selectedRating)
    });
    event.target.reset();
    await loadSharedReviews();
    showToast('Penilaian berhasil dikirim. Terima kasih!');
  } catch (error) {
    showToast(error.message);
  }
};

document.querySelectorAll('.star-icon').forEach((button) => {
  button.addEventListener('click', () => {
    selectedRating = Number(button.dataset.val);
    document.querySelectorAll('.star-icon').forEach((star) => {
      star.className = Number(star.dataset.val) <= selectedRating
        ? 'star-icon text-amber-400'
        : 'star-icon text-slateSoft/40';
    });
  });
});

window.addEventListener('DOMContentLoaded', loadSharedReviews);
