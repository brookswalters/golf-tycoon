import type { GameState, DayResult, Weather, Course, Hole } from './types';
import {
  BASE_DAILY_ROUNDS,
  MAINTENANCE_COST,
  MAINTENANCE_CONDITION_DELTA,
  WEAR_PER_ROUND,
  FIXED_DAILY_EXPENSE,
  OFFSEASON_DAILY_EXPENSE,
  REP_GAIN_PER_HAPPY_ROUND,
  REP_LOSS_BAD_CONDITION,
  MONTHLY_WEATHER_WEIGHTS,
  SEASON,
  EXPANSION_DEMAND_MULTIPLIER,
  SIGNATURE_HOLE_DECAY_REDUCTION,
  SIGNATURE_HOLE_REP_BONUS,
  PAYROLL_INTERVAL_DAYS,
} from './constants';
import { computeArchetypeDemand } from './archetypes';
import { getBuildingRevenue, getBuildingDailyUpkeep } from './buildings';

export function isInSeason(date: Date): boolean {
  const m = date.getMonth();
  const d = date.getDate();
  const afterStart = m > SEASON.start.month || (m === SEASON.start.month && d >= SEASON.start.day);
  const beforeEnd  = m < SEASON.end.month   || (m === SEASON.end.month   && d <= SEASON.end.day);
  return afterStart && beforeEnd;
}

// Seeded from date so forecast is stable across re-renders
function seededRand(seed: number): number {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

export function generateWeather(date: Date): Weather {
  const month = date.getMonth();
  const weights = MONTHLY_WEATHER_WEIGHTS[month] ?? [0.30, 0.30, 0.20, 0.05, 0.15];
  const types: Weather[] = ['sunny', 'cloudy', 'rainy', 'stormy', 'cold'];
  const seed = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
  const rand = seededRand(seed);
  let cumulative = 0;
  for (let i = 0; i < weights.length; i++) {
    cumulative += weights[i];
    if (rand < cumulative) return types[i];
  }
  return 'cloudy';
}

export function getDaysUntilSeasonEnd(date: Date): number {
  const endDate = new Date(date.getFullYear(), SEASON.end.month, SEASON.end.day);
  const diff = endDate.getTime() - date.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export function computeCourseCondition(holes: Hole[]): number {
  const active = holes.filter(h => !h.constructionCompletesOnDay);
  if (active.length === 0) return 0;
  return active.reduce((sum, h) => sum + h.condition, 0) / active.length;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function getActiveCourse(state: GameState): Course {
  return state.courses.find(c => c.id === state.activeCourseId)!;
}

export function simulateDay(state: GameState, weather: Weather): DayResult {
  const course = getActiveCourse(state);
  const date = state.date;
  const inSeason = isInSeason(date);

  const conditionBefore = computeCourseCondition(course.holes);
  const reputationBefore = course.reputation;
  const cashBefore = state.cash;

  const dateStr = date.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  const superintendent = course.staff.find(s => s.role === 'superintendent');
  const headPro        = course.staff.find(s => s.role === 'pro');

  // ── Off-season ──────────────────────────────────────────────────────────────
  if (!inSeason) {
    const expenses = OFFSEASON_DAILY_EXPENSE + getBuildingDailyUpkeep(course.buildings);
    const conditionDelta = superintendent ? 0.8 + (superintendent.skill / 100) * 0.8 : 0.3;

    const updatedHoles = course.holes.map(h => ({
      ...h,
      condition: h.constructionCompletesOnDay ? h.condition : clamp(h.condition + conditionDelta, 0, 100),
    }));

    return {
      day: state.day,
      date: dateStr,
      weather,
      roundsPlayed: 0,
      archetypeBreakdown: { local: 0, senior: 0, junior: 0, serious: 0, tourist: 0 },
      revenue: 0,
      greenFeeRevenue: 0,
      buildingRevenue: 0,
      lessonsRevenue: 0,
      rangeRevenue: 0,
      expenses,
      payrollDeducted: 0,
      net: -expenses,
      conditionBefore,
      conditionAfter: computeCourseCondition(updatedHoles),
      reputationBefore,
      reputationAfter: reputationBefore,
      cashBefore,
      cashAfter: cashBefore - expenses,
      conditionChange: conditionDelta,
      reputationChange: 0,
      notes: ['Off-season. Course closed for the winter.', 'The course is resting and recovering.'],
    };
  }

  // ── Demand via archetypes ────────────────────────────────────────────────────
  const hasRange   = course.buildings.some(b => b.type === 'driving_range' && !b.completesOnDay);
  const hasPro     = !!headPro;
  const proSkill   = headPro?.skill ?? 0;

  const expansionMult = course.has18Holes ? EXPANSION_DEMAND_MULTIPLIER : 1.0;

  const archetypeRounds = computeArchetypeDemand({
    greenFee: course.greenFee,
    condition: conditionBefore,
    reputation: course.reputation,
    weather,
    date,
    has18Holes: course.has18Holes,
    hasRange,
    hasPro,
    baseRounds: BASE_DAILY_ROUNDS * expansionMult,
  });

  const rawTotal = Object.values(archetypeRounds).reduce((a, b) => a + b, 0);
  const variance = 0.85 + Math.random() * 0.30;
  const totalRounds = Math.max(0, Math.round(rawTotal * variance));

  // Distribute variance proportionally across archetypes
  const ratio = rawTotal > 0 ? totalRounds / rawTotal : 0;
  const breakdown = {
    local:   Math.round(archetypeRounds.local   * ratio),
    senior:  Math.round(archetypeRounds.senior  * ratio),
    junior:  Math.round(archetypeRounds.junior  * ratio),
    serious: Math.round(archetypeRounds.serious * ratio),
    tourist: Math.round(archetypeRounds.tourist * ratio),
  };

  // ── Revenue ─────────────────────────────────────────────────────────────────
  const greenFeeRevenue = totalRounds * course.greenFee;
  const bldgRev = getBuildingRevenue(course.buildings, totalRounds, hasPro, proSkill, course.reputation);
  const buildingRevenue = bldgRev.snackBar + bldgRev.range + bldgRev.proShop;
  const lessonsRevenue  = bldgRev.lessons;
  const rangeRevenue    = bldgRev.range;
  const totalRevenue    = greenFeeRevenue + buildingRevenue + lessonsRevenue;

  // ── Expenses ─────────────────────────────────────────────────────────────────
  const maintenanceCost = superintendent
    ? 0 // superintendent handles it — no per-day maintenance choice cost
    : MAINTENANCE_COST[course.maintenanceLevel];

  const buildingUpkeep = getBuildingDailyUpkeep(course.buildings);
  const baseExpenses = FIXED_DAILY_EXPENSE + maintenanceCost + buildingUpkeep;

  // Weekly payroll
  const isPayrollDay = state.day % PAYROLL_INTERVAL_DAYS === 0;
  const payrollDeducted = isPayrollDay
    ? course.staff.reduce((sum, s) => sum + s.weeklyWage, 0)
    : 0;

  const totalExpenses = baseExpenses + payrollDeducted;

  // ── Per-hole condition update ─────────────────────────────────────────────────
  const activeHoles = course.holes.filter(h => !h.constructionCompletesOnDay);
  const wearPerHole = activeHoles.length > 0
    ? (totalRounds * WEAR_PER_ROUND) / activeHoles.length
    : 0;

  const maintenanceDelta = superintendent
    ? (0.3 + (superintendent.skill / 100) * 2.5) // super auto-maintains
    : MAINTENANCE_CONDITION_DELTA[course.maintenanceLevel];

  const updatedHoles = course.holes.map(h => {
    if (h.constructionCompletesOnDay) return h;
    const isSignature = h.signature;
    const effectiveWear = isSignature ? wearPerHole * (1 - SIGNATURE_HOLE_DECAY_REDUCTION) : wearPerHole;
    const newCond = clamp(h.condition + maintenanceDelta - effectiveWear, 0, 100);
    return { ...h, condition: newCond };
  });

  const conditionAfter = computeCourseCondition(updatedHoles);
  const conditionChange = conditionAfter - conditionBefore;

  // ── Reputation ──────────────────────────────────────────────────────────────
  let repDelta = 0;
  if (conditionBefore < 40) repDelta -= REP_LOSS_BAD_CONDITION;
  if (conditionBefore > 70 && totalRounds > 0) {
    repDelta += REP_GAIN_PER_HAPPY_ROUND * totalRounds * 0.5;
  }
  const valuePerception = (conditionBefore / 100) * 50 - course.greenFee;
  if (valuePerception < -15) repDelta -= 0.4;
  if (totalRounds === 0 && course.reputation > 50) repDelta -= 0.1;

  // Signature hole bonus
  const signatureHole = updatedHoles.find(h => h.signature && !h.constructionCompletesOnDay);
  if (signatureHole && signatureHole.condition > 80) repDelta += SIGNATURE_HOLE_REP_BONUS;

  // Pro shop/building bonuses
  if (course.buildings.some(b => b.type === 'pro_shop' && !b.completesOnDay) && hasPro) {
    repDelta += 0.2;
  }
  if (course.buildings.some(b => b.type === 'snack_bar' && !b.completesOnDay)) {
    repDelta += 0.1;
  }

  const reputationAfter = clamp(reputationBefore + repDelta, 0, 100);

  // ── Narrative notes ──────────────────────────────────────────────────────────
  const notes: string[] = [];
  if (weather === 'stormy') notes.push('Storm shut the course down. No golfers today.');
  if (weather === 'rainy' && totalRounds > 0) notes.push('Light rain kept most players away, but a few diehards showed up.');
  if (weather === 'sunny' && totalRounds > 20) notes.push('Beautiful day — golfers loved it out there.');
  if (conditionBefore < 40) notes.push('Golfers complained about the poor course conditions.');
  if (conditionBefore > 85) notes.push('Players raved about how pristine the course looked.');
  if (valuePerception < -15) notes.push('Several players felt the green fee was too high for the conditions.');
  if (isPayrollDay && payrollDeducted > 0) notes.push(`Weekly payroll of $${payrollDeducted.toLocaleString()} deducted.`);
  if (superintendent) notes.push(`${superintendent.name} handled today's maintenance.`);
  if (breakdown.serious > 0) notes.push(`${breakdown.serious} serious golfer${breakdown.serious > 1 ? 's' : ''} came out — they notice the details.`);
  if (date.getDay() === 0 || date.getDay() === 6) notes.push('Weekend traffic gave a solid boost in rounds.');

  return {
    day: state.day,
    date: dateStr,
    weather,
    roundsPlayed: totalRounds,
    archetypeBreakdown: breakdown,
    revenue: totalRevenue,
    greenFeeRevenue,
    buildingRevenue,
    lessonsRevenue,
    rangeRevenue,
    expenses: totalExpenses,
    payrollDeducted,
    net: totalRevenue - totalExpenses,
    conditionBefore,
    conditionAfter,
    reputationBefore,
    reputationAfter,
    cashBefore,
    cashAfter: cashBefore + totalRevenue - totalExpenses,
    conditionChange,
    reputationChange: repDelta,
    notes,
  };
}
