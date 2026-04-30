import type { GameState } from './types';
import { generateCandidatePool } from './staff';

const SAVE_KEY_V2 = 'golf-tycoon-save-v2';
const SAVE_KEY_V1 = 'golf-tycoon-save-v1';

type SaveFile = {
  version: 2;
  savedAt: string;
  state: Omit<GameState, 'date'> & { date: string };
};

type SaveFileV1 = {
  version: 1;
  savedAt: string;
  state: { date: string; cash: number; courses: any[]; [k: string]: any };
};

function migrateV1ToV2(v1: SaveFileV1): GameState {
  const s = v1.state;
  const courses = s.courses.map((c: any) => ({
    ...c,
    backNineFee: 25,
    has18Holes: false,
    // Convert flat condition to per-hole conditions
    holes: (c.holes ?? []).map((h: any) => ({
      ...h,
      condition: h.condition ?? c.condition ?? 65,
    })),
  }));
  return {
    ...s,
    date: new Date(s.date),
    courses,
    candidatePool: generateCandidatePool(),
    candidatePoolRefreshedDay: 1,
    settings: s.settings ?? { autoSave: true },
    unlocks: s.unlocks ?? { phase2: false, phase3: false, phase4: false },
  } as GameState;
}

export function saveGame(state: GameState): void {
  const saveFile: SaveFile = {
    version: 2,
    savedAt: new Date().toISOString(),
    state: { ...state, date: state.date.toISOString() },
  };
  localStorage.setItem(SAVE_KEY_V2, JSON.stringify(saveFile));
}

export function loadGame(): GameState | null {
  try {
    // Try v2 first
    const raw2 = localStorage.getItem(SAVE_KEY_V2);
    if (raw2) {
      const sf: SaveFile = JSON.parse(raw2);
      if (sf.version === 2) return { ...sf.state, date: new Date(sf.state.date) };
    }
    // Fall back to v1 migration
    const raw1 = localStorage.getItem(SAVE_KEY_V1);
    if (raw1) {
      const sf1: SaveFileV1 = JSON.parse(raw1);
      if (sf1.version === 1) return migrateV1ToV2(sf1);
    }
    return null;
  } catch {
    return null;
  }
}

export function deleteSave(): void {
  localStorage.removeItem(SAVE_KEY_V2);
  localStorage.removeItem(SAVE_KEY_V1);
}

export function hasSave(): boolean {
  return !!(localStorage.getItem(SAVE_KEY_V2) || localStorage.getItem(SAVE_KEY_V1));
}
