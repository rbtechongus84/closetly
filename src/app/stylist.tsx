import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Body, Button, Card, Chip, H2, PieceThumb, Row, Screen, s } from '../components/ui';
import { OCCASIONS, WEATHERS } from '../lib/catalog';
import { hairFor } from '../lib/beauty';
import { lookTotal, money } from '../lib/format';
import { useStore } from '../lib/store';
import { missingFor, suggestLooks } from '../lib/stylist';
import type { Suggestion } from '../lib/stylist';
import type { Occasion, Weather } from '../lib/types';
import { colors, fonts, space } from '../lib/theme';

export default function Stylist() {
  const { state, actions } = useStore();
  const [occasion, setOccasion] = useState<Occasion>('outing');
  const [weather, setWeather] = useState<Weather>('hot');
  const [ideas, setIdeas] = useState<Suggestion[] | null>(null);
  const missing = missingFor(state.pieces, occasion);

  const generate = () => setIdeas(suggestLooks(state.pieces, occasion, weather));

  const save = (idea: Suggestion, index: number) => {
    const id = actions.saveLook({
      name: `${OCCASIONS[occasion].label} ${OCCASIONS[occasion].emoji} #${state.looks.length + index + 1}`,
      pieceIds: idea.pieces.map((p) => p.id),
      occasion,
      hairId: hairFor(occasion)[0]?.id ?? null,
      nailId: 'match',
      note: idea.reason,
    });
    router.replace(`/look/${id}`);
  };

  return (
    <Screen>
      <Text style={s.label}>Where are you going?</Text>
      <Row wrap>
        {(Object.keys(OCCASIONS) as Occasion[]).map((o) => (
          <Chip key={o} label={`${OCCASIONS[o].emoji} ${OCCASIONS[o].label}`} active={occasion === o}
            onPress={() => { setOccasion(o); setIdeas(null); }} />
        ))}
      </Row>
      <Text style={s.label}>What's the weather like?</Text>
      <Row wrap>
        {(Object.keys(WEATHERS) as Weather[]).map((w) => (
          <Chip key={w} label={`${WEATHERS[w].emoji} ${WEATHERS[w].label}`} active={weather === w}
            onPress={() => { setWeather(w); setIdeas(null); }} />
        ))}
      </Row>

      {missing ? (
        <Card tone="blush" style={{ marginTop: space.xl }}>
          <Body>{missing}</Body>
          <Row wrap>
            <Button label="Add a piece" onPress={() => router.replace('/add-piece')} style={{ marginTop: space.md }} />
            {state.pieces.length === 0 ? (
              <Button variant="ghost" label="Use samples" onPress={actions.loadDemo} style={{ marginTop: space.md }} />
            ) : null}
          </Row>
        </Card>
      ) : (
        <Button label={ideas ? '🔄 More ideas' : '✨ Build outfits'} onPress={generate} style={{ marginTop: space.xl, marginBottom: space.xl }} />
      )}

      {ideas?.length === 0 ? <Body muted>Couldn't find combinations for this weather. Try another option.</Body> : null}
      {ideas?.map((idea, i) => (
        <Card key={idea.pieces.map((p) => p.id).join('-')}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <H2>Idea {i + 1}</H2>
            <Text style={{ fontFamily: fonts.bold, color: colors.gold }}>{money(lookTotal(idea.pieces))}</Text>
          </View>
          <Row wrap>{idea.pieces.map((p) => <PieceThumb key={p.id} piece={p} size={66} />)}</Row>
          <Body muted>{idea.pieces.map((p) => p.name).join(' + ')}</Body>
          <Text style={[s.body, { fontStyle: 'italic', marginTop: 4 }]}>💡 {idea.reason}</Text>
          <Button variant="soft" label="Save this outfit" onPress={() => save(idea, i)} style={{ marginTop: space.md }} />
        </Card>
      ))}
    </Screen>
  );
}
