import type { GameState } from './types';
import {
  PHASE2_REP_REQUIRED, PHASE2_CASH_REQUIRED,
  PHASE3_REP_REQUIRED, PHASE3_CASH_REQUIRED, PHASE3_BUILDINGS_REQUIRED,
} from './constants';

export function checkUnlocks(state: GameState): GameState['unlocks'] {
  const course = state.courses.find(c => c.id === state.activeCourseId)!;
  const completeBuildings = course.buildings.filter(b => !b.completesOnDay).length;
  const hasSuper = course.staff.some(s => s.role === 'superintendent');

  const phase2 = state.cash >= PHASE2_CASH_REQUIRED && course.reputation >= PHASE2_REP_REQUIRED;

  const phase3 = phase2
    && course.reputation >= PHASE3_REP_REQUIRED
    && state.cash >= PHASE3_CASH_REQUIRED
    && course.has18Holes
    && completeBuildings >= PHASE3_BUILDINGS_REQUIRED
    && hasSuper;

  return { ...state.unlocks, phase2, phase3 };
}

export function getPhaseGoal(state: GameState) {
  const course = state.courses.find(c => c.id === state.activeCourseId)!;

  if (state.unlocks.phase2 && !state.unlocks.phase3) {
    const completeBuildings = course.buildings.filter(b => !b.completesOnDay).length;
    const hasSuper = course.staff.some(s => s.role === 'superintendent');
    return {
      label: 'Build a Country Club',
      description: 'Reach $80k, 75 rep, 18 holes, 2 buildings, and hire a superintendent.',
      milestones: [
        { label: 'Cash', current: state.cash, target: PHASE3_CASH_REQUIRED, progress: Math.min(1, state.cash / PHASE3_CASH_REQUIRED), format: (v: number) => `$${v.toLocaleString()}` },
        { label: 'Reputation', current: Math.round(course.reputation), target: PHASE3_REP_REQUIRED, progress: Math.min(1, course.reputation / PHASE3_REP_REQUIRED), format: (v: number) => `${v}` },
        { label: '18 Holes', current: course.has18Holes ? 1 : 0, target: 1, progress: course.has18Holes ? 1 : 0, format: (v: number) => v ? 'Done' : 'Needed' },
        { label: 'Buildings', current: completeBuildings, target: PHASE3_BUILDINGS_REQUIRED, progress: Math.min(1, completeBuildings / PHASE3_BUILDINGS_REQUIRED), format: (v: number) => `${v}` },
      ],
      unlocked: state.unlocks.phase3,
    };
  }

  return {
    label: 'Expand to 18 Holes',
    description: 'Reach $12,000 cash and 55 reputation to unlock the full course expansion.',
    milestones: [
      { label: 'Cash', current: state.cash, target: PHASE2_CASH_REQUIRED, progress: Math.min(1, state.cash / PHASE2_CASH_REQUIRED), format: (v: number) => `$${v.toLocaleString()}` },
      { label: 'Reputation', current: Math.round(course.reputation), target: PHASE2_REP_REQUIRED, progress: Math.min(1, course.reputation / PHASE2_REP_REQUIRED), format: (v: number) => `${v}` },
    ],
    unlocked: state.unlocks.phase2,
  };
}
