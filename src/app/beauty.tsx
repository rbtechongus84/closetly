import { useState } from 'react';
import { ScrollView } from 'react-native';
import { Body, Card, Chip, H2, NailSwatches, Row, Screen, Title } from '../components/ui';
import { COLORS, OCCASIONS } from '../lib/catalog';
import { hairFor, nailsFor } from '../lib/beauty';
import type { Occasion, Piece } from '../lib/types';
import { space } from '../lib/theme';

export default function Beauty() {
  const [occasion, setOccasion] = useState<Occasion>('school');
  const [color, setColor] = useState('pink');
  const fake: Piece = { id: 'x', name: '', category: 'top', color, occasions: [], price: null, photoUri: null, createdAt: '' };

  return (
    <Screen>
      <Title kicker="Inspiration">Hair & Nails</Title>

      <H2>Hairstyles for…</H2>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: space.lg }}>
        <Row>
          {(Object.keys(OCCASIONS) as Occasion[]).map((o) => (
            <Chip key={o} label={`${OCCASIONS[o].emoji} ${OCCASIONS[o].label}`} active={o === occasion} onPress={() => setOccasion(o)} />
          ))}
        </Row>
      </ScrollView>
      {hairFor(occasion).map((h) => (
        <Card key={h.id} tone="blush">
          <H2>{h.emoji} {h.name}</H2>
          <Body muted>{h.level} · {h.minutes} min</Body>
          {h.steps.map((step, i) => <Body key={step}>{i + 1}. {step}</Body>)}
        </Card>
      ))}

      <H2>Nails for your outfit color</H2>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: space.lg }}>
        <Row>
          {Object.entries(COLORS).filter(([, c]) => c.family !== 'neutral').map(([key, c]) => (
            <Chip key={key} label={c.label} active={key === color} onPress={() => setColor(key)} />
          ))}
        </Row>
      </ScrollView>
      {nailsFor([fake]).map((n) => (
        <Card key={n.id}>
          <H2>{n.name}</H2>
          <NailSwatches hexes={n.colors} size={22} />
          <Body muted>{n.tip}</Body>
        </Card>
      ))}
    </Screen>
  );
}
