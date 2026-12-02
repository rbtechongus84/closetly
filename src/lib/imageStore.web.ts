// Web photo storage in IndexedDB (much larger than localStorage, which caps at ~5 MB).
// Pieces keep a short reference ("idb:<key>") instead of the whole image.
const DB = 'closetly-images';
const STORE = 'images';
const PREFIX = 'idb:';

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const req = run(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/** Saves a data URL and returns the reference to keep on the piece. Falls back to the data URL itself. */
export async function saveImage(dataUrl: string): Promise<string> {
  if (!dataUrl.startsWith('data:')) return dataUrl;
  const key = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  try {
    await tx('readwrite', (s) => s.put(dataUrl, key));
    return PREFIX + key;
  } catch {
    return dataUrl; // IndexedDB unavailable (e.g. private mode): keep inline
  }
}

const cache = new Map<string, string>();

/** Turns a stored reference back into something an <Image> can show. */
export async function loadImage(ref: string): Promise<string | null> {
  if (!ref.startsWith(PREFIX)) return ref;
  const hit = cache.get(ref);
  if (hit) return hit;
  try {
    const value = await tx<string | undefined>('readonly', (s) => s.get(ref.slice(PREFIX.length)));
    if (value) cache.set(ref, value);
    return value ?? null;
  } catch {
    return null;
  }
}

export async function deleteImage(ref: string | null): Promise<void> {
  if (!ref?.startsWith(PREFIX)) return;
  cache.delete(ref);
  await tx('readwrite', (s) => s.delete(ref.slice(PREFIX.length))).catch(() => undefined);
}
