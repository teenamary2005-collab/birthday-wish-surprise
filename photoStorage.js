import { universeConfig } from './universeConfig';

const DB_NAME = 'our_little_universe_db';
const DB_VERSION = 1;
const STORE_NAME = 'personalization';
const STATE_KEY = 'universe_state_v1';

const ACCEPTED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB not available'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function loadUniverseState() {
  const defaultState = {
    boyfriendName: universeConfig.boyfriendName,
    yourName: universeConfig.yourName,
    memories: universeConfig.memories.map((m) => ({ ...m })),
    finalMemory: { ...universeConfig.finalMemory },
  };

  try {
    const db = await openDatabase();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(STATE_KEY);
      req.onsuccess = () => {
        if (req.result) {
          resolve({
            ...defaultState,
            ...req.result,
            memories:
              Array.isArray(req.result.memories) && req.result.memories.length > 0
                ? req.result.memories
                : defaultState.memories,
            finalMemory: {
              ...defaultState.finalMemory,
              ...(req.result.finalMemory || {}),
            },
          });
        } else {
          resolve(defaultState);
        }
      };
      req.onerror = () => resolve(defaultState);
    });
  } catch {
    return defaultState;
  }
}

export async function saveUniverseState(state) {
  try {
    const db = await openDatabase();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(state, STATE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Could not persist universe state to IndexedDB:', err);
  }
}

export async function resetUniverseState() {
  const defaultState = {
    boyfriendName: universeConfig.boyfriendName,
    yourName: universeConfig.yourName,
    memories: universeConfig.memories.map((m) => ({ ...m })),
    finalMemory: { ...universeConfig.finalMemory },
  };
  await saveUniverseState(defaultState);
  return defaultState;
}

/**
 * Validates and optimizes an uploaded image file (JPG, JPEG, PNG, WebP)
 * so 3D frames render sharply while staying fast on mobile devices.
 */
export function processImageFile(file, maxDimension = 1400) {
  return new Promise((resolve, reject) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    const isValidExt = ['jpg', 'jpeg', 'png', 'webp'].includes(ext || '');
    if (!ACCEPTED_MIME_TYPES.has(file.type) && !isValidExt) {
      reject(new Error('Please upload a JPG, JPEG, PNG, or WebP photograph.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image data.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(mime, 0.88);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Generates an elegant luxury museum placeholder texture (never stock photos)
 * for memory frames before personal photographs are uploaded.
 */
export function createLuxuryPlaceholderDataUrl({
  title = 'Our Memory',
  dateLabel = 'Chapter',
  accent = 'emerald',
  isCenterpiece = false,
}) {
  const canvas = document.createElement('canvas');
  canvas.width = isCenterpiece ? 1024 : 768;
  canvas.height = isCenterpiece ? 768 : 960;
  const ctx = canvas.getContext('2d');

  const w = canvas.width;
  const h = canvas.height;

  // Deep radial background gradient
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.42, 30, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  if (accent === 'violet') {
    grad.addColorStop(0, '#3b1566');
    grad.addColorStop(0.55, '#190b30');
    grad.addColorStop(1, '#07040e');
  } else if (accent === 'gold') {
    grad.addColorStop(0, '#352610');
    grad.addColorStop(0.55, '#141926');
    grad.addColorStop(1, '#06050c');
  } else {
    grad.addColorStop(0, '#064e3b');
    grad.addColorStop(0.55, '#071f24');
    grad.addColorStop(1, '#05040a');
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle aurora wash
  const aurora = ctx.createLinearGradient(0, 0, w, h);
  aurora.addColorStop(0, 'rgba(16, 185, 129, 0.16)');
  aurora.addColorStop(0.5, 'rgba(168, 85, 247, 0.14)');
  aurora.addColorStop(1, 'rgba(245, 208, 97, 0.12)');
  ctx.fillStyle = aurora;
  ctx.fillRect(0, 0, w, h);

  // Twinkling constellation dots
  for (let i = 0; i < 65; i++) {
    const sx = ((Math.sin(i * 78.233) * 43758.5453) % 1 + 1) % 1 * w;
    const sy = ((Math.sin(i * 19.913) * 23421.631) % 1 + 1) % 1 * h;
    const r = (i % 3) + 0.8;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fillStyle = i % 5 === 0 ? 'rgba(253, 230, 138, 0.75)' : 'rgba(255, 255, 255, 0.45)';
    ctx.fill();
  }

  // Ornate inner filigree frame
  const pad = isCenterpiece ? 44 : 38;
  ctx.strokeStyle = 'rgba(245, 208, 97, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  ctx.strokeStyle = 'rgba(110, 231, 183, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(pad + 12, pad + 12, w - (pad + 12) * 2, h - (pad + 12) * 2);

  // Glowing golden heart emblem in center
  const cx = w / 2;
  const cy = h * 0.42;
  const scale = isCenterpiece ? 2.5 : 2.1;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 44);
  glow.addColorStop(0, 'rgba(245, 208, 97, 0.48)');
  glow.addColorStop(0.5, 'rgba(16, 185, 129, 0.24)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.bezierCurveTo(-22, -4, -24, -24, -10, -24);
  ctx.bezierCurveTo(-2, -24, 0, -16, 0, -14);
  ctx.bezierCurveTo(0, -16, 2, -24, 10, -24);
  ctx.bezierCurveTo(24, -24, 22, -4, 0, 12);
  ctx.closePath();

  const heartGrad = ctx.createLinearGradient(-16, -24, 16, 14);
  heartGrad.addColorStop(0, '#fde68a');
  heartGrad.addColorStop(0.5, '#34d399');
  heartGrad.addColorStop(1, '#c084fc');
  ctx.fillStyle = heartGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 248, 220, 0.85)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();

  // Chapter label
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fde68a';
  ctx.font = `600 ${isCenterpiece ? 24 : 20}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(dateLabel.toUpperCase(), cx, h * 0.62);

  // Title text
  ctx.fillStyle = '#ffffff';
  ctx.font = `italic 600 ${isCenterpiece ? 44 : 36}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(title, cx, h * 0.69);

  // Subtle prompt to upload photo
  ctx.fillStyle = 'rgba(209, 250, 229, 0.72)';
  ctx.font = `400 ${isCenterpiece ? 20 : 18}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText('Click "Customize Photos" to place our photograph here', cx, h * 0.78);

  return canvas.toDataURL('image/png');
}

