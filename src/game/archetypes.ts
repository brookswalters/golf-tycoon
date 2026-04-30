import type { Weather } from './types';
import { DOW_MULTIPLIER, WEATHER_MULTIPLIER } from './constants';

export interface ArchetypeConfig {
  weight: number;
  priceTolerance: number;
  weatherSensitivity: number;
  conditionSensitivity: number;
  weekdayBonus: number;
  weekendBonus: number;
  requires18Holes?: boolean;
  seasonalBoost?: string;
}

export const ARCHETYPES: Record<string, ArchetypeConfig> = {
  local: {
    weight: 0.45,
    priceTolerance: 25,
    weatherSensitivity: 0.8,
    conditionSensitivity: 0.6,
    weekdayBonus: 1.0,
    weekendBonus: 1.2,
  },
  senior: {
    weight: 0.20,
    priceTolerance: 18,
    weatherSensitivity: 1.2,
    conditionSensitivity: 0.7,
    weekdayBonus: 1.4,
    weekendBonus: 0.6,
  },
  junior: {
    weight: 0.10,
    priceTolerance: 12,
    weatherSensitivity: 0.5,
    conditionSensitivity: 0.3,
    weekdayBonus: 0.7,
    weekendBonus: 1.5,
  },
  serious: {
    weight: 0.15,
    priceTolerance: 45,
    weatherSensitivity: 0.6,
    conditionSensitivity: 1.5,
    weekdayBonus: 1.0,
    weekendBonus: 1.1,
    requires18Holes: true,
  },
  tourist: {
    weight: 0.10,
    priceTolerance: 35,
    weatherSensitivity: 0.7,
    conditionSensitivity: 1.0,
    weekdayBonus: 1.0,
    weekendBonus: 1.0,
    seasonalBoost: 'summer',
  },
};

interface DemandInput {
  greenFee: number;
  condition: number;
  reputation: number;
  weather: Weather;
  date: Date;
  has18Holes: boolean;
  hasRange: boolean;
  hasPro: boolean;
  baseRounds: number;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export function computeArchetypeDemand(input: DemandInput): Record<string, number> {
  const { greenFee, condition, reputation, weather, date, has18Holes, hasRange, hasPro, baseRounds } = input;
  const dow = date.getDay(); // 0=Sun ... 6=Sat
  const isWeekend = dow === 0 || dow === 6;
  const month = date.getMonth();
  const isSummer = month >= 5 && month <= 7;

  const weatherMult = WEATHER_MULTIPLIER[weather];
  const repMult = 0.6 + (reputation / 100) * 0.4;

  const result: Record<string, number> = {};

  for (const [name, cfg] of Object.entries(ARCHETYPES)) {
    if (cfg.requires18Holes && !has18Holes) {
      // Serious golfers rarely show up without 18 holes — 15% of normal
      result[name] = 0;
      continue;
    }

    // Price sensitivity: above tolerance demand drops off
    const priceRatio = cfg.priceTolerance / Math.max(1, greenFee);
    const priceMult = clamp(Math.pow(priceRatio, 1.2), 0.05, 2.0);

    // Condition sensitivity
    const condBase = 0.4 + (condition / 100) * 0.6;
    const condMult = 1 + (condBase - 0.7) * cfg.conditionSensitivity;

    // Weather sensitivity
    const effectiveWeatherMult = 1 - (1 - weatherMult) * cfg.weatherSensitivity;

    // Day of week
    const dowMult = isWeekend
      ? DOW_MULTIPLIER[dow === 0 ? 6 : dow - 1] * cfg.weekendBonus
      : DOW_MULTIPLIER[dow === 0 ? 6 : dow - 1] * cfg.weekdayBonus;

    // Seasonal boost for tourists
    const seasonMult = cfg.seasonalBoost === 'summer' && isSummer ? 1.4 : 1.0;

    // Range boost: driving range draws more people
    const rangeMult = hasRange ? (name === 'serious' ? 1.2 : 1.1) : 1.0;

    // Pro boost for serious golfers
    const proMult = hasPro && name === 'serious' ? 1.3 : 1.0;

    const archetypeRounds = baseRounds * cfg.weight
      * priceMult
      * clamp(condMult, 0.3, 1.8)
      * clamp(effectiveWeatherMult, 0, 1.2)
      * dowMult
      * repMult
      * seasonMult
      * rangeMult
      * proMult;

    result[name] = archetypeRounds;
  }

  return result;
}
