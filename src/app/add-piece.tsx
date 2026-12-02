import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, TextInput, View } from 'react-native';
import { Button, Chip, PieceThumb, Row, Screen, s } from '../components/ui';
import { CATEGORIES, COLORS, OCCASIONS, nearestColor } from '../lib/catalog';
import { money, parsePrice } from '../lib/format';
import { averageColor, isCutoutSupported, removeBackground, shrinkPhoto } from '../lib/cutout';
import { saveImage } from '../lib/imageStore';
import { getPhoto } from '../lib/photos';
import { useStore } from '../lib/store';
import type { Category, Occasion } from '../lib/types';
import { colors, radius, space } from '../lib/theme';

export default function AddPiece() {
  const { actions } = useStore();
  const [original, setOriginal] = useState<string | null>(null);
  const [cutoutUri, setCutoutUri] = useState<string | null>(null);
  const [useCutout, setUseCutout] = useState(true);
  const [cutStatus, setCutStatus] = useState<'idle' | 'working' | 'failed'>('idle');
  const [progress, setProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const showCutout = useCutout && !!cutoutUri;
  const photoUri = showCutout ? cutoutUri : original;
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('top');
  const [color, setColor] = useState('white');
  const [colorTouched, setColorTouched] = useState(false);
  const [occasions, setOccasions] = useState<Occasion[]>([]);
  const [priceText, setPriceText] = useState('');

  const price = parsePrice(priceText);
  const priceInvalid = priceText.trim() !== '' && price === null;

  const pick = async (source: 'camera' | 'library') => {
    const res = await getPhoto(source);
    if (res.ok) {
      const shrunk = await shrinkPhoto(res.uri).catch(() => res.uri);
      setOriginal(shrunk);
      setCutoutUri(null);
      setUseCutout(true);
      if (isCutoutSupported) void cutout(shrunk);
    }
    else if (res.reason === 'denied')
      Alert.alert('Permission needed', 'Allow access in your iPhone Settings to add a photo.');
    else if (res.reason === 'error') Alert.alert('Oops', "Couldn't open the photo. Please try again.");
  };

  const cutout = async (uri: string) => {
    setCutStatus('working');
    setProgress(0);
    try {
      const cut = await removeBackground(uri, setProgress);
      setCutoutUri(cut);
      setCutStatus('idle');
      const rgb = await averageColor(cut).catch(() => null);
      if (rgb && !colorTouched) setColor(nearestColor(rgb));
    } catch {
      setCutStatus('failed');
    }
  };

  const toggle = (o: Occasion) =>
    setOccasions((cur) => (cur.includes(o) ? cur.filter((x) => x !== o) : [...cur, o]));

  const save = async () => {
    setSaving(true);
    const stored = photoUri ? await saveImage(photoUri) : null;
    actions.addPiece({ name: name.trim(), category, color, occasions, price, photoUri: stored, cutout: showCutout });
    router.back();
  };

  const preview = { id: 'preview', name, category, color, occasions, price, photoUri, cutout: showCutout, createdAt: '' };

  return (
    <Screen>
      <View style={{ alignItems: 'center' }}>
        <PieceThumb piece={preview} size={150} />
        <Row gap={space.sm}>
          <Button variant="soft" label="📸 Camera" onPress={() => pick('camera')} style={{ marginTop: space.md }} />
          <Button variant="soft" label="🖼️ Library" onPress={() => pick('library')} style={{ marginTop: space.md }} />
        </Row>
        {cutStatus === 'working' ? (
          <Row gap={space.sm}>
            <ActivityIndicator color={colors.gold} />
            <Text style={[s.body, { color: colors.cocoaSoft, marginTop: space.sm }]}>
              {progress > 0 && progress < 100 ? `Getting the magic ready… ${progress}%` : 'Removing the background… ✨'}
            </Text>
          </Row>
        ) : null}
        {cutStatus === 'failed' ? (
          <Text style={[s.body, { color: colors.cocoaSoft, marginTop: space.sm, textAlign: 'center' }]}>
            Couldn't remove the background (check the internet). The original photo will be used.
          </Text>
        ) : null}
        {cutoutUri ? (
          <Row gap={space.sm}>
            <Chip label="✨ No background" active={useCutout} onPress={() => setUseCutout(true)} />
            <Chip label="Original photo" active={!useCutout} onPress={() => setUseCutout(false)} />
          </Row>
        ) : null}
      </View>

      <Text style={s.label}>Piece name</Text>
      <TextInput value={name} onChangeText={setName} placeholder="e.g. Pink ruffle blouse" maxLength={40}
        placeholderTextColor={colors.cocoaSoft} style={s.input} />

      <Text style={s.label}>Type</Text>
      <Row wrap>
        {(Object.keys(CATEGORIES) as Category[]).map((c) => (
          <Chip key={c} label={`${CATEGORIES[c].emoji} ${CATEGORIES[c].label}`} active={category === c} onPress={() => setCategory(c)} />
        ))}
      </Row>

      <Text style={s.label}>Main color</Text>
      <Row wrap gap={10}>
        {Object.entries(COLORS).map(([key, c]) => (
          <Pressable key={key} onPress={() => { setColor(key); setColorTouched(true); }} accessibilityLabel={c.label}
            accessibilityState={{ selected: color === key }}
            style={{
              width: 38, height: 38, borderRadius: radius.pill, backgroundColor: c.hex,
              borderWidth: color === key ? 3 : 1, borderColor: color === key ? colors.gold : colors.line,
            }} />
        ))}
      </Row>
      <Text style={[s.body, { fontSize: 13, color: colors.cocoaSoft, marginTop: 4 }]}>{COLORS[color].label}</Text>

      <Text style={s.label}>Which occasions? (none = all)</Text>
      <Row wrap>
        {(Object.keys(OCCASIONS) as Occasion[]).map((o) => (
          <Chip key={o} label={`${OCCASIONS[o].emoji} ${OCCASIONS[o].label}`} active={occasions.includes(o)} onPress={() => toggle(o)} />
        ))}
      </Row>

      <Text style={s.label}>Price ($) — optional</Text>
      <TextInput value={priceText} onChangeText={setPriceText} keyboardType="decimal-pad"
        placeholder={`No price? We estimate ~${money(CATEGORIES[category].estimate)}`}
        placeholderTextColor={colors.cocoaSoft} style={[s.input, priceInvalid && { borderColor: colors.danger }]} />
      {priceInvalid ? <Text style={[s.body, { color: colors.danger, fontSize: 13 }]}>Numbers only, e.g. 19.90</Text> : null}

      <Button label={saving ? 'Saving…' : 'Save to closet'} disabled={!name.trim() || priceInvalid || saving || cutStatus === 'working'} onPress={save} style={{ marginTop: space.xl }} />
    </Screen>
  );
}
