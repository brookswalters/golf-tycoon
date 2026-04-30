import type { CandidateStaff, StaffRole } from './types';

const SUPERINTENDENT_NAMES = [
  'Dale Kowalski', 'Greg Harmon', 'Pete Lundgren', 'Ron Stanski', 'Jim Vella',
  'Mike Brauer', 'Tom Geddes', 'Carl Winslow', 'Dave Noonan', 'Frank Elias',
];
const PRO_NAMES = [
  'Larry Holt', 'Steve Bauer', 'Rick Campos', 'Don Hester', 'Barry Quinn',
  'Chuck Meade', 'Phil Norris', 'Scott Farley', 'Lee Cranston', 'Gary Otten',
];

const SUPER_BIOS = [
  '12 years at municipal courses, cool-season grass specialist.',
  'Former army engineer, runs tight turf programs on a budget.',
  'Self-taught, obsessive about fairway drainage.',
  'Grew up on a farm. Treats the course like a crop.',
  '8 years at a resort course, switched to small clubs for a slower pace.',
  'Certified agronomist, a bit expensive but worth it.',
  'Retired greenskeeper, comes back part-time. Old school.',
  'Young, hungry, learning fast. Reasonably priced.',
  'Handles 36-hole loads solo — efficient worker.',
  'Specialty: recovering degraded courses. Strong reputation.',
];

const PRO_BIOS = [
  'Club champion three years running in the early 2000s.',
  'PGA apprentice who never turned pro. Knows the game cold.',
  'Started as a caddie. Great with beginner and junior golfers.',
  'Former mini-tour player. Serious golfers love him.',
  'Part-time instructor at a local high school. Community favorite.',
  'Runs clinics, leagues, and a popular junior program.',
  'Merchandise hawk. Pro shop revenue goes up when he\'s around.',
  'Low handicap, high energy. Brings in the serious crowd.',
  'Known for short-game clinics. Reputation builder.',
  'Old-school pro. Lessons are simple but effective.',
];

function rng(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateCandidate(role: StaffRole, index: number): CandidateStaff {
  const skill = rng(30, 90);
  const isSuper = role === 'superintendent';
  const names = isSuper ? SUPERINTENDENT_NAMES : PRO_NAMES;
  const bios = isSuper ? SUPER_BIOS : PRO_BIOS;

  // Wage scales with skill: super $850-$1400/wk, pro $700-$1200/wk
  const baseWage = isSuper
    ? Math.round((850 + (skill - 30) * (1400 - 850) / 60) / 50) * 50
    : Math.round((700 + (skill - 30) * (1200 - 700) / 60) / 50) * 50;

  return {
    id: `candidate-${role}-${index}-${Date.now()}`,
    role,
    name: pickRandom(names),
    skill,
    weeklyWage: baseWage,
    bio: pickRandom(bios),
  };
}

export function generateCandidatePool(): CandidateStaff[] {
  const pool: CandidateStaff[] = [];
  for (let i = 0; i < 3; i++) pool.push(generateCandidate('superintendent', i));
  for (let i = 0; i < 3; i++) pool.push(generateCandidate('pro', i));
  return pool;
}

export function computeWeeklyPayroll(staff: import('./types').Staff[]): number {
  return staff.reduce((sum, s) => sum + s.weeklyWage, 0);
}
