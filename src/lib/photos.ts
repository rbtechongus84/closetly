// Takes or picks a photo and keeps a permanent copy inside the app.
import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

export type PhotoResult =
  | { readonly ok: true; readonly uri: string }
  | { readonly ok: false; readonly reason: 'canceled' | 'denied' | 'error' };

async function persist(uri: string): Promise<string> {
  if (Platform.OS === 'web') return uri; // web preview only; no file system there
  const dir = new Directory(Paths.document, 'closet');
  if (!dir.exists) dir.create({ intermediates: true });
  const ext = uri.split('.').pop()?.split('?')[0] || 'jpg';
  const target = new File(dir, `${Date.now()}.${ext}`);
  await new File(uri).copy(target);
  return target.uri;
}

export async function getPhoto(source: 'camera' | 'library'): Promise<PhotoResult> {
  try {
    const perm =
      source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return { ok: false, reason: 'denied' };
    const options: ImagePicker.ImagePickerOptions = {
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.6,
    };
    const res =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);
    if (res.canceled || !res.assets?.[0]) return { ok: false, reason: 'canceled' };
    return { ok: true, uri: await persist(res.assets[0].uri) };
  } catch {
    return { ok: false, reason: 'error' };
  }
}
