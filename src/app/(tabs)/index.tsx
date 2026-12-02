import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, Text, TextInput, View } from 'react-native';
import { Body, Button, Card, H2, PieceThumb, Row, Screen, s } from '../../components/ui';
import { isoDate, lookTotal, money, piecePrice } from '../../lib/format';
import { useStore } from '../../lib/store';
import { colors, fonts, space } from '../../lib/theme';

const LOGO = require('../../../assets/logo.png');

export default function Home() {
  const { state, actions } = useStore();
  const [name, setName] = useState('');
  const today = isoDate(new Date());
  const todayLook = state.looks.find((l) => l.id === state.plans[today]);
  const todayPieces = todayLook ? state.pieces.filter((p) => todayLook.pieceIds.includes(p.id)) : [];
  const closetValue = state.pieces.reduce((sum, p) => sum + piecePrice(p), 0);
  const month = today.slice(0, 7);
  const spent = state.purchases.filter((p) => p.date.startsWith(month)).reduce((a, p) => a + p.price, 0);

  if (!state.userName) {
    return (
      <Screen>
        <View style={{ marginTop: 24 }}>
          <Text style={[s.kicker, { textAlign: 'center' }]}>Welcome to</Text>
          <Image source={LOGO} accessibilityLabel="Closetly" style={{ width: 300, height: 300, alignSelf: 'center', marginTop: -10 }} />
          <Text style={[s.body, { textAlign: 'center', color: colors.cocoaSoft, marginBottom: 40 }]}>
            Your wardrobe, your outfits and your beauty — all in one place.
          </Text>
          <Text style={s.label}>What's your name?</Text>
          <TextInput value={name} onChangeText={setName} placeholder="Your name" placeholderTextColor={colors.cocoaSoft}
            style={s.input} maxLength={30} autoCapitalize="words" />
          <Button label="Get started ✨" disabled={!name.trim()} onPress={() => actions.setName(name.trim())}
            style={{ marginTop: space.xl }} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={s.kicker}>{new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
      <Text style={[s.title, { marginBottom: space.xl }]}>Hi, {state.userName} 💗</Text>

      <Card tone="blush">
        <H2>Today's outfit</H2>
        {todayLook ? (
          <Pressable onPress={() => router.push(`/look/${todayLook.id}`)}>
            <Row>{todayPieces.slice(0, 4).map((p) => <PieceThumb key={p.id} piece={p} size={62} />)}</Row>
            <Body muted>{todayLook.name} · {money(lookTotal(todayPieces))}</Body>
          </Pressable>
        ) : (
          <>
            <Body muted>No outfit planned for today. Want an idea from the stylist?</Body>
            <Button label="Create an outfit with the stylist" onPress={() => router.push('/stylist')} style={{ marginTop: space.md }} />
          </>
        )}
      </Card>

      <Row gap={space.md} stretch>
        <Stat label="Pieces" value={`${state.pieces.length}`} onPress={() => router.push('/closet')} />
        <Stat label="Outfits" value={`${state.looks.length}`} onPress={() => router.push('/looks')} />
      </Row>
      <Row gap={space.md} stretch>
        <Stat label="Closet value" value={money(closetValue)} onPress={() => router.push('/closet')} />
        <Stat label="Spent this month" value={`${money(spent)}`} hint={`of ${money(state.monthlyBudget)}`} onPress={() => router.push('/budget')} />
      </Row>

      <Card>
        <H2>Shortcuts</H2>
        <Row wrap gap={space.sm}>
          <Button variant="soft" label="📸 Snap a piece" onPress={() => router.push('/add-piece')} />
          <Button variant="soft" label="💅 Hair & nails" onPress={() => router.push('/beauty')} />
          <Button variant="soft" label="📅 Plan my week" onPress={() => router.push('/calendar')} />
        </Row>
      </Card>
    </Screen>
  );
}

function Stat({ label, value, hint, onPress }: { label: string; value: string; hint?: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ flex: 1, alignSelf: 'stretch' }}>
      <Card style={{ flex: 1 }}>
        <Text style={[s.kicker, { fontSize: 10 }]}>{label}</Text>
        <Text style={{ fontFamily: fonts.display, fontSize: 22, color: colors.cocoa }}>{value}</Text>
        {hint ? <Text style={[s.body, { fontSize: 12, color: colors.cocoaSoft }]}>{hint}</Text> : null}
      </Card>
    </Pressable>
  );
}
