import type { Category, Occasion, Weather } from './types';

export interface ColorInfo {
  readonly label: string;
  readonly hex: string;
  readonly family: 'neutral' | 'warm' | 'cool' | 'pastel' | 'bold';
}

export const COLORS: Readonly<Record<string, ColorInfo>> = {
  white: { label: 'White', hex: '#FFFFFF', family: 'neutral' },
  black: { label: 'Black', hex: '#1F1B1A', family: 'neutral' },
  beige: { label: 'Beige', hex: '#D9C3A5', family: 'neutral' },
  gray: { label: 'Gray', hex: '#A8A29E', family: 'neutral' },
  denim: { label: 'Denim', hex: '#4F6D8F', family: 'neutral' },
  brown: { label: 'Brown', hex: '#7B5540', family: 'warm' },
  pink: { label: 'Pink', hex: '#F2B6C1', family: 'pastel' },
  lilac: { label: 'Lilac', hex: '#C8B6E2', family: 'pastel' },
  lightBlue: { label: 'Light blue', hex: '#AFCFEA', family: 'pastel' },
  mint: { label: 'Mint', hex: '#B9DEC9', family: 'pastel' },
  yellow: { label: 'Yellow', hex: '#F3D36B', family: 'warm' },
  orange: { label: 'Orange', hex: '#E98E4F', family: 'warm' },
  red: { label: 'Red', hex: '#C2333F', family: 'bold' },
  navy: { label: 'Navy', hex: '#26386B', family: 'cool' },
  green: { label: 'Green', hex: '#3F7A55', family: 'cool' },
  gold: { label: 'Gold', hex: '#C9A45C', family: 'warm' },
};

export const CATEGORIES: Readonly<Record<Category, { label: string; emoji: string; estimate: number }>> = {
  top: { label: 'Tops', emoji: '👚', estimate: 20 },
  bottom: { label: 'Pants & skirts', emoji: '👖', estimate: 30 },
  dress: { label: 'Dresses', emoji: '👗', estimate: 35 },
  shoes: { label: 'Shoes', emoji: '👟', estimate: 45 },
  outerwear: { label: 'Jackets', emoji: '🧥', estimate: 50 },
  accessory: { label: 'Accessories', emoji: '👜', estimate: 15 },
};

export const OCCASIONS: Readonly<Record<Occasion, { label: string; emoji: string }>> = {
  school: { label: 'School', emoji: '📚' },
  outing: { label: 'Day out', emoji: '🌸' },
  party: { label: 'Party', emoji: '✨' },
  church: { label: 'Church', emoji: '🕊️' },
  sports: { label: 'Sports', emoji: '🏃‍♀️' },
  home: { label: 'At home', emoji: '🏡' },
};

export const WEATHERS: Readonly<Record<Weather, { label: string; emoji: string }>> = {
  hot: { label: 'Hot', emoji: '☀️' },
  mild: { label: 'Mild', emoji: '⛅' },
  cold: { label: 'Cold', emoji: '❄️' },
};

export const colorHex = (key: string): string => COLORS[key]?.hex ?? '#DDD';
export const colorLabel = (key: string): string => COLORS[key]?.label ?? key;

const hexToRgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** Closest palette color key to an RGB value (weighted distance, close to how eyes see it). */
export function nearestColor([r, g, b]: readonly [number, number, number]): string {
  let best = 'white';
  let bestD = Infinity;
  for (const [key, c] of Object.entries(COLORS)) {
    if (key === 'gold') continue; // metallic: rarely the main color of clothing
    const [cr, cg, cb] = hexToRgb(c.hex);
    const rm = (r + cr) / 2;
    const d = (2 + rm / 256) * (r - cr) ** 2 + 4 * (g - cg) ** 2 + (2 + (255 - rm) / 256) * (b - cb) ** 2;
    if (d < bestD) { bestD = d; best = key; }
  }
  return best;
}
