// App state: kept in memory, saved on the phone (AsyncStorage). Nothing leaves the device.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { DEMO_PIECES } from './demo';
import { newId } from './format';
import { deleteImage } from './imageStore';
import type { AppState, Look, Piece, Purchase } from './types';

const KEY = 'closetly:v1';

export const INITIAL_STATE: AppState = {
  userName: '',
  pieces: [],
  looks: [],
  plans: {},
  monthlyBudget: 50,
  purchases: [],
  isPremium: false,
};

interface Actions {
  setName(name: string): void;
  addPiece(p: Omit<Piece, 'id' | 'createdAt'>): void;
  updatePiece(p: Piece): void;
  removePiece(id: string): void;
  saveLook(l: Omit<Look, 'id' | 'createdAt'>): string;
  updateLook(l: Look): void;
  removeLook(id: string): void;
  planDay(date: string, lookId: string | null): void;
  setBudget(value: number): void;
  addPurchase(p: Omit<Purchase, 'id'>): void;
  removePurchase(id: string): void;
  loadDemo(): void;
}

interface Store {
  readonly state: AppState;
  readonly ready: boolean;
  readonly actions: Actions;
}

const StoreContext = createContext<Store | null>(null);

/** Validates what was read from disk; falls back to defaults for anything malformed. */
export function hydrate(raw: unknown): AppState {
  if (!raw || typeof raw !== 'object') return INITIAL_STATE;
  const r = raw as Partial<AppState>;
  return {
    userName: typeof r.userName === 'string' ? r.userName : '',
    pieces: Array.isArray(r.pieces) ? r.pieces : [],
    looks: Array.isArray(r.looks) ? r.looks : [],
    plans: r.plans && typeof r.plans === 'object' ? r.plans : {},
    monthlyBudget: typeof r.monthlyBudget === 'number' ? r.monthlyBudget : 50,
    purchases: Array.isArray(r.purchases) ? r.purchases : [],
    isPremium: r.isPremium === true,
  };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(INITIAL_STATE);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((json) => setState(hydrate(json ? JSON.parse(json) : null)))
      .catch(() => setState(INITIAL_STATE)) // corrupted data: start fresh rather than crash
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {
      // Disk full or unavailable: state stays in memory for this session.
    });
  }, [state]);

  const update = useCallback((fn: (s: AppState) => AppState) => setState(fn), []);

  const actions = useMemo<Actions>(() => ({
    setName: (userName) => update((s) => ({ ...s, userName })),
    addPiece: (p) =>
      update((s) => ({ ...s, pieces: [{ ...p, id: newId(), createdAt: new Date().toISOString() }, ...s.pieces] })),
    updatePiece: (p) => update((s) => ({ ...s, pieces: s.pieces.map((x) => (x.id === p.id ? p : x)) })),
    removePiece: (id) =>
      update((s) => {
        void deleteImage(s.pieces.find((x) => x.id === id)?.photoUri ?? null);
        return {
        ...s,
        pieces: s.pieces.filter((x) => x.id !== id),
        looks: s.looks.map((l) => ({ ...l, pieceIds: l.pieceIds.filter((pid) => pid !== id) })),
        };
      }),
    saveLook: (l) => {
      const id = newId();
      update((s) => ({ ...s, looks: [{ ...l, id, createdAt: new Date().toISOString() }, ...s.looks] }));
      return id;
    },
    updateLook: (l) => update((s) => ({ ...s, looks: s.looks.map((x) => (x.id === l.id ? l : x)) })),
    removeLook: (id) =>
      update((s) => ({
        ...s,
        looks: s.looks.filter((x) => x.id !== id),
        plans: Object.fromEntries(Object.entries(s.plans).filter(([, v]) => v !== id)),
      })),
    planDay: (date, lookId) =>
      update((s) => {
        const rest = Object.fromEntries(Object.entries(s.plans).filter(([d]) => d !== date));
        return { ...s, plans: lookId ? { ...rest, [date]: lookId } : rest };
      }),
    setBudget: (monthlyBudget) => update((s) => ({ ...s, monthlyBudget })),
    addPurchase: (p) => update((s) => ({ ...s, purchases: [{ ...p, id: newId() }, ...s.purchases] })),
    removePurchase: (id) => update((s) => ({ ...s, purchases: s.purchases.filter((x) => x.id !== id) })),
    loadDemo: () =>
      update((s) => ({
        ...s,
        pieces: [
          ...DEMO_PIECES.map((p) => ({ ...p, id: newId(), createdAt: new Date().toISOString() })),
          ...s.pieces,
        ],
      })),
  }), [update]);

  const value = useMemo(() => ({ state, ready, actions }), [state, ready, actions]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
