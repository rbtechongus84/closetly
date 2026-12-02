export type Category = 'top' | 'bottom' | 'dress' | 'shoes' | 'outerwear' | 'accessory';

export type Occasion = 'school' | 'outing' | 'party' | 'church' | 'sports' | 'home';

export type Weather = 'hot' | 'mild' | 'cold';

export interface Piece {
  readonly id: string;
  readonly name: string;
  readonly category: Category;
  readonly color: string; // key of COLORS
  readonly occasions: readonly Occasion[];
  readonly price: number | null; // estimated price in USD; null = use category estimate
  readonly photoUri: string | null;
  readonly cutout?: boolean; // photo has a transparent background
  readonly createdAt: string;
}

export interface Look {
  readonly id: string;
  readonly name: string;
  readonly pieceIds: readonly string[];
  readonly occasion: Occasion;
  readonly hairId: string | null;
  readonly nailId: string | null;
  readonly note: string;
  readonly createdAt: string;
}

export interface Purchase {
  readonly id: string;
  readonly name: string;
  readonly price: number;
  readonly date: string; // YYYY-MM-DD
}

export interface AppState {
  readonly userName: string;
  readonly pieces: readonly Piece[];
  readonly looks: readonly Look[];
  readonly plans: Readonly<Record<string, string>>; // YYYY-MM-DD -> lookId
  readonly monthlyBudget: number;
  readonly purchases: readonly Purchase[];
  readonly isPremium: boolean;
}
