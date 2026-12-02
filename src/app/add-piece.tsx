import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { Button, Chip, PieceThumb, Row, Screen, s } from '../components/ui';
import { CATEGORIES, COLORS, OCCASIONS } from '../lib/catalog';
import { money, parsePrice } from '../lib/format';
import { getPhoto } from '../lib/photos';
import { useStore } from '../lib/store';
import type { Category, Occasion } from '../lib/types';
import { colors, radius, space } from '../lib/theme';

export default function AddPiece() {
  const { actions } = useStore();
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('top');
  const [color, setColor] = useState('white');
  const [occasions, setOccasions] = useState<Occasion[]>([]);
  const [priceText, setPriceText] = useState('');

  const price = parsePrice(priceText);
  const priceInvalid = priceText.trim() !== '' && price === null;

  const pick = async (source: 'camera' | 'library') => {
    const res = await getPhoto(source);
    if (res.ok) setPhotoUri(res.uri);
    else if (res.reason === 'denied')
      Alert.alert('Permission needed', 'Allow access in your iPhone Settings to add a photo.');
    else if (res.reason === 'error') Alert.alert('Oops', "Couldn't open the photo. Please try again.");
  };

  const toggle = (o: Occasion) =>
    setOccasions((cur) => (cur.includes(o) ? cur.filter((x) => x !== o) : [...cur, o]));

  const save = () => {
    actions.addPiece({ name: name.trim(), category, color, occasions, price, photoUri });
    router.back();
  };

  const preview = { id: 'preview', name, category, color, occasions, price, photoUri, createdAt: '' };

  return (
    <Screen>
      <View style={{ alignItems: 'center' }}>
        <PieceThumb piece={preview} size={150} />
        <Row gap={space.sm}>
          <Button variant="soft" label="📸 Camera" onPress={() => pick('camera')} style={{ marginTop: space.md }} />
          <Button variant="soft" label="🖼️ Library" onPress={() => pick('library')} style={{ marginTop: space.md }} />
        </Row>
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
          <Pressable key={key} onPress={() => setColor(key)} accessibilityLabel={c.label}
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

      <Button label="Save to closet" disabled={!name.trim() || priceInvalid} onPress={save} style={{ marginTop: space.xl }} />
    </Screen>
  );
}
