// Native (iPhone app) version: background removal is not available yet in the native build.
// The web version lives in cutout.web.ts.
export const isCutoutSupported = false;

export async function removeBackground(_uri: string, _onProgress?: (pct: number) => void): Promise<string> {
  throw new Error('Background removal is not available in this version');
}

export async function shrinkPhoto(uri: string): Promise<string> {
  return uri; // native photos are already compressed by the picker
}

export async function averageColor(_uri: string): Promise<[number, number, number] | null> {
  return null;
}
