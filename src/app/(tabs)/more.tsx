import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Body, Card, Screen, Title } from '../../components/ui';
import { useStore } from '../../lib/store';
import { colors, fonts, space } from '../../lib/theme';

type Item = { emoji: string; title: string; text: string; href: '/budget' | '/beauty' | '/premium' };

const ITEMS: readonly Item[] = [
  { emoji: '💅', title: 'Hair & Nails', text: 'Hairstyles and nails that match every outfit.', href: '/beauty' },
  { emoji: '💰', title: 'Budget', text: 'How much I can spend on clothes this month.', href: '/budget' },
  { emoji: '👑', title: 'Closetly Premium', text: 'Optional — $4.99 per year.', href: '/premium' },
];

export default function More() {
  const { state } = useStore();
  return (
    <Screen>
      <Title kicker={state.userName ? `Hi, ${state.userName}` : 'Closetly'}>More</Title>
      {ITEMS.map((it) => (
        <Pressable key={it.href} onPress={() => router.push(it.href)}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg }}>
            <Text style={{ fontSize: 30 }}>{it.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.display, fontSize: 19, color: colors.cocoa }}>{it.title}</Text>
              <Body muted>{it.text}</Body>
            </View>
            <Text style={{ fontSize: 22, color: colors.gold }}>›</Text>
          </Card>
        </Pressable>
      ))}
      <Card tone="blush">
        <Text style={{ fontFamily: fonts.display, fontSize: 19, color: colors.cocoa, marginBottom: 4 }}>👨‍👩‍👧 Family</Text>
        <Body muted>Open any outfit and tap "Share with family" to send it by message.</Body>
      </Card>
      <Body muted>Your photos and data stay on your iPhone. Closetly never sends anything to the internet.</Body>
    </Screen>
  );
}
