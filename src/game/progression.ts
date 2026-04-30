import type { GameState } from './types';
import { PHASE2_REP_REQUIRED, PHASE2_CASH_REQUIRED } from './constants';

export function checkUnlocks(state: GameState): GameState['unlocks'] {
  const course = state.courses.find(c => c.id === state.activeCourseId)!;
  return {
    ...state.unlocks,
    phase2: state.cash >= PHASE2_CASH_REQUIRED && course.reputation >= PHASE2_REP_REQUIRED,
  };
}

export function getPhaseGoal(state: GameState) {
  const course = state.courses.find(c => c.id === state.activeCourseId)!;
  return {
    label: 'Expand to 18 Holes',
    description: 'Reach $12,000 cash and 55 reputation to unlock the full course expansion.',
    milestones: [
      {
        label: 'Cash',
        current: state.cash,
        target: PHASE2_CASH_REQUIRED,
        progress: Math.min(1, state.cash / PHASE2_CASH_REQUIRED),
        format: (v: number) => `$${v.toLocaleString()}`,
      },
      {
        label: 'Reputation',
        current: Math.round(course.reputation),
        target: PHASE2_REP_REQUIRED,
        progress: Math.min(1, course.reputation / PHASE2_REP_REQUIRED),
        format: (v: number) => `${v}`,
      },
    ],
    unlocked: state.unlocks.phase2,
  };
}
