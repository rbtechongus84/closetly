// Closetly stylist: builds outfits only from pieces the user already owns.
// v1 is rule-based (runs offline, free, private). A cloud AI can replace it later.
import { COLORS } from './catalog';
import type { Occasion, Piece, Weather } from './types';

export interface Suggestion {
  readonly pieces: readonly Piece[];
  readonly score: number;
  readonly reason: string;
}

const family = (p: Piece) => COLORS[p.color]?.family ?? 'neutral';

/** 0..3 — how well two colors go together. */
export function colorMatch(a: Piece, b: Piece): number {
  const fa = family(a);
  const fb = family(b);
  if (fa === 'neutral' || fb === 'neutral') return 3;
  if (a.color === b.color) return 1; // same color head-to-toe is risky
  if (fa === fb) return 2;
  if ((fa === 'pastel' && fb === 'bold') || (fa === 'bold' && fb === 'pastel')) return 0;
  return 1;
}

const fits = (p: Piece, occasion: Occasion) =>
  p.occasions.length === 0 || p.occasions.includes(occasion);

const byCat = (pieces: readonly Piece[], cat: Piece['category'], occasion: Occasion) =>
  pieces.filter((p) => p.category === cat && fits(p, occasion));

function harmony(pieces: readonly Piece[]): number {
  let total = 0;
  for (let i = 0; i < pieces.length; i++)
    for (let j = i + 1; j < pieces.length; j++) total += colorMatch(pieces[i], pieces[j]);
  return total;
}

function explain(pieces: readonly Piece[]): string {
  const fams = pieces.map(family);
  const neutrals = fams.filter((f) => f === 'neutral').length;
  if (neutrals === pieces.length) return 'All neutrals: elegant and goes with everything.';
  if (neutrals >= pieces.length - 1) return 'One pop of color on a neutral base: perfect balance.';
  if (fams.every((f) => f === 'pastel' || f === 'neutral')) return 'Soft, harmonious pastels.';
  return 'Colors that work together without clashing.';
}

/**
 * Returns up to `limit` outfit suggestions, best first, with a little shuffle
 * so the user sees new ideas each time.
 */
export function suggestLooks(
  all: readonly Piece[],
  occasion: Occasion,
  weather: Weather,
  limit = 3,
  random: () => number = Math.random,
): Suggestion[] {
  const tops = byCat(all, 'top', occasion);
  const bottoms = byCat(all, 'bottom', occasion);
  const dresses = byCat(all, 'dress', occasion);
  const shoes = byCat(all, 'shoes', occasion);
  const coats = byCat(all, 'outerwear', occasion);
  const extras = byCat(all, 'accessory', occasion);

  const bases: Piece[][] = [
    ...tops.flatMap((t) => bottoms.map((b) => [t, b])),
    ...(weather === 'cold' ? [] : dresses.map((d) => [d])),
    ...(weather === 'cold' && coats.length === 0 ? dresses.map((d) => [d]) : []),
  ];

  const candidates: Suggestion[] = [];
  for (const base of bases) {
    const shoeOptions: (Piece | null)[] = shoes.length ? shoes : [null];
    for (const shoe of shoeOptions) {
      let outfit = shoe ? [...base, shoe] : [...base];
      if (weather === 'cold' && coats.length) {
        const coat = [...coats].sort((a, b) => harmony([...outfit, b]) - harmony([...outfit, a]))[0];
        outfit = [...outfit, coat];
      }
      if (extras.length) {
        const extra = extras[Math.floor(random() * extras.length)];
        if (harmony([...outfit, extra]) >= harmony(outfit) + 2) outfit = [...outfit, extra];
      }
      const pairs = (outfit.length * (outfit.length - 1)) / 2 || 1;
      const score = harmony(outfit) / pairs + random() * 0.6;
      candidates.push({ pieces: outfit, score, reason: explain(outfit) });
    }
  }

  const seen = new Set<string>();
  return candidates
    .sort((a, b) => b.score - a.score)
    .filter((s) => {
      const key = s.pieces.filter((p) => p.category !== 'shoes').map((p) => p.id).join('|');
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, limit);
}

/** What is missing in the closet to make an outfit for this occasion. */
export function missingFor(all: readonly Piece[], occasion: Occasion): string | null {
  const has = (c: Piece['category']) => byCat(all, c, occasion).length > 0;
  if (!has('dress') && !(has('top') && has('bottom')))
    return 'Add at least one top and one pair of pants/skirt (or a dress) for this occasion.';
  return null;
}
