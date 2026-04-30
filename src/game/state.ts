import { create } from 'zustand';
import type { GameState, Course, MaintenanceLevel, Staff, CandidateStaff } from './types';
import { simulateDay, generateWeather, isInSeason, computeCourseCondition } from './economy';
import { checkUnlocks } from './progression';
import { saveGame, loadGame, deleteSave } from './save';
import { generateCandidatePool } from './staff';
import { startConstruction, completeConstruction } from './buildings';
import {
  STARTING_CASH, STARTING_DATE, INITIAL_HOLE_YARDAGES, INITIAL_HOLE_CONDITION,
  SUPERINTENDENT_SIGNING_BONUS, PRO_SIGNING_BONUS, BACK_NINE_DEFAULT_FEE,
  EXPANSION_FULL_COST, EXPANSION_FULL_DAYS, EXPANSION_BATCH_COST, EXPANSION_BATCH_DAYS,
  CANDIDATE_AUTO_REFRESH_DAYS, CANDIDATE_REFRESH_COST, FIRE_REP_PENALTY,
  SIGNATURE_HOLE_COST, BUILDINGS,
} from './constants';

// Back 9 hole definitions
const BACK_9_HOLES = [
  { number: 10, par: 4 as const, yardage: 380 },
  { number: 11, par: 3 as const, yardage: 175 },
  { number: 12, par: 5 as const, yardage: 510 },
  { number: 13, par: 4 as const, yardage: 410 },
  { number: 14, par: 4 as const, yardage: 350 },
  { number: 15, par: 3 as const, yardage: 195 },
  { number: 16, par: 5 as const, yardage: 540 },
  { number: 17, par: 4 as const, yardage: 425 },
  { number: 18, par: 4 as const, yardage: 445 },
];

function createInitialCourse(): Course {
  return {
    id: 'pine-hollow',
    name: 'Pine Hollow Par-3',
    region: 'Rural Wisconsin',
    holes: INITIAL_HOLE_YARDAGES.map((yardage, i) => ({
      number: i + 1,
      par: 3 as const,
      yardage,
      condition: INITIAL_HOLE_CONDITION,
      signature: i === 3,
    })),
    buildings: [],
    staff: [],
    condition: INITIAL_HOLE_CONDITION,
    prestige: 0,
    reputation: 40,
    greenFee: 18,
    backNineFee: BACK_NINE_DEFAULT_FEE,
    maintenanceLevel: 'basic',
    has18Holes: false,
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
    candidatePool: generateCandidatePool(),
    candidatePoolRefreshedDay: 1,
    unlocks: { phase2: false, phase3: false, phase4: false },
    settings: { autoSave: true },
  };
}

interface GameStore extends GameState {
  lastDayResult: import('./types').DayResult | null;
  modalOpen: boolean;
  selectedHole: number | null;
  activePanel: 'none' | 'staff' | 'build' | 'expand' | 'hire';
  advanceDay: () => void;
  advanceWeek: () => void;
  closeModal: () => void;
  setGreenFee: (fee: number) => void;
  setBackNineFee: (fee: number) => void;
  setMaintenanceLevel: (level: MaintenanceLevel) => void;
  selectHole: (n: number | null) => void;
  setActivePanel: (p: GameStore['activePanel']) => void;
  designateSignatureHole: (holeNumber: number) => void;
  hireStaff: (candidate: CandidateStaff) => void;
  fireStaff: (staffId: string) => void;
  giveRaise: (staffId: string) => void;
  refreshCandidates: () => void;
  startBuilding: (type: keyof typeof BUILDINGS) => void;
  startExpansion: (mode: 'full' | 'batch', batchNumber?: number) => void;
  newGame: () => void;
  loadSavedGame: () => boolean;
  manualSave: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  ...createInitialState(),
  lastDayResult: null,
  modalOpen: false,
  selectedHole: null,
  activePanel: 'none',

  advanceDay: () => {
    const state = get();
    const weather = generateWeather(state.date);

    // Auto-refresh candidates every N days
    const needsRefresh = (state.day - state.candidatePoolRefreshedDay) >= CANDIDATE_AUTO_REFRESH_DAYS;
    const freshCandidates = needsRefresh ? generateCandidatePool() : state.candidatePool;
    const freshRefreshDay = needsRefresh ? state.day : state.candidatePoolRefreshedDay;

    const result = simulateDay(state, weather);

    const course = state.courses.find(c => c.id === state.activeCourseId)!;

    // Complete construction on buildings / holes
    let updatedCourse = completeConstruction(course, state.day);

    // Apply per-hole condition changes from simulation
    // (simulateDay computed them; we need to reflect them in course.holes)
    // We'll re-derive from the result deltas applied per-hole in simulateDay
    // Actually simulateDay doesn't mutate; we need to recompute hole conditions here.
    // Solution: expose hole updates via a separate engine call.
    updatedCourse = applyHoleConditions(updatedCourse, result.conditionChange, state);

    // Complete back-9 holes that finish construction today
    const updatedHoles = updatedCourse.holes.map(h =>
      h.constructionCompletesOnDay && h.constructionCompletesOnDay <= state.day
        ? { ...h, constructionCompletesOnDay: undefined, condition: 70 }
        : h
    );
    const allOpen = updatedHoles.filter(h => h.number >= 10).length === 9
      && updatedHoles.filter(h => h.number >= 10).every(h => !h.constructionCompletesOnDay);

    updatedCourse = {
      ...updatedCourse,
      holes: updatedHoles,
      condition: computeCourseCondition(updatedHoles),
      reputation: result.reputationAfter,
      has18Holes: allOpen || updatedCourse.has18Holes,
    };

    const nextDate = new Date(state.date);
    nextDate.setDate(nextDate.getDate() + 1);

    const nextState: GameState = {
      ...state,
      day: state.day + 1,
      date: nextDate,
      cash: result.cashAfter,
      courses: state.courses.map(c => c.id === course.id ? updatedCourse : c),
      history: [...state.history.slice(-89), result],
      candidatePool: freshCandidates,
      candidatePoolRefreshedDay: freshRefreshDay,
    };

    nextState.unlocks = checkUnlocks(nextState);
    if (state.settings.autoSave) saveGame(nextState);
    set({ ...nextState, lastDayResult: result, modalOpen: true });
  },

  // Simulate 7 days silently, show only the last day's report
  advanceWeek: () => {
    let current = get();
    let lastResult = null;
    for (let i = 0; i < 7; i++) {
      const weather = generateWeather(current.date);
      const result = simulateDay(current, weather);
      const course = current.courses.find(c => c.id === current.activeCourseId)!;
      let updatedCourse = completeConstruction(course, current.day);
      updatedCourse = applyHoleConditions(updatedCourse, result.conditionChange, current);
      const updatedHoles = updatedCourse.holes.map(h =>
        h.constructionCompletesOnDay && h.constructionCompletesOnDay <= current.day
          ? { ...h, constructionCompletesOnDay: undefined, condition: 70 }
          : h
      );
      const allOpen = updatedHoles.filter(h => h.number >= 10).length === 9
        && updatedHoles.filter(h => h.number >= 10).every(h => !h.constructionCompletesOnDay);
      updatedCourse = { ...updatedCourse, holes: updatedHoles, condition: computeCourseCondition(updatedHoles), reputation: result.reputationAfter, has18Holes: allOpen || updatedCourse.has18Holes };
      const nextDate = new Date(current.date);
      nextDate.setDate(nextDate.getDate() + 1);
      const needsRefresh = (current.day - current.candidatePoolRefreshedDay) >= CANDIDATE_AUTO_REFRESH_DAYS;
      current = {
        ...current,
        day: current.day + 1,
        date: nextDate,
        cash: result.cashAfter,
        courses: current.courses.map(c => c.id === course.id ? updatedCourse : c),
        history: [...current.history.slice(-89), result],
        candidatePool: needsRefresh ? generateCandidatePool() : current.candidatePool,
        candidatePoolRefreshedDay: needsRefresh ? current.day : current.candidatePoolRefreshedDay,
      };
      current.unlocks = checkUnlocks(current);
      lastResult = result;
    }
    if (current.settings.autoSave) saveGame(current);
    set({ ...current, lastDayResult: lastResult, modalOpen: true });
  },

  closeModal: () => set({ modalOpen: false }),
  selectHole: (n) => set({ selectedHole: n }),
  setActivePanel: (p) => set({ activePanel: p }),

  setGreenFee: (fee) => {
    const state = get();
    const course = state.courses.find(c => c.id === state.activeCourseId)!;
    set({ courses: state.courses.map(c => c.id === course.id ? { ...c, greenFee: fee } : c) });
  },

  setBackNineFee: (fee) => {
    const state = get();
    const course = state.courses.find(c => c.id === state.activeCourseId)!;
    set({ courses: state.courses.map(c => c.id === course.id ? { ...c, backNineFee: fee } : c) });
  },

  setMaintenanceLevel: (level) => {
    const state = get();
    const course = state.courses.find(c => c.id === state.activeCourseId)!;
    set({ courses: state.courses.map(c => c.id === course.id ? { ...c, maintenanceLevel: level } : c) });
  },

  designateSignatureHole: (holeNumber) => {
    const state = get();
    if (state.cash < SIGNATURE_HOLE_COST) return;
    const course = state.courses.find(c => c.id === state.activeCourseId)!;
    const updatedHoles = course.holes.map(h => ({ ...h, signature: h.number === holeNumber }));
    const updatedCourse = { ...course, holes: updatedHoles };
    set({
      cash: state.cash - SIGNATURE_HOLE_COST,
      courses: state.courses.map(c => c.id === course.id ? updatedCourse : c),
    });
  },

  hireStaff: (candidate) => {
    const state = get();
    const signingBonus = candidate.role === 'superintendent' ? SUPERINTENDENT_SIGNING_BONUS : PRO_SIGNING_BONUS;
    if (state.cash < signingBonus) return;
    const course = state.courses.find(c => c.id === state.activeCourseId)!;
    const newStaff: Staff = {
      id: `staff-${Date.now()}`,
      role: candidate.role,
      name: candidate.name,
      skill: candidate.skill,
      weeklyWage: candidate.weeklyWage,
      hiredDay: state.day,
    };
    const updatedCourse = { ...course, staff: [...course.staff, newStaff] };
    // Remove this candidate from pool
    const updatedPool = state.candidatePool.filter(c => c.id !== candidate.id);
    set({
      cash: state.cash - signingBonus,
      courses: state.courses.map(c => c.id === course.id ? updatedCourse : c),
      candidatePool: updatedPool,
    });
  },

  fireStaff: (staffId) => {
    const state = get();
    const course = state.courses.find(c => c.id === state.activeCourseId)!;
    const member = course.staff.find(s => s.id === staffId);
    if (!member) return;
    const repPenalty = member.skill >= 70 ? FIRE_REP_PENALTY : 0;
    const updatedCourse = {
      ...course,
      staff: course.staff.filter(s => s.id !== staffId),
      reputation: Math.max(0, course.reputation - repPenalty),
    };
    set({ courses: state.courses.map(c => c.id === course.id ? updatedCourse : c) });
  },

  giveRaise: (staffId) => {
    const state = get();
    const course = state.courses.find(c => c.id === state.activeCourseId)!;
    const updatedCourse = {
      ...course,
      staff: course.staff.map(s =>
        s.id === staffId
          ? { ...s, weeklyWage: Math.round(s.weeklyWage * 1.1), raisedOnDay: state.day, lockedUntilDay: state.day + 60 }
          : s
      ),
    };
    set({ courses: state.courses.map(c => c.id === course.id ? updatedCourse : c) });
  },

  refreshCandidates: () => {
    const state = get();
    if (state.cash < CANDIDATE_REFRESH_COST) return;
    set({
      cash: state.cash - CANDIDATE_REFRESH_COST,
      candidatePool: generateCandidatePool(),
      candidatePoolRefreshedDay: state.day,
    });
  },

  startBuilding: (type) => {
    const state = get();
    const course = state.courses.find(c => c.id === state.activeCourseId)!;
    const def = BUILDINGS[type];
    if (!def || state.cash < def.cost) return;
    const { updatedCourse, cost } = startConstruction(course, type, state.day);
    set({
      cash: state.cash - cost,
      courses: state.courses.map(c => c.id === course.id ? updatedCourse : c),
    });
  },

  startExpansion: (mode, batchNumber = 1) => {
    const state = get();
    const course = state.courses.find(c => c.id === state.activeCourseId)!;

    if (mode === 'full') {
      if (state.cash < EXPANSION_FULL_COST) return;
      const completesOn = state.day + EXPANSION_FULL_DAYS;
      const newHoles = BACK_9_HOLES.map(h => ({ ...h, condition: 70, signature: false, constructionCompletesOnDay: completesOn }));
      const updatedCourse = { ...course, holes: [...course.holes, ...newHoles] };
      set({ cash: state.cash - EXPANSION_FULL_COST, courses: state.courses.map(c => c.id === course.id ? updatedCourse : c) });
    } else {
      if (state.cash < EXPANSION_BATCH_COST) return;
      const completesOn = state.day + EXPANSION_BATCH_DAYS;
      const batchHoles = BACK_9_HOLES.filter((_, i) => Math.floor(i / 3) + 1 === batchNumber);
      // Check these holes aren't already started
      const existingNums = new Set(course.holes.map(h => h.number));
      const toAdd = batchHoles.filter(h => !existingNums.has(h.number));
      if (toAdd.length === 0) return;
      const newHoles = toAdd.map(h => ({ ...h, condition: 70, signature: false, constructionCompletesOnDay: completesOn }));
      const updatedCourse = { ...course, holes: [...course.holes, ...newHoles] };
      set({ cash: state.cash - EXPANSION_BATCH_COST, courses: state.courses.map(c => c.id === course.id ? updatedCourse : c) });
    }
  },

  newGame: () => {
    deleteSave();
    set({ ...createInitialState(), lastDayResult: null, modalOpen: false, selectedHole: null, activePanel: 'none' });
  },

  loadSavedGame: () => {
    const saved = loadGame();
    if (!saved) return false;
    set({ ...saved, lastDayResult: null, modalOpen: false, selectedHole: null, activePanel: 'none' });
    return true;
  },

  manualSave: () => saveGame(get()),
}));

// Apply per-hole condition changes based on daily simulation results
function applyHoleConditions(course: Course, avgConditionChange: number, state: GameState): Course {
  // Re-derive per-hole wear from economy logic
  const superintendent = course.staff.find(s => s.role === 'superintendent');
  const lastResult = state.history[state.history.length - 1];
  const rounds = lastResult?.roundsPlayed ?? 0;
  const activeHoles = course.holes.filter(h => !h.constructionCompletesOnDay);
  const wearPerHole = activeHoles.length > 0 ? (rounds * 0.05) / activeHoles.length : 0;

  const maintenanceDelta = superintendent
    ? 0.3 + (superintendent.skill / 100) * 2.5
    : ({ none: -3, basic: -0.5, thorough: 2 }[course.maintenanceLevel] ?? -0.5);

  const updatedHoles = course.holes.map(h => {
    if (h.constructionCompletesOnDay) return h;
    const effectiveWear = h.signature ? wearPerHole * 0.6 : wearPerHole;
    return { ...h, condition: Math.max(0, Math.min(100, h.condition + maintenanceDelta - effectiveWear)) };
  });

  return { ...course, holes: updatedHoles, condition: computeCourseCondition(updatedHoles) };
}

export const useActiveCourse = () =>
  useGameStore(s => s.courses.find(c => c.id === s.activeCourseId)!);

export const useIsInSeason = () =>
  useGameStore(s => isInSeason(s.date));
