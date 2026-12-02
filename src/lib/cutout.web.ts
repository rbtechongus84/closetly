// Background removal on the web: runs fully in the browser (no upload).
// The library and its AI model (~40 MB) are fetched on first use and then cached by the browser.
const LIB_URL = 'https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.7.0/+esm';
const MAX_SIDE = 900;

type RemoveFn = (img: Blob, cfg: unknown) => Promise<Blob>;

// Plain runtime import so the bundler does not try to bundle the CDN module.
const runtimeImport = new Function('u', 'return import(u)') as (u: string) => Promise<{ removeBackground: RemoveFn }>;

let libPromise: Promise<{ removeBackground: RemoveFn }> | null = null;

export const isCutoutSupported = true;

async function downscale(uri: string): Promise<Blob> {
  const img = new Image();
  img.src = uri;
  await img.decode();
  const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not read the photo'))), 'image/jpeg', 0.9));
}

const toDataUrl = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error ?? new Error('Could not read the image'));
    r.readAsDataURL(blob);
  });

/** Returns the photo with a transparent background (PNG data URL). Throws on failure. */
export async function removeBackground(uri: string, onProgress?: (pct: number) => void): Promise<string> {
  libPromise ??= runtimeImport(LIB_URL);
  let lib;
  try {
    lib = await libPromise;
  } catch (e) {
    libPromise = null; // allow a retry (e.g. offline the first time)
    throw e;
  }
  const input = await downscale(uri);
  const out = await lib.removeBackground(input, {
    model: 'isnet_quint8',
    output: { format: 'image/png' },
    progress: (key: string, current: number, total: number) => {
      if (onProgress && total > 0 && key.startsWith('fetch')) onProgress(Math.round((current / total) * 100));
    },
  });
  return toDataUrl(out);
}

/** Makes any photo smaller before saving, so storage does not fill up. */
export async function shrinkPhoto(uri: string): Promise<string> {
  return toDataUrl(await downscale(uri));
}

/**
 * Average color of the visible (non-transparent) pixels of a cutout, as [r, g, b].
 * Returns null when the image has no visible pixels.
 */
export async function averageColor(uri: string): Promise<[number, number, number] | null> {
  const img = new Image();
  img.src = uri;
  await img.decode();
  const w = 64;
  const h = Math.max(1, Math.round((img.naturalHeight / img.naturalWidth) * w));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, w, h);
  const px = ctx.getImageData(0, 0, w, h).data;
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3] < 200) continue;
    r += px[i]; g += px[i + 1]; b += px[i + 2]; n++;
  }
  return n ? [r / n, g / n, b / n] : null;
}
