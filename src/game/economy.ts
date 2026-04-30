import type { GameState, DayResult, Weather, Course } from './types';
import {
  BASE_DAILY_ROUNDS,
  PRICE_ELASTICITY,
  DOW_MULTIPLIER,
  WEATHER_MULTIPLIER,
  CONDITION_DEMAND_FLOOR,
  REPUTATION_DEMAND_FLOOR,
  MAINTENANCE_COST,
  MAINTENANCE_CONDITION_DELTA,
  WEAR_PER_ROUND,
  FIXED_DAILY_EXPENSE,
  OFFSEASON_DAILY_EXPENSE,
  REP_GAIN_PER_HAPPY_ROUND,
  REP_LOSS_BAD_CONDITION,
  MONTHLY_WEATHER_WEIGHTS,
  SEASON,
} from './constants';

export function isInSeason(date: Date): boolean {
  const m = date.getMonth();
  const d = date.getDate();
  const afterStart = m > SEASON.start.month || (m === SEASON.start.month && d >= SEASON.start.day);
  const beforeEnd  = m < SEASON.end.month   || (m === SEASON.end.month   && d <= SEASON.end.day);
  return afterStart && beforeEnd;
}

export function generateWeather(date: Date): Weather {
  const month = date.getMonth();
  const weights = MONTHLY_WEATHER_WEIGHTS[month] ?? [0.30, 0.30, 0.20, 0.05, 0.15];
  const types: Weather[] = ['sunny', 'cloudy', 'rainy', 'stormy', 'cold'];
  const rand = Math.random();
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

function getActiveCourse(state: GameState): Course {
  return state.courses.find(c => c.id === state.activeCourseId)!;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function simulateDay(state: GameState, weather: Weather): DayResult {
  const course = getActiveCourse(state);
  const date = state.date;
  const inSeason = isInSeason(date);

  const conditionBefore = course.condition;
  const reputationBefore = course.reputation;
  const cashBefore = state.cash;

  const dateStr = date.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  if (!inSeason) {
    const expenses = OFFSEASON_DAILY_EXPENSE;
    // Mild condition recovery off-season (rest)
    const conditionDelta = 0.3;
    const notes: string[] = ['Off-season. Course closed for the winter.'];
    if (conditionDelta > 0) notes.push('The course is recovering during the off-season.');

    return {
      day: state.day,
      date: dateStr,
      weather,
      roundsPlayed: 0,
      revenue: 0,
      expenses,
      net: -expenses,
      conditionBefore,
      conditionAfter: clamp(conditionBefore + conditionDelta, 0, 100),
      reputationBefore,
      reputationAfter: reputationBefore,
      cashBefore,
      cashAfter: cashBefore - expenses,
      conditionChange: conditionDelta,
      reputationChange: 0,
      notes,
    };
  }

  // --- Demand calculation ---
  const priceMultiplier = Math.pow(20 / course.greenFee, PRICE_ELASTICITY);
  const dowMult = DOW_MULTIPLIER[date.getDay()];
  const weatherMult = WEATHER_MULTIPLIER[weather];
  const condMult = CONDITION_DEMAND_FLOOR + (course.condition / 100) * (1 - CONDITION_DEMAND_FLOOR);
  const repMult = REPUTATION_DEMAND_FLOOR + (course.reputation / 100) * (1 - REPUTATION_DEMAND_FLOOR);

  const expectedRounds = BASE_DAILY_ROUNDS * priceMultiplier * dowMult * weatherMult * condMult * repMult;
  const actualRounds = Math.max(0, Math.round(expectedRounds * (0.85 + Math.random() * 0.30)));

  const revenue = actualRounds * course.greenFee;
  const expenses = FIXED_DAILY_EXPENSE + MAINTENANCE_COST[course.maintenanceLevel];

  // --- Condition change ---
  const wear = actualRounds * WEAR_PER_ROUND;
  const conditionDelta = MAINTENANCE_CONDITION_DELTA[course.maintenanceLevel] - wear;
  const newCondition = clamp(conditionBefore + conditionDelta, 0, 100);

  // --- Reputation change ---
  let repDelta = 0;
  if (course.condition < 40) repDelta -= REP_LOSS_BAD_CONDITION;
  if (course.condition > 70 && actualRounds > 0) {
    repDelta += REP_GAIN_PER_HAPPY_ROUND * actualRounds * 0.5;
  }
  const valuePerception = (course.condition / 100) * 50 - course.greenFee;
  if (valuePerception < -15) repDelta -= 0.4;
  // natural regression toward 50 if no rounds
  if (actualRounds === 0 && course.reputation > 50) repDelta -= 0.1;
  const newReputation = clamp(reputationBefore + repDelta, 0, 100);

  // --- Narrative notes ---
  const notes: string[] = [];
  if (weather === 'stormy') notes.push('Storm shut the course down. No golfers today.');
  if (weather === 'rainy' && actualRounds > 0) notes.push('Light rain kept most players away, but a few diehards showed up.');
  if (weather === 'sunny' && actualRounds > 20) notes.push('Beautiful day — golfers loved it out there.');
  if (course.condition < 40) notes.push('Golfers complained about the rough course conditions.');
  if (course.condition > 85) notes.push('Players raved about how pristine the course looked.');
  if (valuePerception < -15) notes.push('Several players felt the green fee was too high for the conditions.');
  if (course.maintenanceLevel === 'none' && conditionBefore < 50) notes.push('Skipping maintenance is taking a toll on the fairways.');
  if (date.getDay() === 0 || date.getDay() === 6) notes.push('Weekend traffic gave a solid boost in rounds.');

  return {
    day: state.day,
    date: dateStr,
    weather,
    roundsPlayed: actualRounds,
    revenue,
    expenses,
    net: revenue - expenses,
    conditionBefore,
    conditionAfter: newCondition,
    reputationBefore,
    reputationAfter: newReputation,
    cashBefore,
    cashAfter: cashBefore + revenue - expenses,
    conditionChange: conditionDelta,
    reputationChange: repDelta,
    notes,
  };
}
