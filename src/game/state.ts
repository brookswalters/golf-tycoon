import { create } from 'zustand';
import type { GameState, Course, MaintenanceLevel } from './types';
import { simulateDay, generateWeather, isInSeason } from './economy';
import { checkUnlocks } from './progression';
import { saveGame, loadGame, deleteSave } from './save';
import {
  STARTING_CASH,
  STARTING_DATE,
  INITIAL_HOLE_YARDAGES,
  INITIAL_HOLE_CONDITION,
} from './constants';

function createInitialCourse(): Course {
  return {
    id: 'pine-hollow',
    name: 'Pine Hollow Par-3',
    region: 'Rural Wisconsin',
    holes: INITIAL_HOLE_YARDAGES.map((yardage, i) => ({
      number: i + 1,
      par: 3,
      yardage,
      condition: INITIAL_HOLE_CONDITION,
      signature: i === 3, // hole 4 is the signature hole
    })),
    buildings: [],
    staff: [],
    condition: INITIAL_HOLE_CONDITION,
    prestige: 0,
    reputation: 40,
    greenFee: 18,
    maintenanceLevel: 'basic',
  };
}

function createInitialState(): GameState {
  const course = createInitialCourse();
  return {
    day: 1,
    date: new Date(STARTING_DATE),
    cash: STARTING_CASH,
    courses: [course],
    activeCourseId: course.id,
    history: [],
    unlocks: { phase2: false, phase3: false, phase4: false },
    settings: { autoSave: true },
  };
}

interface GameStore extends GameState {
  lastDayResult: import('./types').DayResult | null;
  modalOpen: boolean;
  advanceDay: () => void;
  closeModal: () => void;
  setGreenFee: (fee: number) => void;
  setMaintenanceLevel: (level: MaintenanceLevel) => void;
  newGame: () => void;
  loadSavedGame: () => boolean;
  manualSave: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  ...createInitialState(),
  lastDayResult: null,
  modalOpen: false,

  advanceDay: () => {
    const state = get();
    const weather = generateWeather(state.date);
    const result = simulateDay(state, weather);

    const course = state.courses.find(c => c.id === state.activeCourseId)!;
    const updatedCourse: Course = {
      ...course,
      condition: result.conditionAfter,
      reputation: result.reputationAfter,
    };

    const nextDate = new Date(state.date);
    nextDate.setDate(nextDate.getDate() + 1);

    const nextState: GameState = {
      ...state,
      day: state.day + 1,
      date: nextDate,
      cash: result.cashAfter,
      courses: state.courses.map(c => c.id === course.id ? updatedCourse : c),
      history: [...state.history.slice(-89), result], // keep last 90 days
    };

    nextState.unlocks = checkUnlocks(nextState);

    if (state.settings.autoSave) saveGame(nextState);

    set({ ...nextState, lastDayResult: result, modalOpen: true });
  },

  closeModal: () => set({ modalOpen: false }),

  setGreenFee: (fee) => {
    const state = get();
    const course = state.courses.find(c => c.id === state.activeCourseId)!;
    const updated = { ...course, greenFee: fee };
    set({ courses: state.courses.map(c => c.id === course.id ? updated : c) });
  },

  setMaintenanceLevel: (level) => {
    const state = get();
    const course = state.courses.find(c => c.id === state.activeCourseId)!;
    const updated = { ...course, maintenanceLevel: level };
    set({ courses: state.courses.map(c => c.id === course.id ? updated : c) });
  },

  newGame: () => {
    deleteSave();
    set({ ...createInitialState(), lastDayResult: null, modalOpen: false });
  },

  loadSavedGame: () => {
    const saved = loadGame();
    if (!saved) return false;
    set({ ...saved, lastDayResult: null, modalOpen: false });
    return true;
  },

  manualSave: () => {
    const state = get();
    saveGame(state);
  },
}));

// Selector hooks
export const useActiveCourse = () =>
  useGameStore(s => s.courses.find(c => c.id === s.activeCourseId)!);

export const useIsInSeason = () =>
  useGameStore(s => isInSeason(s.date));
