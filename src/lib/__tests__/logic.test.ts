jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
import { nailsFor, hairFor } from '../beauty';
import { nearestColor } from '../catalog';
import { DEMO_PIECES } from '../demo';
import { lookTotal, parsePrice, piecePrice } from '../format';
import { hydrate, INITIAL_STATE } from '../store';
import { colorMatch, missingFor, suggestLooks } from '../stylist';
import type { Piece } from '../types';

const closet: Piece[] = DEMO_PIECES.map((p, i) => ({ ...p, id: `p${i}`, createdAt: '' }));
const fixed = () => 0.5;

describe('stylist', () => {
  test('builds outfits only from owned pieces', () => {
    const ideas = suggestLooks(closet, 'outing', 'hot', 3, fixed);
    expect(ideas.length).toBeGreaterThan(0);
    const ids = new Set(closet.map((p) => p.id));
    ideas.forEach((idea) => idea.pieces.forEach((p) => expect(ids.has(p.id)).toBe(true)));
  });

  test('every outfit has a dress or a top with a bottom', () => {
    for (const idea of suggestLooks(closet, 'church', 'mild', 5, fixed)) {
      const cats = idea.pieces.map((p) => p.category);
      expect(cats.includes('dress') || (cats.includes('top') && cats.includes('bottom'))).toBe(true);
    }
  });

  test('cold weather adds a coat', () => {
    const ideas = suggestLooks(closet, 'school', 'cold', 3, fixed);
    ideas.forEach((idea) => expect(idea.pieces.some((p) => p.category === 'outerwear')).toBe(true));
  });

  test('respects occasion tags', () => {
    const ideas = suggestLooks(closet, 'sports', 'hot', 5, fixed);
    ideas.forEach((idea) =>
      idea.pieces.forEach((p) => expect(p.occasions.length === 0 || p.occasions.includes('sports')).toBe(true)));
  });

  test('neutrals match everything; pastel with bold clashes', () => {
    const [white, pink] = [closet[0], closet[1]];
    expect(colorMatch(white, pink)).toBe(3);
    const red = { ...pink, id: 'r', color: 'red' };
    expect(colorMatch(pink, red)).toBe(0);
  });

  test('empty closet returns no ideas and explains what is missing', () => {
    expect(suggestLooks([], 'party', 'hot')).toEqual([]);
    expect(missingFor([], 'party')).toMatch(/Add at least/);
  });
});

describe('prices', () => {
  test('uses the category estimate when price is missing', () => {
    expect(piecePrice({ ...closet[0], price: null })).toBe(20);
    expect(lookTotal([closet[0], closet[3]])).toBe(47);
  });

  test('parsePrice accepts comma and rejects junk', () => {
    expect(parsePrice('19,90')).toBe(19.9);
    expect(parsePrice('abc')).toBeNull();
    expect(parsePrice('-3')).toBeNull();
    expect(parsePrice('')).toBeNull();
  });
});

describe('beauty', () => {
  test('nails follow the look accent color', () => {
    expect(nailsFor([closet[1]])[0].colors[0]).toBe('#F2B6C1');
  });
  test('every occasion has at least one hairstyle', () => {
    (['school', 'outing', 'party', 'church', 'sports', 'home'] as const).forEach((o) =>
      expect(hairFor(o).length).toBeGreaterThan(0));
  });
});

describe('hydrate', () => {
  test('falls back to defaults for malformed data', () => {
    expect(hydrate(null)).toEqual(INITIAL_STATE);
    expect(hydrate({ pieces: 'x', monthlyBudget: 'y', userName: 'Ana' })).toEqual({ ...INITIAL_STATE, userName: 'Ana' });
  });
});

describe('nearestColor', () => {
  test('maps photo averages to the closest palette color', () => {
    expect(nearestColor([63, 111, 168])).toBe('denim');
    expect(nearestColor([240, 182, 193])).toBe('pink');
    expect(nearestColor([25, 25, 25])).toBe('black');
    expect(nearestColor([250, 250, 248])).toBe('white');
  });
});
