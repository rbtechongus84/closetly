import { CATEGORIES } from './catalog';
import type { Piece } from './types';

export const money = (value: number): string =>
  `$${value.toFixed(2)}`;

export const newId = (): string =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export const isoDate = (d: Date): string => {
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
};

/** Price the user entered, or a typical price for the category. */
export const piecePrice = (p: Piece): number => p.price ?? CATEGORIES[p.category].estimate;

export const lookTotal = (pieces: readonly Piece[]): number =>
  pieces.reduce((sum, p) => sum + piecePrice(p), 0);

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

/** Parses "12.50" (or "12,50") into a number; returns null when empty or invalid. */
export const parsePrice = (text: string): number | null => {
  const n = Number(text.replace(',', '.').trim());
  return text.trim() === '' || !Number.isFinite(n) || n < 0 ? null : Math.round(n * 100) / 100;
};
