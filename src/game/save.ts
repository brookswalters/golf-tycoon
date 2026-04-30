import type { GameState } from './types';

const SAVE_KEY = 'golf-tycoon-save-v1';

interface SaveFile {
  version: 1;
  savedAt: string;
  state: Omit<GameState, 'date'> & { date: string };
}

export function saveGame(state: GameState): void {
  const saveFile: SaveFile = {
    version: 1,
    savedAt: new Date().toISOString(),
    state: { ...state, date: state.date.toISOString() },
  };
  localStorage.setItem(SAVE_KEY, JSON.stringify(saveFile));
}

export function loadGame(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const saveFile: SaveFile = JSON.parse(raw);
    if (saveFile.version !== 1) return null;
    return { ...saveFile.state, date: new Date(saveFile.state.date) };
  } catch {
    return null;
  }
}

export function deleteSave(): void {
  localStorage.removeItem(SAVE_KEY);
}

export function hasSave(): boolean {
  return localStorage.getItem(SAVE_KEY) !== null;
}
