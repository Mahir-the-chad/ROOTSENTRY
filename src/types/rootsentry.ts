export type CompactionLevel = 'Loose Soil' | 'Medium' | 'Tight Concrete Pit';

export type StressStatus = 'HEALTHY' | 'EARLY WARNING' | 'CRITICAL STRESS';

export type RoleView = 'caretaker' | 'admin';

export interface CityOption {
  id: 'mumbai' | 'delhi' | 'bengaluru' | 'pune';
  name: string;
  region: string;
  latitude: number;
  longitude: number;
}

export interface WeatherState {
  cityId: CityOption['id'];
  cityName: string;
  airTemp: number;
  humidity: number;
  vpd: number;
  source: 'live' | 'fallback' | 'simulated';
  simulatedLabel?: string;
  updatedAt: string;
  isLoading: boolean;
}

/**
 * Clean canonical JSON schema for each Sentinel Micro-Zone persisted in localStorage.
 */
export interface ZoneRecord {
  zoneId: string;
  name: string;
  treeCount: number;
  airTemp: number;
  humidity: number;
  soilTemp: number;
  deepMoisture: number;
  compaction: CompactionLevel;
  stressScore: number;
  lastTreatedAt?: string;
}

export interface StressBreakdown {
  airThirstPts: 0 | 1 | 2;
  moisturePts: 0 | 1 | 2;
  soilHeatPts: 0 | 1 | 2;
  totalScore: number;
  vpd: number;
  status: StressStatus;
  diagnosis: string;
  prescribedCare: string;
  leadTimeNote: string;
}

export interface CareLogEntry {
  id: string;
  zoneId: string;
  zoneName: string;
  treeCount: number;
  timestamp: string;
  note: string;
  photoDataUrl?: string;
  beforeMoisture: number;
  afterMoisture: number;
  beforeSoilTemp: number;
  afterSoilTemp: number;
  beforeScore: number;
  afterScore: number;
  waterAppliedLiters: number;
}

export interface DayTrendPoint {
  dayLabel: string;
  dateLabel: string;
  zoneAScore: number;
  zoneCScore: number;
  zoneASoilTemp: number;
  zoneAMoisture: number;
  zoneCSoilTemp: number;
  zoneCMoisture: number;
  isToday?: boolean;
}
