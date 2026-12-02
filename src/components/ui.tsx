import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CATEGORIES, colorHex } from '../lib/catalog';
import { loadImage } from '../lib/imageStore';
import type { Piece } from '../lib/types';
import { colors, fonts, radius, shadow, space } from '../lib/theme';

type ScreenProps = { children: ReactNode; scroll?: boolean };

export function Screen({ children, scroll = true }: ScreenProps) {
  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      {scroll ? (
        <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View style={[s.scroll, { flex: 1 }]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

export function Title({ kicker, children }: { kicker?: string; children: ReactNode }) {
  return (
    <View style={{ marginBottom: space.lg }}>
      {kicker ? <Text style={s.kicker}>{kicker}</Text> : null}
      <Text style={s.title}>{children}</Text>
    </View>
  );
}

export function H2({ children }: { children: ReactNode }) {
  return <Text style={s.h2}>{children}</Text>;
}

export function Body({ children, muted }: { children: ReactNode; muted?: boolean }) {
  return <Text style={[s.body, muted && { color: colors.cocoaSoft }]}>{children}</Text>;
}

export function Card({ children, style, tone = 'white' }: {
  children: ReactNode; style?: StyleProp<ViewStyle>; tone?: 'white' | 'blush' | 'gold';
}) {
  const bg = tone === 'blush' ? colors.blush : tone === 'gold' ? colors.goldSoft : colors.white;
  return <View style={[s.card, { backgroundColor: bg }, style]}>{children}</View>;
}

type ButtonProps = {
  label: string; onPress: () => void; variant?: 'primary' | 'ghost' | 'soft'; disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({ label, onPress, variant = 'primary', disabled, style }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.btn,
        variant === 'primary' && s.btnPrimary,
        variant === 'ghost' && s.btnGhost,
        variant === 'soft' && s.btnSoft,
        (pressed || disabled) && { opacity: disabled ? 0.4 : 0.8, transform: [{ scale: 0.98 }] },
        style,
      ]}
    >
      <Text style={[s.btnText, variant === 'primary' && { color: colors.white }]}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      onPress={onPress}
      style={[s.chip, active && s.chipActive]}
    >
      <Text style={[s.chipText, active && { color: colors.white }]}>{label}</Text>
    </Pressable>
  );
}

export function Row({ children, gap = space.sm, wrap, stretch }: { children: ReactNode; gap?: number; wrap?: boolean; stretch?: boolean }) {
  return <View style={{ flexDirection: 'row', gap, flexWrap: wrap ? 'wrap' : 'nowrap', alignItems: stretch ? 'stretch' : 'center' }}>{children}</View>;
}

/** Resolves a stored photo reference (file, data URL or idb:key) into a displayable URI. */
function useStoredImage(ref: string | null): string | null {
  const [uri, setUri] = useState<string | null>(ref && !ref.startsWith('idb:') ? ref : null);
  useEffect(() => {
    let alive = true;
    if (!ref) { setUri(null); return; }
    loadImage(ref).then((u) => { if (alive) setUri(u); });
    return () => { alive = false; };
  }, [ref]);
  return uri;
}

/** Photo of a piece, or an elegant color card when there is no photo. */
export function PieceThumb({ piece, size = 100 }: { piece: Piece; size?: number }) {
  const h = size * 1.25;
  const uri = useStoredImage(piece.photoUri);
  if (piece.photoUri && piece.cutout) {
    return (
      <View style={[s.swatch, { width: size, height: h, backgroundColor: colors.white }]}>
        {uri ? <Image source={{ uri }} resizeMode="contain" style={{ width: size * 0.9, height: h * 0.9 }} /> : null}
      </View>
    );
  }
  if (piece.photoUri) {
    return uri
      ? <Image source={{ uri }} style={{ width: size, height: h, borderRadius: radius.md }} />
      : <View style={[s.swatch, { width: size, height: h, backgroundColor: colors.creamDeep }]} />;
  }
  const hex = colorHex(piece.color);
  return (
    <View style={[s.swatch, { width: size, height: h, backgroundColor: hex }]}>
      <Text style={{ fontSize: size * 0.36 }}>{CATEGORIES[piece.category].emoji}</Text>
    </View>
  );
}

/** Five little nails painted with the given colors. */
export function NailSwatches({ hexes, size = 18 }: { hexes: readonly string[]; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: size * 0.3, alignItems: 'flex-end' }}>
      {hexes.map((hex, i) => (
        <View
          key={`${i}-${hex}`}
          style={{
            width: size, height: size * (i === 0 ? 1.1 : i === 2 ? 1.5 : 1.35),
            backgroundColor: hex, borderTopLeftRadius: size / 2, borderTopRightRadius: size / 2,
            borderBottomLeftRadius: 4, borderBottomRightRadius: 4,
            borderWidth: 1, borderColor: 'rgba(59,46,42,0.12)',
          }}
        />
      ))}
    </View>
  );
}

export function Empty({ emoji, title, text, children }: {
  emoji: string; title: string; text: string; children?: ReactNode;
}) {
  return (
    <Card style={{ alignItems: 'center', paddingVertical: space.xxl }}>
      <Text style={{ fontSize: 40, marginBottom: space.sm }}>{emoji}</Text>
      <H2>{title}</H2>
      <Text style={[s.body, { textAlign: 'center', color: colors.cocoaSoft, marginBottom: space.lg }]}>{text}</Text>
      {children}
    </Card>
  );
}

export const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  scroll: { padding: space.xl, paddingBottom: 120 },
  kicker: { fontFamily: fonts.medium, color: colors.gold, letterSpacing: 2, textTransform: 'uppercase', fontSize: 12, marginBottom: 4 },
  title: { fontFamily: fonts.display, fontSize: 32, color: colors.cocoa, lineHeight: 38 },
  h2: { fontFamily: fonts.display, fontSize: 21, color: colors.cocoa, marginBottom: space.sm },
  body: { fontFamily: fonts.body, fontSize: 15, color: colors.cocoa, lineHeight: 22 },
  label: { fontFamily: fonts.medium, fontSize: 13, color: colors.cocoaSoft, marginBottom: 6, marginTop: space.lg },
  input: {
    fontFamily: fonts.body, fontSize: 16, color: colors.cocoa, backgroundColor: colors.white,
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, paddingHorizontal: space.lg, paddingVertical: space.md,
  },
  card: { borderRadius: radius.lg, padding: space.lg, marginBottom: space.lg, ...shadow },
  btn: { borderRadius: radius.pill, paddingVertical: 14, paddingHorizontal: space.xl, alignItems: 'center' },
  btnPrimary: { backgroundColor: colors.cocoa },
  btnGhost: { borderWidth: 1, borderColor: colors.gold },
  btnSoft: { backgroundColor: colors.blush },
  btnText: { fontFamily: fonts.bold, fontSize: 15, color: colors.cocoa, letterSpacing: 0.3 },
  chip: {
    borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white,
    paddingHorizontal: 14, paddingVertical: 8,
  },
  chipActive: { backgroundColor: colors.gold, borderColor: colors.gold },
  chipText: { fontFamily: fonts.medium, fontSize: 14, color: colors.cocoa },
  swatch: {
    borderRadius: radius.md, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(59,46,42,0.08)',
  },
});
