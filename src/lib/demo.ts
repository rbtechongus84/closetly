import type { Piece } from './types';

type DemoPiece = Omit<Piece, 'id' | 'createdAt'>;

/** Sample closet so the stylist can be tried before photographing real clothes. */
export const DEMO_PIECES: readonly DemoPiece[] = [
  { name: 'Basic white tee', category: 'top', color: 'white', occasions: [], price: 15, photoUri: null },
  { name: 'Pink ruffle blouse', category: 'top', color: 'pink', occasions: ['outing', 'church', 'party'], price: 24, photoUri: null },
  { name: 'Lilac hoodie', category: 'top', color: 'lilac', occasions: ['school', 'home', 'outing'], price: 28, photoUri: null },
  { name: 'Blue jeans', category: 'bottom', color: 'denim', occasions: [], price: 32, photoUri: null },
  { name: 'Beige pleated skirt', category: 'bottom', color: 'beige', occasions: ['church', 'outing', 'party'], price: 26, photoUri: null },
  { name: 'Black leggings', category: 'bottom', color: 'black', occasions: ['sports', 'home', 'school'], price: 18, photoUri: null },
  { name: 'Light blue dress', category: 'dress', color: 'lightBlue', occasions: ['outing', 'church', 'party'], price: 38, photoUri: null },
  { name: 'White sneakers', category: 'shoes', color: 'white', occasions: [], price: 45, photoUri: null },
  { name: 'Gold ballet flats', category: 'shoes', color: 'gold', occasions: ['church', 'party', 'outing'], price: 30, photoUri: null },
  { name: 'Denim jacket', category: 'outerwear', color: 'denim', occasions: [], price: 40, photoUri: null },
  { name: 'Gold mini bag', category: 'accessory', color: 'gold', occasions: ['party', 'church', 'outing'], price: 16, photoUri: null },
];
