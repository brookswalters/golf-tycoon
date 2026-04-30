import type { Building, Course } from './types';
import { BUILDINGS } from './constants';

export function getBuildingRevenue(buildings: Building[], rounds: number, hasPro: boolean, proSkill: number, reputation: number): {
  snackBar: number;
  range: number;
  proShop: number;
  lessons: number;
} {
  const complete = buildings.filter(b => !b.completesOnDay);

  const hasSnackBar   = complete.some(b => b.type === 'snack_bar');
  const hasRange      = complete.some(b => b.type === 'driving_range');
  const hasProShop    = complete.some(b => b.type === 'pro_shop');

  // Snack bar: $1.50 per round
  const snackBar = hasSnackBar ? rounds * 1.5 : 0;

  // Range: 15-40 buckets at $7 each, scales with rep and pro skill
  let range = 0;
  if (hasRange) {
    const repMult = 0.6 + (reputation / 100) * 0.4;
    const proBonus = hasPro ? 1 + (proSkill / 100) * 0.4 : 1.0;
    const buckets = Math.round((15 + Math.random() * 25) * repMult * proBonus);
    range = buckets * 7;
  }

  // Pro shop: requires pro on staff
  let proShop = 0;
  if (hasProShop && hasPro) {
    const proBonus = 0.5 + (proSkill / 100) * 0.5;
    proShop = Math.round((80 + Math.random() * 140) * proBonus);
  }

  // Lessons: requires pro (no building needed)
  let lessons = 0;
  if (hasPro) {
    const skillMult = 0.4 + (proSkill / 100) * 0.6;
    const lessonsCount = Math.round((3 + Math.random() * 5) * skillMult);
    const lessonFee = 40 + Math.round((proSkill / 90) * 40); // $40-$80
    lessons = lessonsCount * lessonFee;
  }

  return { snackBar, range, proShop, lessons };
}

export function getBuildingDailyUpkeep(buildings: Building[]): number {
  return buildings
    .filter(b => !b.completesOnDay)
    .reduce((sum, b) => sum + b.dailyUpkeep, 0);
}

export function hasCompleteBuilding(course: Course, type: string): boolean {
  return course.buildings.some(b => b.type === type && !b.completesOnDay);
}

export function canBuildType(course: Course, type: string): boolean {
  return !course.buildings.some(b => b.type === type);
}

export function startConstruction(course: Course, type: keyof typeof BUILDINGS, currentDay: number): { updatedCourse: Course; cost: number } {
  const def = BUILDINGS[type];
  if (!def) throw new Error(`Unknown building type: ${type}`);

  const newBuilding: Building = {
    id: `${type}-${Date.now()}`,
    type: type as Building['type'],
    level: 1,
    dailyUpkeep: def.dailyUpkeep,
    builtDay: currentDay,
    completesOnDay: currentDay + def.days,
  };

  return {
    updatedCourse: { ...course, buildings: [...course.buildings, newBuilding] },
    cost: def.cost,
  };
}

export function completeConstruction(course: Course, currentDay: number): Course {
  const updated = course.buildings.map(b =>
    b.completesOnDay && b.completesOnDay <= currentDay
      ? { ...b, completesOnDay: undefined }
      : b
  );
  return { ...course, buildings: updated };
}
