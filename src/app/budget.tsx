import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Body, Button, Card, H2, Row, Screen, s } from '../components/ui';
import { MONTHS, isoDate, money, parsePrice } from '../lib/format';
import { useStore } from '../lib/store';
import { colors, fonts, radius, space } from '../lib/theme';

export default function Budget() {
  const { state, actions } = useStore();
  const [budgetText, setBudgetText] = useState(String(state.monthlyBudget));
  const [item, setItem] = useState('');
  const [priceText, setPriceText] = useState('');
  const now = new Date();
  const month = isoDate(now).slice(0, 7);
  const thisMonth = state.purchases.filter((p) => p.date.startsWith(month));
  const spent = thisMonth.reduce((a, p) => a + p.price, 0);
  const left = state.monthlyBudget - spent;
  const pct = state.monthlyBudget > 0 ? Math.min(1, spent / state.monthlyBudget) : 1;
  const price = parsePrice(priceText);
  const budget = parsePrice(budgetText);

  const add = () => {
    if (!item.trim() || price === null) return;
    actions.addPurchase({ name: item.trim(), price, date: isoDate(now) });
    setItem('');
    setPriceText('');
  };

  return (
    <Screen>
      <Card tone={left < 0 ? 'blush' : 'gold'}>
        <Text style={s.kicker}>{MONTHS[now.getMonth()]}</Text>
        <Text style={{ fontFamily: fonts.display, fontSize: 30, color: colors.cocoa }}>
          {left >= 0 ? `${money(left)} left` : `${money(-left)} over`}
        </Text>
        <Body muted>Spent {money(spent)} of {money(state.monthlyBudget)}</Body>
        <View style={{ height: 10, borderRadius: radius.pill, backgroundColor: colors.white, marginTop: space.md, overflow: 'hidden' }}>
          <View style={{ width: `${pct * 100}%`, height: '100%', backgroundColor: left < 0 ? colors.danger : colors.gold }} />
        </View>
      </Card>

      <Card>
        <H2>My monthly limit</H2>
        <Row>
          <TextInput value={budgetText} onChangeText={setBudgetText} keyboardType="decimal-pad" style={[s.input, { flex: 1 }]} />
          <Button label="Save" disabled={budget === null} onPress={() => budget !== null && actions.setBudget(budget)} />
        </Row>
      </Card>

      <Card>
        <H2>Log a purchase</H2>
        <TextInput value={item} onChangeText={setItem} placeholder="What did you buy?" placeholderTextColor={colors.cocoaSoft} style={s.input} maxLength={40} />
        <TextInput value={priceText} onChangeText={setPriceText} placeholder="Price ($)" keyboardType="decimal-pad"
          placeholderTextColor={colors.cocoaSoft} style={[s.input, { marginTop: space.sm }]} />
        <Button label="Add" disabled={!item.trim() || price === null} onPress={add} style={{ marginTop: space.md }} />
      </Card>

      {thisMonth.length > 0 ? (
        <Card>
          <H2>This month's purchases</H2>
          {thisMonth.map((p) => (
            <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 6, gap: space.md }}>
              <View style={{ flex: 1 }}><Body>{p.name}</Body></View>
              <Body muted>{money(p.price)}</Body>
              <Pressable onPress={() => actions.removePurchase(p.id)} hitSlop={10} accessibilityLabel={`Remove ${p.name}`}>
                <Text style={{ color: colors.danger, fontSize: 16 }}>✕</Text>
              </Pressable>
            </View>
          ))}
        </Card>
      ) : null}
      <Body muted>Tip: before buying, check your Closet — you might already have something similar. 😉</Body>
    </Screen>
  );
}
