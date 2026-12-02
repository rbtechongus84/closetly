import { Text, View } from 'react-native';
import { Body, Card, H2, Screen } from '../components/ui';
import { colors, fonts, space } from '../lib/theme';

const FREE = ['Digital closet with photos', 'Outfit stylist', 'Hairstyles and nails', 'Outfit calendar', 'Prices and budget', 'Share with family'];
const PREMIUM = ['AI stylist that "sees" your photos', 'Exclusive themes and colors', 'Cloud backup', 'Unlimited AI outfits per day'];

export default function Premium() {
  return (
    <Screen>
      <View style={{ alignItems: 'center', marginBottom: space.xl }}>
        <Text style={{ fontSize: 44 }}>👑</Text>
        <Text style={{ fontFamily: fonts.displayBold, fontSize: 30, color: colors.cocoa }}>Closetly Premium</Text>
        <Text style={{ fontFamily: fonts.bold, color: colors.gold, fontSize: 18 }}>$4.99 per year</Text>
      </View>
      <Card>
        <H2>Free forever</H2>
        {FREE.map((f) => <Body key={f}>✓ {f}</Body>)}
      </Card>
      <Card tone="gold">
        <H2>Premium (optional)</H2>
        {PREMIUM.map((f) => <Body key={f}>✦ {f}</Body>)}
      </Card>
      <Body muted>Coming soon. Nobody has to pay to use Closetly — Premium is just an extra.</Body>
    </Screen>
  );
}
