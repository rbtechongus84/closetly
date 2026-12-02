// Hairstyle and nail ideas matched to a look.
import { COLORS } from './catalog';
import type { Occasion, Piece } from './types';

export interface Hairstyle {
  readonly id: string;
  readonly name: string;
  readonly emoji: string;
  readonly level: 'Easy' | 'Medium' | 'Fancy';
  readonly minutes: number;
  readonly occasions: readonly Occasion[];
  readonly steps: readonly string[];
}

export interface NailIdea {
  readonly id: string;
  readonly name: string;
  readonly colors: readonly string[]; // hex, one per nail
  readonly tip: string;
}

export const HAIRSTYLES: readonly Hairstyle[] = [
  { id: 'high-pony', name: 'High ponytail', emoji: '🎀', level: 'Easy', minutes: 5,
    occasions: ['school', 'sports', 'outing', 'home'],
    steps: ['Brush everything back.', 'Tie it high on your head with a hair tie.', 'Wrap a strand around the tie and pin it.'] },
  { id: 'side-braid', name: 'Side braid', emoji: '🌾', level: 'Easy', minutes: 8,
    occasions: ['school', 'outing', 'church'],
    steps: ['Bring your hair over one shoulder.', 'Split it into three parts and braid.', 'Tie the end and loosen a few strands in front.'] },
  { id: 'ballet-bun', name: 'Ballerina bun', emoji: '🩰', level: 'Medium', minutes: 10,
    occasions: ['party', 'church', 'sports'],
    steps: ['Make a tight high ponytail.', 'Twist it and wrap it around the hair tie.', 'Secure with bobby pins and a little hairspray.'] },
  { id: 'half-up', name: 'Half-up with a bow', emoji: '💝', level: 'Easy', minutes: 5,
    occasions: ['school', 'outing', 'church', 'party'],
    steps: ['Separate the top section of your hair.', 'Tie it at the back.', 'Add a bow in the color of your outfit.'] },
  { id: 'waves', name: 'Loose waves', emoji: '🌊', level: 'Medium', minutes: 20,
    occasions: ['party', 'outing', 'church'],
    steps: ['Make two braids in damp hair.', 'Let them dry (or sleep on them).', 'Undo and fluff the waves with your fingers.'] },
  { id: 'dutch-braids', name: 'Dutch braids', emoji: '✨', level: 'Fancy', minutes: 25,
    occasions: ['sports', 'party', 'school'],
    steps: ['Part your hair down the middle.', 'Braid each side, adding new hair with every cross.', 'Tie the ends. Ask for help the first time!'] },
  { id: 'low-bun', name: 'Elegant low bun', emoji: '🌹', level: 'Medium', minutes: 12,
    occasions: ['church', 'party'],
    steps: ['Make a low ponytail at the nape.', 'Twist it into a bun and pin it.', 'Gently pull for volume.'] },
];

export function hairFor(occasion: Occasion): Hairstyle[] {
  return HAIRSTYLES.filter((h) => h.occasions.includes(occasion));
}

const NUDE = '#E8C8B8';
const GOLD = '#C9A45C';
const MILK = '#FAF3EC';

/** Builds nail ideas from the colors of the look. */
export function nailsFor(pieces: readonly Piece[]): NailIdea[] {
  const accents = pieces
    .map((p) => COLORS[p.color])
    .filter((c) => c && c.family !== 'neutral')
    .map((c) => c!.hex);
  const accent = accents[0] ?? '#F2B6C1';
  const second = accents[1] ?? GOLD;
  return [
    { id: 'match', name: 'Match the outfit', colors: [accent, accent, accent, accent, accent],
      tip: 'Repeats the accent color of your outfit. Simple and coordinated.' },
    { id: 'french', name: 'Colorful French tips', colors: [MILK, MILK, accent, MILK, MILK],
      tip: 'A soft base with tips in your outfit color, plus one accent nail.' },
    { id: 'gold', name: 'Nude with gold sparkle', colors: [NUDE, NUDE, GOLD, NUDE, NUDE],
      tip: 'Elegant for any occasion. Gold glitter on the ring finger.' },
    { id: 'two-tone', name: 'Two-tone', colors: [accent, second, accent, second, accent],
      tip: 'Alternates the two main colors of your outfit.' },
  ];
}

export const findHair = (id: string | null) => HAIRSTYLES.find((h) => h.id === id) ?? null;
