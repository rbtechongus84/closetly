// Native photo storage: photos are already files inside the app (see photos.ts).
// The web version lives in imageStore.web.ts.
import { File } from 'expo-file-system';

export async function saveImage(uri: string): Promise<string> {
  if (!uri.startsWith('data:')) return uri;
  // Cutouts arrive as data URLs; keep them inline (rare on native for now).
  return uri;
}

export async function loadImage(ref: string): Promise<string | null> {
  return ref;
}

export async function deleteImage(ref: string | null): Promise<void> {
  if (!ref || !ref.startsWith('file:')) return;
  try {
    const f = new File(ref);
    if (f.exists) f.delete();
  } catch {
    // File already gone: nothing to clean up.
  }
}
