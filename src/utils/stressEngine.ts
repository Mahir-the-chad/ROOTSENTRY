import {
  CareLogEntry,
  CityOption,
  CompactionLevel,
  DayTrendPoint,
  StressBreakdown,
  StressStatus,
  WeatherState,
  ZoneRecord,
} from '../types/rootsentry';

export const CITIES: CityOption[] = [
  { id: 'mumbai', name: 'Mumbai', region: 'Maharashtra', latitude: 19.08, longitude: 72.84 },
  { id: 'delhi', name: 'Delhi', region: 'NCR', latitude: 28.61, longitude: 77.21 },
  { id: 'bengaluru', name: 'Bengaluru', region: 'Karnataka', latitude: 12.97, longitude: 77.59 },
  { id: 'pune', name: 'Pune', region: 'Maharashtra', latitude: 18.52, longitude: 73.86 },
];

export const FALLBACK_WEATHER = {
  airTemp: 34,
  humidity: 42,
};

export const STORAGE_KEYS = {
  ZONES: 'rootsentry_zones_v1',
  CARE_LOG: 'rootsentry_care_log_v1',
  CITY: 'rootsentry_city_v1',
};

export const ZONE_METADATA: Record<
  string,
  { shortCode: string; microHabitat: string; depthCm: number }
> = {
  'zone-a': {
    shortCode: 'Node A-01',
    microHabitat: 'Compacted roadside concrete pits · High heat retention',
    depthCm: 25,
  },
  'zone-b': {
    shortCode: 'Node B-02',
    microHabitat: 'Paved perimeter walkway · Medium afternoon sun',
    depthCm: 25,
  },
  'zone-c': {
    shortCode: 'Node C-03',
    microHabitat: 'Loose garden soil · Cool canopy shade',
    depthCm: 25,
  },
};

/**
 * Calculates Vapor Pressure Deficit (VPD) in kPa using the Tetens equation.
 */
export function calculateVPD(airTempC: number, relativeHumidity: number): number {
  const clampedRh = Math.min(100, Math.max(5, relativeHumidity));
  const svp = 0.6108 * Math.exp((17.27 * airTempC) / (airTempC + 237.3));
  const avp = svp * (clampedRh / 100);
  return Math.max(0, Number((svp - avp).toFixed(2)));
}

/**
 * Air Thirst contributes 0 to +2 points to every zone's Tree Stress Index.
 */
export function calculateAirThirstPoints(airTemp: number, humidity: number): {
  pts: 0 | 1 | 2;
  vpd: number;
  label: string;
} {
  const vpd = calculateVPD(airTemp, humidity);
  if ((airTemp > 33 && humidity < 45) || vpd > 2.2) {
    return { pts: 2, vpd, label: 'High Air Thirst' };
  }
  if ((airTemp >= 28 && humidity < 62) || vpd >= 1.35) {
    return { pts: 1, vpd, label: 'Moderate Air Thirst' };
  }
  return { pts: 0, vpd, label: 'Low Air Thirst' };
}

/**
 * Full 0–6 Tree Stress Index calculation + human-readable Compound Diagnosis & Prescribed Care.
 */
export function evaluateZoneStress(
  zone: Pick<ZoneRecord, 'deepMoisture' | 'soilTemp' | 'compaction' | 'treeCount'>,
  airTemp: number,
  humidity: number
): StressBreakdown {
  const air = calculateAirThirstPoints(airTemp, humidity);

  const moisturePts: 0 | 1 | 2 =
    zone.deepMoisture < 25 ? 2 : zone.deepMoisture <= 35 ? 1 : 0;

  const soilHeatPts: 0 | 1 | 2 =
    zone.soilTemp > 32 ? 2 : zone.soilTemp >= 29 ? 1 : 0;

  const totalScore = Math.min(6, air.pts + moisturePts + soilHeatPts);

  let status: StressStatus = 'HEALTHY';
  if (totalScore >= 5) {
    status = 'CRITICAL STRESS';
  } else if (totalScore >= 3) {
    status = 'EARLY WARNING';
  }

  // Build Compound Diagnosis from active triggers
  const triggers: string[] = [];
  if (soilHeatPts === 2) {
    const surfacePrefix =
      zone.compaction === 'Tight Concrete Pit' ? 'Concrete soil heat' : 'High subsurface soil heat';
    triggers.push(`${surfacePrefix} (${Math.round(zone.soilTemp)}°C)`);
  } else if (soilHeatPts === 1) {
    triggers.push(`warming root-zone soil (${Math.round(zone.soilTemp)}°C)`);
  }

  if (moisturePts === 2) {
    triggers.push(`low deep moisture (${Math.round(zone.deepMoisture)}%)`);
  } else if (moisturePts === 1) {
    triggers.push(`declining deep moisture (${Math.round(zone.deepMoisture)}%)`);
  }

  if (air.pts === 2) {
    triggers.push(`high air thirst (VPD ${air.vpd.toFixed(2)} kPa)`);
  } else if (air.pts === 1) {
    triggers.push(`moderate air thirst (VPD ${air.vpd.toFixed(2)} kPa)`);
  }

  let diagnosis = '';
  if (triggers.length === 0) {
    diagnosis = `Cool root zone (${Math.round(zone.soilTemp)}°C), strong deep moisture (${Math.round(
      zone.deepMoisture
    )}%), and gentle air demand keep saplings well hydrated.`;
  } else if (status === 'HEALTHY') {
    const capitalized = triggers[0].charAt(0).toUpperCase() + triggers[0].slice(1);
    diagnosis = `${capitalized} detected, buffered by healthy subsurface reserves (${Math.round(
      zone.deepMoisture
    )}% moisture).`;
  } else {
    const joined = triggers.join(' + ');
    diagnosis = joined.charAt(0).toUpperCase() + joined.slice(1);
    if (zone.compaction === 'Tight Concrete Pit' && status === 'CRITICAL STRESS') {
      diagnosis += ' — trapped pit heat accelerating root dehydration.';
    }
  }

  // Prescribed care tailored to severity and pit compaction
  let prescribedCare = '';
  let leadTimeNote = 'Routine monitoring active — no intervention required.';

  if (status === 'CRITICAL STRESS') {
    leadTimeNote =
      'Flags invisible subsurface root & heat stress 5–7 days before visible leaf wilting.';
    if (zone.compaction === 'Tight Concrete Pit') {
      prescribedCare = `Apply 15L slow deep-root watering per pit (${zone.treeCount * 15}L zone total) + add 5 cm dry leaf mulch to insulate concrete collar.`;
    } else if (zone.compaction === 'Medium') {
      prescribedCare = `Apply 15L slow deep-root soak per tree (${zone.treeCount * 15}L total) before dusk + loosen top 4 cm crust around root ring.`;
    } else {
      prescribedCare = `Apply 12L deep root-zone watering per tree (${zone.treeCount * 12}L total) + replenish organic mulch ring.`;
    }
  } else if (status === 'EARLY WARNING') {
    leadTimeNote = 'Early subsurface drying detected 3–5 days ahead of canopy stress.';
    if (zone.compaction === 'Tight Concrete Pit') {
      prescribedCare = `Schedule 10L slow drip watering per pit (${zone.treeCount * 10}L total) early morning + top up dry leaf mulch.`;
    } else {
      prescribedCare = `Schedule 10L deep-root watering per tree (${zone.treeCount * 10}L total) within 24 hours; verify basin drainage.`;
    }
  } else {
    const savedLiters = zone.treeCount * 15;
    prescribedCare = `Skip watering today — deep root moisture is sufficient. Saves ~${savedLiters}L of water across ${zone.treeCount} trees.`;
  }

  return {
    airThirstPts: air.pts,
    moisturePts,
    soilHeatPts,
    totalScore,
    vpd: air.vpd,
    status,
    diagnosis,
    prescribedCare,
    leadTimeNote,
  };
}

export function createDefaultZones(
  airTemp = FALLBACK_WEATHER.airTemp,
  humidity = FALLBACK_WEATHER.humidity
): ZoneRecord[] {
  const base: Omit<ZoneRecord, 'stressScore'>[] = [
    {
      zoneId: 'zone-a',
      name: 'Zone A — Main Gate Concrete Strip',
      treeCount: 12,
      airTemp,
      humidity,
      soilTemp: 34,
      deepMoisture: 22,
      compaction: 'Tight Concrete Pit',
    },
    {
      zoneId: 'zone-b',
      name: 'Zone B — Campus Perimeter Walkway',
      treeCount: 15,
      airTemp,
      humidity,
      soilTemp: 30,
      deepMoisture: 34,
      compaction: 'Medium',
    },
    {
      zoneId: 'zone-c',
      name: 'Zone C — Shaded Garden Bed',
      treeCount: 10,
      airTemp,
      humidity,
      soilTemp: 26,
      deepMoisture: 52,
      compaction: 'Loose Soil',
    },
  ];

  return base.map((z) => ({
    ...z,
    stressScore: evaluateZoneStress(z, airTemp, humidity).totalScore,
  }));
}

export function syncZonesWithWeather(
  zones: ZoneRecord[],
  airTemp: number,
  humidity: number
): ZoneRecord[] {
  return zones.map((z) => {
    const next = { ...z, airTemp, humidity };
    return {
      ...next,
      stressScore: evaluateZoneStress(next, airTemp, humidity).totalScore,
    };
  });
}

export function createDefaultCareLog(): CareLogEntry[] {
  const now = Date.now();
  const twoDaysAgo = new Date(now - 46 * 60 * 60 * 1000).toISOString();
  const fiveDaysAgo = new Date(now - 118 * 60 * 60 * 1000).toISOString();

  return [
    {
      id: 'seed-log-1',
      zoneId: 'zone-a',
      zoneName: 'Zone A — Main Gate Concrete Strip',
      treeCount: 12,
      timestamp: twoDaysAgo,
      note: 'Applied 15L slow deep-root soak per concrete pit and packed dry neem leaf mulch around collars.',
      beforeMoisture: 20,
      afterMoisture: 45,
      beforeSoilTemp: 35,
      afterSoilTemp: 32,
      beforeScore: 6,
      afterScore: 2,
      waterAppliedLiters: 180,
    },
    {
      id: 'seed-log-2',
      zoneId: 'zone-b',
      zoneName: 'Zone B — Campus Perimeter Walkway',
      treeCount: 15,
      timestamp: fiveDaysAgo,
      note: 'Evening basin watering (10L/tree) along east walkway after heat spike; cleared compacted gravel.',
      beforeMoisture: 26,
      afterMoisture: 51,
      beforeSoilTemp: 31,
      afterSoilTemp: 28,
      beforeScore: 4,
      afterScore: 1,
      waterAppliedLiters: 150,
    },
  ];
}

/**
 * Fetches live temperature and relative humidity from Open-Meteo (free, no API key).
 * Falls back cleanly to 34°C / 42% RH on error or timeout.
 */
export async function fetchOpenMeteoWeather(city: CityOption): Promise<WeatherState> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 7000);

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m,relative_humidity_2m&timezone=auto`;
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`Open-Meteo HTTP ${response.status}`);
    }
    const data = await response.json();
    const temp = Number(data?.current?.temperature_2m);
    const rh = Number(data?.current?.relative_humidity_2m);

    if (!Number.isFinite(temp) || !Number.isFinite(rh)) {
      throw new Error('Incomplete Open-Meteo current readings');
    }

    const airTemp = Number(temp.toFixed(1));
    const humidity = Math.round(rh);
    const vpd = calculateVPD(airTemp, humidity);

    return {
      cityId: city.id,
      cityName: city.name,
      airTemp,
      humidity,
      vpd,
      source: 'live',
      updatedAt: new Date().toISOString(),
      isLoading: false,
    };
  } catch {
    const airTemp = FALLBACK_WEATHER.airTemp;
    const humidity = FALLBACK_WEATHER.humidity;
    return {
      cityId: city.id,
      cityName: city.name,
      airTemp,
      humidity,
      vpd: calculateVPD(airTemp, humidity),
      source: 'fallback',
      updatedAt: new Date().toISOString(),
      isLoading: false,
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

/**
 * Pre-loaded realistic 7-day trend comparing Concrete-Pit Trees (Zone A) vs. Garden-Bed Trees (Zone C).
 * Day 7 dynamically mirrors the current live dashboard score for both zones.
 */
export function buildSevenDayTrend(zoneA: ZoneRecord, zoneC: ZoneRecord): DayTrendPoint[] {
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];

  const historical = [
    { aScore: 3, cScore: 1, aSoil: 30, aMoist: 34, cSoil: 25, cMoist: 56 },
    { aScore: 4, cScore: 1, aSoil: 32, aMoist: 29, cSoil: 26, cMoist: 54 },
    { aScore: 5, cScore: 2, aSoil: 34, aMoist: 23, cSoil: 27, cMoist: 50 },
    { aScore: 6, cScore: 2, aSoil: 36, aMoist: 19, cSoil: 27, cMoist: 48 },
    { aScore: 3, cScore: 1, aSoil: 31, aMoist: 44, cSoil: 26, cMoist: 55 }, // post-watering dip
    { aScore: 4, cScore: 1, aSoil: 33, aMoist: 31, cSoil: 26, cMoist: 53 },
  ];

  const today = new Date();
  const points: DayTrendPoint[] = historical.map((item, idx) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - idx));
    return {
      dayLabel: dayNames[d.getDay()],
      dateLabel: `${monthNames[d.getMonth()]} ${d.getDate()}`,
      zoneAScore: item.aScore,
      zoneCScore: item.cScore,
      zoneASoilTemp: item.aSoil,
      zoneAMoisture: item.aMoist,
      zoneCSoilTemp: item.cSoil,
      zoneCMoisture: item.cMoist,
    };
  });

  points.push({
    dayLabel: 'Today',
    dateLabel: `${monthNames[today.getMonth()]} ${today.getDate()}`,
    zoneAScore: zoneA.stressScore,
    zoneCScore: zoneC.stressScore,
    zoneASoilTemp: Math.round(zoneA.soilTemp),
    zoneAMoisture: Math.round(zoneA.deepMoisture),
    zoneCSoilTemp: Math.round(zoneC.soilTemp),
    zoneCMoisture: Math.round(zoneC.deepMoisture),
    isToday: true,
  });

  return points;
}

/**
 * Compresses an uploaded image via HTML5 Canvas so it safely persists inside localStorage.
 */
export function compressImageToDataUrl(
  file: File,
  maxWidth = 640,
  quality = 0.62
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected photo.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas compression is unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        try {
          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(dataUrl);
        } catch {
          reject(new Error('Failed to encode compressed image.'));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function loadZonesFromStorage(): ZoneRecord[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ZONES);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length !== 3) return null;
    const validCompactions: CompactionLevel[] = ['Loose Soil', 'Medium', 'Tight Concrete Pit'];
    const valid = parsed.every(
      (z) =>
        typeof z.zoneId === 'string' &&
        typeof z.name === 'string' &&
        typeof z.treeCount === 'number' &&
        typeof z.deepMoisture === 'number' &&
        typeof z.soilTemp === 'number' &&
        validCompactions.includes(z.compaction)
    );
    return valid ? (parsed as ZoneRecord[]) : null;
  } catch {
    return null;
  }
}

export function saveZonesToStorage(zones: ZoneRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ZONES, JSON.stringify(zones));
  } catch {
    // Ignore storage quota issues safely
  }
}

export function loadCareLogFromStorage(): CareLogEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CARE_LOG);
    if (!raw) return createDefaultCareLog();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return createDefaultCareLog();
    return parsed as CareLogEntry[];
  } catch {
    return createDefaultCareLog();
  }
}

export function saveCareLogToStorage(entries: CareLogEntry[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEYS.CARE_LOG, JSON.stringify(entries));
    return true;
  } catch {
    // If localStorage is full because of photos, strip oldest photos and retry
    try {
      const trimmed = entries.map((entry, idx) =>
        idx > 2 ? { ...entry, photoDataUrl: undefined } : entry
      );
      localStorage.setItem(STORAGE_KEYS.CARE_LOG, JSON.stringify(trimmed));
      return true;
    } catch {
      return false;
    }
  }
}

export function formatShortTimestamp(iso: string): string {
  try {
    const date = new Date(iso);
    return date.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}
