import { router, useLocalSearchParams } from 'expo-router';
import { Alert, Share, Text, View } from 'react-native';
import { Body, Button, Card, Chip, H2, NailSwatches, PieceThumb, Row, Screen, Title, s } from '../../components/ui';
import { OCCASIONS } from '../../lib/catalog';
import { findHair, hairFor, nailsFor } from '../../lib/beauty';
import { lookTotal, money, piecePrice } from '../../lib/format';
import { confirmAction } from '../../lib/confirm';
import { useStore } from '../../lib/store';
import { colors, fonts, space } from '../../lib/theme';

export default function LookDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, actions } = useStore();
  const look = state.looks.find((l) => l.id === id);

  if (!look) {
    return (
      <Screen>
        <Body>This outfit no longer exists.</Body>
        <Button label="Back" onPress={() => router.back()} style={{ marginTop: space.lg }} />
      </Screen>
    );
  }

  const pieces = state.pieces.filter((p) => look.pieceIds.includes(p.id));
  const hairOptions = hairFor(look.occasion);
  const hair = findHair(look.hairId) ?? hairOptions[0] ?? null;
  const nails = nailsFor(pieces);
  const nail = nails.find((n) => n.id === look.nailId) ?? nails[0];
  const total = lookTotal(pieces);

  const share = () =>
    Share.share({
      message: [
        `💗 My outfit "${look.name}" on Closetly`,
        ...pieces.map((p) => `• ${p.name}`),
        hair ? `💇‍♀️ Hair: ${hair.name}` : '',
        `💅 Nails: ${nail.name}`,
        `Estimated cost: ${money(total)}`,
      ].filter(Boolean).join('\n'),
    }).catch(() => Alert.alert('Oops', "Couldn't share right now."));

  const remove = () =>
    confirmAction('Delete outfit?', 'The clothes stay in your closet.', 'Delete', () => {
      actions.removeLook(look.id);
      router.back();
    });

  return (
    <Screen>
      <Title kicker={`${OCCASIONS[look.occasion].emoji} ${OCCASIONS[look.occasion].label}`}>{look.name}</Title>
      <Row wrap>{pieces.map((p) => <PieceThumb key={p.id} piece={p} size={74} />)}</Row>
      {look.note ? <Text style={[s.body, { fontStyle: 'italic', marginVertical: space.md }]}>💡 {look.note}</Text> : null}

      <Card>
        <H2>What this outfit costs</H2>
        {pieces.map((p) => (
          <View key={p.id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
            <Body>{p.name}</Body>
            <Body muted>{p.price == null ? '~' : ''}{money(piecePrice(p))}</Body>
          </View>
        ))}
        <View style={{ height: 1, backgroundColor: colors.line, marginVertical: space.sm }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ fontFamily: fonts.bold, color: colors.cocoa }}>Total</Text>
          <Text style={{ fontFamily: fonts.bold, color: colors.gold, fontSize: 17 }}>{money(total)}</Text>
        </View>
        {pieces.some((p) => p.price == null) ? <Body muted>~ = estimated price based on the type of piece</Body> : null}
      </Card>

      {hair ? (
        <Card tone="blush">
          <H2>{hair.emoji} Hair: {hair.name}</H2>
          <Body muted>{hair.level} · {hair.minutes} min</Body>
          {hair.steps.map((step, i) => <Body key={step}>{i + 1}. {step}</Body>)}
          <Row wrap>
            {hairOptions.map((h) => (
              <Chip key={h.id} label={h.name} active={h.id === hair.id} onPress={() => actions.updateLook({ ...look, hairId: h.id })} />
            ))}
          </Row>
        </Card>
      ) : null}

      <Card>
        <H2>💅 Nails: {nail.name}</H2>
        <NailSwatches hexes={nail.colors} size={22} />
        <View style={{ marginTop: space.sm }}><Body muted>{nail.tip}</Body></View>
        <Row wrap>
          {nails.map((n) => (
            <Chip key={n.id} label={n.name} active={n.id === nail.id} onPress={() => actions.updateLook({ ...look, nailId: n.id })} />
          ))}
        </Row>
      </Card>

      <Button label="👨‍👩‍👧 Share with family" onPress={share} />
      <Button variant="ghost" label="Plan on calendar" onPress={() => router.push('/calendar')} style={{ marginTop: space.md }} />
      <Button variant="ghost" label="Delete outfit" onPress={remove} style={{ marginTop: space.md, borderColor: colors.danger }} />
    </Screen>
  );
}
