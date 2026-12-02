import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Body, Button, Card, Chip, H2, PieceThumb, Row, Screen, Title } from '../../components/ui';
import { MONTHS, isoDate } from '../../lib/format';
import { useStore } from '../../lib/store';
import { colors, fonts, radius, space } from '../../lib/theme';

const WEEK = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function monthGrid(year: number, month: number): (Date | null)[] {
  const first = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  return [
    ...Array.from({ length: first }, () => null),
    ...Array.from({ length: days }, (_, i) => new Date(year, month, i + 1)),
  ];
}

export default function Calendar() {
  const { state, actions } = useStore();
  const now = new Date();
  const [cursor, setCursor] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [selected, setSelected] = useState(isoDate(now));
  const today = isoDate(now);
  const cells = monthGrid(cursor.y, cursor.m);
  const plannedLook = state.looks.find((l) => l.id === state.plans[selected]);

  const shift = (delta: number) => {
    const d = new Date(cursor.y, cursor.m + delta, 1);
    setCursor({ y: d.getFullYear(), m: d.getMonth() });
  };

  return (
    <Screen>
      <Title kicker="Planning">Outfit calendar</Title>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.md }}>
          <Pressable onPress={() => shift(-1)} hitSlop={12} accessibilityLabel="Previous month"><Text style={{ fontSize: 22, color: colors.gold }}>‹</Text></Pressable>
          <Text style={{ fontFamily: fonts.display, fontSize: 20, color: colors.cocoa }}>{MONTHS[cursor.m]} {cursor.y}</Text>
          <Pressable onPress={() => shift(1)} hitSlop={12} accessibilityLabel="Next month"><Text style={{ fontSize: 22, color: colors.gold }}>›</Text></Pressable>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {WEEK.map((w, i) => (
            <Text key={`w${i}`} style={{ width: '14.28%', textAlign: 'center', fontFamily: fonts.medium, color: colors.cocoaSoft, fontSize: 12, marginBottom: 6 }}>{w}</Text>
          ))}
          {cells.map((d, i) => {
            if (!d) return <View key={`e${i}`} style={{ width: '14.28%', height: 46 }} />;
            const key = isoDate(d);
            const isSel = key === selected;
            const hasLook = !!state.plans[key];
            return (
              <Pressable key={key} onPress={() => setSelected(key)} style={{ width: '14.28%', height: 46, alignItems: 'center', justifyContent: 'center' }}>
                <View style={{
                  width: 36, height: 36, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center',
                  backgroundColor: isSel ? colors.gold : key === today ? colors.blush : 'transparent',
                }}>
                  <Text style={{ fontFamily: fonts.medium, color: isSel ? colors.white : colors.cocoa }}>{d.getDate()}</Text>
                </View>
                {hasLook ? <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: colors.blushDeep, marginTop: 1 }} /> : null}
              </Pressable>
            );
          })}
        </View>
      </Card>

      <Card tone="blush">
        <H2>{new Date(`${selected}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}</H2>
        {plannedLook ? (
          <>
            <Pressable onPress={() => router.push(`/look/${plannedLook.id}`)}>
              <Row>{state.pieces.filter((p) => plannedLook.pieceIds.includes(p.id)).slice(0, 4).map((p) => <PieceThumb key={p.id} piece={p} size={56} />)}</Row>
              <Body>{plannedLook.name}</Body>
            </Pressable>
            <Button variant="ghost" label="Remove from this day" onPress={() => actions.planDay(selected, null)} style={{ marginTop: space.md }} />
          </>
        ) : state.looks.length === 0 ? (
          <>
            <Body muted>You don't have any saved outfits yet.</Body>
            <Button label="Create outfit" onPress={() => router.push('/stylist')} style={{ marginTop: space.md }} />
          </>
        ) : (
          <>
            <Body muted>Pick an outfit for this day:</Body>
            <Row wrap>{state.looks.map((l) => <Chip key={l.id} label={l.name} onPress={() => actions.planDay(selected, l.id)} />)}</Row>
          </>
        )}
      </Card>
    </Screen>
  );
}
