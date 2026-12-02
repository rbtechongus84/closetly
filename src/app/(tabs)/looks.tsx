import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Body, Button, Card, Empty, PieceThumb, Row, Screen, Title } from '../../components/ui';
import { OCCASIONS } from '../../lib/catalog';
import { lookTotal, money } from '../../lib/format';
import { useStore } from '../../lib/store';
import { colors, fonts, space } from '../../lib/theme';

export default function Looks() {
  const { state } = useStore();
  return (
    <Screen>
      <Title kicker="Ideas & favorites">Outfits</Title>
      <Card tone="gold">
        <Text style={{ fontFamily: fonts.display, fontSize: 22, color: colors.cocoa, marginBottom: 4 }}>✨ Closetly Stylist</Text>
        <Body>Pick the occasion and the weather: she builds outfits using only clothes you already own.</Body>
        <Button label="Create an outfit" onPress={() => router.push('/stylist')} style={{ marginTop: space.md }} />
      </Card>

      {state.looks.length === 0 ? (
        <Empty emoji="💫" title="No saved outfits" text="Outfits you save show up here, with the total cost of each one." />
      ) : (
        state.looks.map((l) => {
          const pieces = state.pieces.filter((p) => l.pieceIds.includes(p.id));
          return (
            <Pressable key={l.id} onPress={() => router.push(`/look/${l.id}`)}>
              <Card>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: space.sm }}>
                  <Text style={{ fontFamily: fonts.display, fontSize: 18, color: colors.cocoa, flex: 1 }} numberOfLines={1}>{l.name}</Text>
                  <Text style={{ fontFamily: fonts.bold, color: colors.gold }}>{money(lookTotal(pieces))}</Text>
                </View>
                <Row>{pieces.slice(0, 5).map((p) => <PieceThumb key={p.id} piece={p} size={52} />)}</Row>
                <Body muted>{OCCASIONS[l.occasion].emoji} {OCCASIONS[l.occasion].label}</Body>
              </Card>
            </Pressable>
          );
        })
      )}
    </Screen>
  );
}
