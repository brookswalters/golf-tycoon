export type Season = 'spring' | 'summer' | 'fall' | 'winter';
export type Weather = 'sunny' | 'cloudy' | 'rainy' | 'stormy' | 'cold';
export type MaintenanceLevel = 'none' | 'basic' | 'thorough';
export type CustomerArchetype = 'local' | 'tourist' | 'senior' | 'junior' | 'serious' | 'member' | 'pro';
export type BuildingType = 'clubhouse' | 'pro_shop' | 'driving_range' | 'snack_bar' | 'restaurant' | 'cart_barn' | 'practice_green' | 'maintenance_shed';
export type StaffRole = 'groundskeeper' | 'superintendent' | 'pro' | 'cart_attendant' | 'cashier' | 'chef' | 'gm';

export interface Hole {
  number: number;
  par: 3 | 4 | 5;
  yardage: number;
  condition: number; // 0-100
  signature: boolean;
  constructionCompletesOnDay?: number; // undefined = built, set = under construction
}

export interface Building {
  id: string;
  type: BuildingType;
  level: number;
  dailyUpkeep: number;
  builtDay: number;
  completesOnDay?: number; // undefined = complete, set = under construction
}

export interface Staff {
  id: string;
  role: StaffRole;
  name: string;
  skill: number; // 0-100
  weeklyWage: number;
  hiredDay: number;
  raisedOnDay?: number;
  lockedUntilDay?: number; // raised staff are retained until this day
}

export interface Course {
  id: string;
  name: string;
  region: string;
  holes: Hole[];
  buildings: Building[];
  staff: Staff[];
  condition: number;     // derived: avg of hole conditions
  prestige: number;      // 0-1000
  reputation: number;    // 0-100
  greenFee: number;
  backNineFee: number;   // separate back-9 rate (active after 18-hole expansion)
  maintenanceLevel: MaintenanceLevel;
  has18Holes: boolean;   // true once back 9 is fully open
}

export interface ArchetypeBreakdown {
  local: number;
  senior: number;
  junior: number;
  serious: number;
  tourist: number;
}

export interface DayResult {
  day: number;
  date: string;
  weather: Weather;
  roundsPlayed: number;
  archetypeBreakdown: ArchetypeBreakdown;
  revenue: number;
  greenFeeRevenue: number;
  buildingRevenue: number;
  lessonsRevenue: number;
  rangeRevenue: number;
  expenses: number;
  payrollDeducted: number;
  net: number;
  conditionBefore: number;
  conditionAfter: number;
  reputationBefore: number;
  reputationAfter: number;
  cashBefore: number;
  cashAfter: number;
  conditionChange: number;
  reputationChange: number;
  notes: string[];
}

export interface CandidateStaff {
  id: string;
  role: StaffRole;
  name: string;
  skill: number;
  weeklyWage: number;
  bio: string;
}

export interface GameState {
  day: number;
  date: Date;
  cash: number;
  courses: Course[];
  activeCourseId: string;
  history: DayResult[];
  candidatePool: CandidateStaff[];
  candidatePoolRefreshedDay: number;
  unlocks: {
    phase2: boolean;
    phase3: boolean;
    phase4: boolean;
  };
  settings: {
    autoSave: boolean;
  };
}
