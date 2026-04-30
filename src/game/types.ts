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
}

export interface Building {
  id: string;
  type: BuildingType;
  level: number;
  dailyUpkeep: number;
  builtDay: number;
}

export interface Staff {
  id: string;
  role: StaffRole;
  name: string;
  skill: number; // 0-100
  weeklyWage: number;
  hiredDay: number;
}

export interface Course {
  id: string;
  name: string;
  region: string;
  holes: Hole[];
  buildings: Building[];
  staff: Staff[];
  condition: number;      // 0-100, derived from hole conditions
  prestige: number;       // 0-1000
  reputation: number;     // 0-100, rolling customer satisfaction
  greenFee: number;
  maintenanceLevel: MaintenanceLevel;
}

export interface DayResult {
  day: number;
  date: string;
  weather: Weather;
  roundsPlayed: number;
  revenue: number;
  expenses: number;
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

export interface GameState {
  day: number;
  date: Date;
  cash: number;
  courses: Course[];
  activeCourseId: string;
  history: DayResult[];
  unlocks: {
    phase2: boolean;
    phase3: boolean;
    phase4: boolean;
  };
  settings: {
    autoSave: boolean;
  };
}
