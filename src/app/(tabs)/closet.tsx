import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Button, Chip, Empty, PieceThumb, Row, Screen, Title, s } from '../../components/ui';
import { CATEGORIES, colorLabel } from '../../lib/catalog';
import { money, piecePrice } from '../../lib/format';
import { confirmAction } from '../../lib/confirm';
import { useStore } from '../../lib/store';
import type { Category, Piece } from '../../lib/types';
import { colors, fonts, space } from '../../lib/theme';

export default function Closet() {
  const { state, actions } = useStore();
  const [filter, setFilter] = useState<Category | 'all'>('all');
  const shown = filter === 'all' ? state.pieces : state.pieces.filter((p) => p.category === filter);

  const confirmRemove = (p: Piece) =>
    confirmAction('Remove piece?', `"${p.name}" will be removed from your closet and outfits.`, 'Remove',
      () => actions.removePiece(p.id));

  return (
    <Screen>
      <Title kicker="My wardrobe">Closet</Title>
      <Button label="📸  Add a piece" onPress={() => router.push('/add-piece')} style={{ marginBottom: space.lg }} />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: space.lg }}>
        <Row>
          <Chip label="All" active={filter === 'all'} onPress={() => setFilter('all')} />
          {(Object.keys(CATEGORIES) as Category[]).map((c) => (
            <Chip key={c} label={`${CATEGORIES[c].emoji} ${CATEGORIES[c].label}`} active={filter === c} onPress={() => setFilter(c)} />
          ))}
        </Row>
      </ScrollView>

      {state.pieces.length === 0 ? (
        <Empty emoji="🧺" title="Your closet is empty" text="Snap photos of your clothes so the stylist can build outfits from what you already own.">
          <Button variant="ghost" label="Try it with sample pieces" onPress={actions.loadDemo} />
        </Empty>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          {shown.map((p) => (
            <Pressable key={p.id} onLongPress={() => confirmRemove(p)} style={{ width: '48%', marginBottom: space.lg }}
              accessibilityHint="Press and hold to remove">
              <PieceThumb piece={p} size={160} />
              <Text style={{ fontFamily: fonts.medium, color: colors.cocoa, marginTop: 6 }} numberOfLines={1}>{p.name}</Text>
              <Text style={[s.body, { fontSize: 12, color: colors.cocoaSoft }]}>
                {colorLabel(p.color)} · {p.price == null ? '~' : ''}{money(piecePrice(p))}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
      {state.pieces.length > 0 ? (
        <Text style={[s.body, { fontSize: 12, color: colors.cocoaSoft, textAlign: 'center' }]}>
          Press and hold a piece to remove it.
        </Text>
      ) : null}
    </Screen>
  );
}
