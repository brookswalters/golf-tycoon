import type { Weather, MaintenanceLevel } from './types';

export const STARTING_CASH = 8000;
export const STARTING_DATE = new Date(2026, 3, 15); // April 15, 2026

export const SEASON = {
  start: { month: 3, day: 15 }, // April 15 (month is 0-indexed)
  end:   { month: 9, day: 15 }, // October 15
};

export const BASE_DAILY_ROUNDS = 35;
export const PRICE_ELASTICITY = 1.4;

// Mon=0 ... Sun=6
export const DOW_MULTIPLIER = [0.6, 0.55, 0.65, 0.75, 1.05, 1.4, 1.3];

export const WEATHER_MULTIPLIER: Record<Weather, number> = {
  sunny: 1.15,
  cloudy: 1.0,
  rainy: 0.25,
  stormy: 0.0,
  cold: 0.5,
};

export const CONDITION_DEMAND_FLOOR = 0.25; // condition 0 = only 25% of normal demand
export const REPUTATION_DEMAND_FLOOR = 0.5;

export const MAINTENANCE_COST: Record<MaintenanceLevel, number> = {
  none: 0,
  basic: 40,
  thorough: 120,
};

export const MAINTENANCE_CONDITION_DELTA: Record<MaintenanceLevel, number> = {
  none: -3,
  basic: -0.5,
  thorough: +2,
};

export const WEAR_PER_ROUND = 0.05;
export const FIXED_DAILY_EXPENSE = 35;
export const OFFSEASON_DAILY_EXPENSE = 18;

export const REP_GAIN_PER_HAPPY_ROUND = 0.08;
export const REP_LOSS_BAD_CONDITION = 1.2;  // was 0.5 — bad conditions tank rep fast
export const REP_LOSS_BAD_WEATHER_OPEN = 0.3;

export const PHASE2_REP_REQUIRED = 55;
export const PHASE2_CASH_REQUIRED = 12000;

export const INITIAL_HOLE_PAR = 3;
export const INITIAL_HOLE_YARDAGES = [145, 160, 120, 175, 135, 155, 110, 165, 140];
export const INITIAL_HOLE_CONDITION = 65;

// Weather probability weights by month (0=Jan ... 11=Dec)
// [sunny, cloudy, rainy, stormy, cold]
export const MONTHLY_WEATHER_WEIGHTS: Record<number, number[]> = {
  3:  [0.20, 0.30, 0.25, 0.05, 0.20], // April
  4:  [0.35, 0.30, 0.20, 0.08, 0.07], // May
  5:  [0.50, 0.25, 0.15, 0.07, 0.03], // June
  6:  [0.55, 0.25, 0.12, 0.08, 0.00], // July
  7:  [0.50, 0.28, 0.13, 0.09, 0.00], // August
  8:  [0.40, 0.30, 0.18, 0.07, 0.05], // September
  9:  [0.25, 0.30, 0.22, 0.05, 0.18], // October
};

// ── Phase 2 ──────────────────────────────────────────────────────────────────

// 18-hole expansion
export const EXPANSION_FULL_COST = 35000;
export const EXPANSION_FULL_DAYS = 60;
export const EXPANSION_BATCH_COST = 13000;
export const EXPANSION_BATCH_DAYS = 25;
export const EXPANSION_DEMAND_MULTIPLIER = 1.6;
export const EXPANSION_FEE_CEILING = 90;
export const BACK_NINE_DEFAULT_FEE = 25;

// Signature hole
export const SIGNATURE_HOLE_COST = 2000;
export const SIGNATURE_HOLE_DECAY_REDUCTION = 0.4; // 40% less wear
export const SIGNATURE_HOLE_REP_BONUS = 0.05;     // per day when condition > 80

// Buildings
export const BUILDINGS: Record<string, { cost: number; days: number; dailyUpkeep: number; label: string }> = {
  driving_range: { cost: 18000, days: 30, dailyUpkeep: 45, label: 'Driving Range' },
  pro_shop:      { cost: 9000,  days: 15, dailyUpkeep: 25, label: 'Pro Shop' },
  snack_bar:     { cost: 6500,  days: 12, dailyUpkeep: 30, label: 'Snack Bar' },
};

// Staff
export const SUPERINTENDENT_SIGNING_BONUS = 1500;
export const PRO_SIGNING_BONUS = 2000;
export const CANDIDATE_REFRESH_COST = 200;
export const CANDIDATE_AUTO_REFRESH_DAYS = 14;
export const PAYROLL_INTERVAL_DAYS = 7;
export const FIRE_REP_PENALTY = 3; // rep hit for firing skill 70+

// Phase 3 unlock thresholds
export const PHASE3_REP_REQUIRED = 75;
export const PHASE3_CASH_REQUIRED = 80000;
export const PHASE3_BUILDINGS_REQUIRED = 2;
