import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminImpactView } from './components/AdminImpactView';
import { HardwareSimulator, SimulatorPresetId } from './components/HardwareSimulator';
import { Header } from './components/Header';
import { AlertTriangleIcon, CheckCircleIcon } from './components/Icons';
import { TreatModal } from './components/TreatModal';
import { WeatherStrip } from './components/WeatherStrip';
import { ZoneCard } from './components/ZoneCard';
import {
  CareLogEntry,
  CityOption,
  RoleView,
  WeatherState,
  ZoneRecord,
} from './types/rootsentry';
import {
  calculateVPD,
  CITIES,
  createDefaultCareLog,
  createDefaultZones,
  evaluateZoneStress,
  FALLBACK_WEATHER,
  fetchOpenMeteoWeather,
  loadCareLogFromStorage,
  loadZonesFromStorage,
  saveCareLogToStorage,
  saveZonesToStorage,
  STORAGE_KEYS,
  syncZonesWithWeather,
} from './utils/stressEngine';

function getInitialCityId(): CityOption['id'] {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.CITY);
    if (saved && CITIES.some((c) => c.id === saved)) {
      return saved as CityOption['id'];
    }
  } catch {
    // Ignore storage read issues
  }
  return 'mumbai';
}

export default function App() {
  const [activeRole, setActiveRole] = useState<RoleView>('caretaker');
  const [selectedCityId, setSelectedCityId] = useState<CityOption['id']>(getInitialCityId);

  const [weather, setWeather] = useState<WeatherState>(() => {
    const city = CITIES.find((c) => c.id === getInitialCityId()) ?? CITIES[0];
    return {
      cityId: city.id,
      cityName: city.name,
      airTemp: FALLBACK_WEATHER.airTemp,
      humidity: FALLBACK_WEATHER.humidity,
      vpd: calculateVPD(FALLBACK_WEATHER.airTemp, FALLBACK_WEATHER.humidity),
      source: 'fallback',
      updatedAt: new Date().toISOString(),
      isLoading: true,
    };
  });

  const [zones, setZones] = useState<ZoneRecord[]>(() => {
    const stored = loadZonesFromStorage();
    return stored ?? createDefaultZones(FALLBACK_WEATHER.airTemp, FALLBACK_WEATHER.humidity);
  });

  const [careLog, setCareLog] = useState<CareLogEntry[]>(() => loadCareLogFromStorage());
  const [simulatorOpen, setSimulatorOpen] = useState<boolean>(false);
  const [simulatorZoneId, setSimulatorZoneId] = useState<string>('zone-a');
  const [treatTargetZoneId, setTreatTargetZoneId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Fetch live Open-Meteo weather whenever city changes or on explicit refresh
  const loadLiveWeather = useCallback(async (cityId: CityOption['id']) => {
    const city = CITIES.find((c) => c.id === cityId) ?? CITIES[0];
    setWeather((prev) => ({
      ...prev,
      cityId: city.id,
      cityName: city.name,
      isLoading: true,
    }));

    const fetched = await fetchOpenMeteoWeather(city);
    setWeather(fetched);
    setZones((prev) => {
      const updated = syncZonesWithWeather(prev, fetched.airTemp, fetched.humidity);
      saveZonesToStorage(updated);
      return updated;
    });
  }, []);

  useEffect(() => {
    loadLiveWeather(selectedCityId);
  }, [selectedCityId, loadLiveWeather]);

  const handleCityChange = (cityId: CityOption['id']) => {
    setSelectedCityId(cityId);
    try {
      localStorage.setItem(STORAGE_KEYS.CITY, cityId);
    } catch {
      // Ignore storage write issues
    }
  };

  // Compute full breakdown for each zone
  const evaluatedZones = useMemo(() => {
    return zones.map((zone) => ({
      zone,
      breakdown: evaluateZoneStress(zone, weather.airTemp, weather.humidity),
    }));
  }, [zones, weather.airTemp, weather.humidity]);

  // Caretaker Field View prioritizes zones by highest Stress Score
  const prioritizedZones = useMemo(() => {
    return [...evaluatedZones].sort((a, b) => {
      if (b.breakdown.totalScore !== a.breakdown.totalScore) {
        return b.breakdown.totalScore - a.breakdown.totalScore;
      }
      return a.zone.zoneId.localeCompare(b.zone.zoneId);
    });
  }, [evaluatedZones]);

  const criticalZones = useMemo(
    () => prioritizedZones.filter((item) => item.breakdown.totalScore >= 5),
    [prioritizedZones]
  );

  const activeWarningCount = useMemo(
    () => evaluatedZones.filter((item) => item.breakdown.totalScore >= 3).length,
    [evaluatedZones]
  );

  const handleUpdateZone = (
    zoneId: string,
    patch: Partial<Pick<ZoneRecord, 'deepMoisture' | 'soilTemp' | 'compaction'>>
  ) => {
    setZones((prev) => {
      const next = prev.map((z) => {
        if (z.zoneId !== zoneId) return z;
        const merged: ZoneRecord = {
          ...z,
          ...patch,
          airTemp: weather.airTemp,
          humidity: weather.humidity,
        };
        merged.stressScore = evaluateZoneStress(
          merged,
          weather.airTemp,
          weather.humidity
        ).totalScore;
        return merged;
      });
      saveZonesToStorage(next);
      return next;
    });
  };

  const handleApplyPreset = (preset: SimulatorPresetId) => {
    const city = CITIES.find((c) => c.id === selectedCityId) ?? CITIES[0];

    if (preset === 'cool-morning') {
      const simTemp = 24;
      const simRh = 68;
      setWeather({
        cityId: city.id,
        cityName: city.name,
        airTemp: simTemp,
        humidity: simRh,
        vpd: calculateVPD(simTemp, simRh),
        source: 'simulated',
        simulatedLabel: 'Cool Morning',
        updatedAt: new Date().toISOString(),
        isLoading: false,
      });
      setZones((prev) => {
        const presetValues: Record<string, { deepMoisture: number; soilTemp: number }> = {
          'zone-a': { deepMoisture: 46, soilTemp: 26 },
          'zone-b': { deepMoisture: 54, soilTemp: 24 },
          'zone-c': { deepMoisture: 66, soilTemp: 23 },
        };
        const updated = prev.map((z) => {
          const vals = presetValues[z.zoneId] ?? { deepMoisture: 52, soilTemp: 25 };
          const next = {
            ...z,
            ...vals,
            airTemp: simTemp,
            humidity: simRh,
          };
          return {
            ...next,
            stressScore: evaluateZoneStress(next, simTemp, simRh).totalScore,
          };
        });
        saveZonesToStorage(updated);
        return updated;
      });
      showToast('Applied Cool Morning scenario — all 3 micro-zones are healthy.');
      return;
    }

    if (preset === 'afternoon-heatwave') {
      const simTemp = 37;
      const simRh = 34;
      setWeather({
        cityId: city.id,
        cityName: city.name,
        airTemp: simTemp,
        humidity: simRh,
        vpd: calculateVPD(simTemp, simRh),
        source: 'simulated',
        simulatedLabel: 'Afternoon Heatwave',
        updatedAt: new Date().toISOString(),
        isLoading: false,
      });
      setZones((prev) => {
        const presetValues: Record<string, { deepMoisture: number; soilTemp: number }> = {
          'zone-a': { deepMoisture: 18, soilTemp: 38 },
          'zone-b': { deepMoisture: 24, soilTemp: 34 },
          'zone-c': { deepMoisture: 42, soilTemp: 28 },
        };
        const updated = prev.map((z) => {
          const vals = presetValues[z.zoneId] ?? { deepMoisture: 22, soilTemp: 35 };
          const next = {
            ...z,
            ...vals,
            airTemp: simTemp,
            humidity: simRh,
          };
          return {
            ...next,
            stressScore: evaluateZoneStress(next, simTemp, simRh).totalScore,
          };
        });
        saveZonesToStorage(updated);
        return updated;
      });
      showToast('Afternoon Heatwave active — critical root stress flagged in exposed zones.');
      return;
    }

    // Post-Watering Recovery
    setZones((prev) => {
      const updated = prev.map((z) => {
        const nextMoisture = Math.min(100, Math.max(54, Math.round(z.deepMoisture + 28)));
        const nextSoilTemp = Math.max(22, Math.min(28, Math.round(z.soilTemp - 4)));
        const next = {
          ...z,
          deepMoisture: nextMoisture,
          soilTemp: nextSoilTemp,
          airTemp: weather.airTemp,
          humidity: weather.humidity,
        };
        return {
          ...next,
          stressScore: evaluateZoneStress(next, weather.airTemp, weather.humidity).totalScore,
        };
      });
      saveZonesToStorage(updated);
      return updated;
    });
    showToast('Post-Watering Recovery applied — subsurface moisture restored and root zones cooled.');
  };

  const handleConfirmTreatment = (zoneId: string, note: string, photoDataUrl?: string) => {
    const target = zones.find((z) => z.zoneId === zoneId);
    if (!target) return;

    const beforeBreakdown = evaluateZoneStress(target, weather.airTemp, weather.humidity);
    const afterMoisture = Math.min(100, Math.round(target.deepMoisture + 25));
    const afterSoilTemp = Math.max(20, Math.round(target.soilTemp - 3));
    const timestamp = new Date().toISOString();

    const updatedTarget: ZoneRecord = {
      ...target,
      deepMoisture: afterMoisture,
      soilTemp: afterSoilTemp,
      airTemp: weather.airTemp,
      humidity: weather.humidity,
      lastTreatedAt: timestamp,
    };
    const afterBreakdown = evaluateZoneStress(
      updatedTarget,
      weather.airTemp,
      weather.humidity
    );
    updatedTarget.stressScore = afterBreakdown.totalScore;

    setZones((prev) => {
      const next = prev.map((z) => (z.zoneId === zoneId ? updatedTarget : z));
      saveZonesToStorage(next);
      return next;
    });

    const newEntry: CareLogEntry = {
      id: `care-${Date.now()}`,
      zoneId: target.zoneId,
      zoneName: target.name,
      treeCount: target.treeCount,
      timestamp,
      note,
      photoDataUrl,
      beforeMoisture: Math.round(target.deepMoisture),
      afterMoisture,
      beforeSoilTemp: Math.round(target.soilTemp),
      afterSoilTemp,
      beforeScore: beforeBreakdown.totalScore,
      afterScore: afterBreakdown.totalScore,
      waterAppliedLiters: target.treeCount * 15,
    };

    setCareLog((prev) => {
      const next = [newEntry, ...prev];
      saveCareLogToStorage(next);
      return next;
    });

    setTreatTargetZoneId(null);
    showToast(
      `Care logged for ${target.name} — moisture +25%, soil -3°C (Stress ${beforeBreakdown.totalScore} → ${afterBreakdown.totalScore}).`
    );
  };

  const handleResetDemo = () => {
    try {
      localStorage.removeItem(STORAGE_KEYS.ZONES);
      localStorage.removeItem(STORAGE_KEYS.CARE_LOG);
      localStorage.removeItem(STORAGE_KEYS.CITY);
    } catch {
      // Ignore storage errors
    }
    const defaultZones = createDefaultZones(
      FALLBACK_WEATHER.airTemp,
      FALLBACK_WEATHER.humidity
    );
    const defaultLog = createDefaultCareLog();
    setZones(defaultZones);
    setCareLog(defaultLog);
    saveZonesToStorage(defaultZones);
    saveCareLogToStorage(defaultLog);
    setSelectedCityId('mumbai');
    setSimulatorZoneId('zone-a');
    loadLiveWeather('mumbai');
    showToast('Demo data reset to initial Mumbai sentinel readings.');
  };

  const handleInspectInSimulator = (zoneId: string) => {
    setSimulatorZoneId(zoneId);
    setSimulatorOpen(true);
    window.setTimeout(() => {
      const el = document.getElementById('hardware-simulator-anchor');
      el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  const treatModalTarget = treatTargetZoneId
    ? evaluatedZones.find((item) => item.zone.zoneId === treatTargetZoneId) ?? null
    : null;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      <Header
        activeRole={activeRole}
        onRoleChange={setActiveRole}
        selectedCityId={selectedCityId}
        onCityChange={handleCityChange}
        criticalCount={criticalZones.length}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Critical Stress Alert Banner (triggers immediately when any zone hits 5+ pts) */}
        {criticalZones.length > 0 && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 rounded-xl px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3 min-w-0">
              <span className="text-red-700 mt-0.5 shrink-0">
                <AlertTriangleIcon className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="font-display text-sm font-bold text-red-900">
                  Critical Subsurface Stress Detected in {criticalZones.length}{' '}
                  {criticalZones.length === 1 ? 'Zone' : 'Zones'} (Score 5–6/6)
                </div>
                <p className="text-xs sm:text-sm text-red-800 mt-0.5 leading-relaxed">
                  {criticalZones.map((item) => item.zone.name).join(' & ')} — flagging invisible
                  root &amp; heat stress 5–7 days before visible leaf wilting.
                </p>
              </div>
            </div>

            {activeRole === 'caretaker' ? (
              <button
                type="button"
                onClick={() => setTreatTargetZoneId(criticalZones[0].zone.zoneId)}
                className="self-start sm:self-center min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Treat {criticalZones[0].zone.zoneId === 'zone-a' ? 'Zone A' : criticalZones[0].zone.zoneId === 'zone-b' ? 'Zone B' : 'Zone C'} Now
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveRole('caretaker')}
                className="self-start sm:self-center min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Caretaker View
              </button>
            )}
          </div>
        )}

        {/* Confirmation Toast */}
        {toastMessage && (
          <div
            role="status"
            className="bg-emerald-900 text-emerald-50 rounded-xl px-4 py-3 text-sm font-medium flex items-center gap-2.5"
          >
            <CheckCircleIcon className="w-4 h-4 text-emerald-300 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Live Weather & Air Thirst Strip (Visible in both views for transparent stress attribution) */}
        <WeatherStrip
          weather={weather}
          onRefreshLive={() => loadLiveWeather(selectedCityId)}
        />

        {activeRole === 'caretaker' ? (
          <>
            {/* Caretaker Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  Sentinel Micro-Zones
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  37 young urban trees ordered by highest Tree Stress Index ·{' '}
                  <span className="font-medium text-slate-800">
                    {activeWarningCount} active {activeWarningCount === 1 ? 'warning' : 'warnings'}
                  </span>
                </p>
              </div>
              <div className="font-mono-data text-xs text-slate-500">
                Scale: 0–2 Healthy · 3–4 Warning · 5–6 Critical
              </div>
            </div>

            {/* 3 Sentinel Micro-Zone Cards (Prioritized by Stress Score) */}
            <section aria-label="Sentinel Micro-Zone Status Cards" className="rootsentry-zone-grid">
              {prioritizedZones.map(({ zone, breakdown }, idx) => (
                <ZoneCard
                  key={zone.zoneId}
                  zone={zone}
                  breakdown={breakdown}
                  priorityRank={idx + 1}
                  onOpenTreatModal={(z) => setTreatTargetZoneId(z.zoneId)}
                  onInspectInSimulator={handleInspectInSimulator}
                />
              ))}
            </section>

            {/* Collapsible Hardware Node Simulator Panel */}
            <div id="hardware-simulator-anchor">
              <HardwareSimulator
                isOpen={simulatorOpen}
                onToggleOpen={() => setSimulatorOpen((prev) => !prev)}
                zones={zones}
                selectedZoneId={simulatorZoneId}
                onSelectZone={setSimulatorZoneId}
                onUpdateZone={handleUpdateZone}
                onApplyPreset={handleApplyPreset}
                onResetDemo={handleResetDemo}
              />
            </div>
          </>
        ) : (
          <AdminImpactView
            zones={zones}
            careLog={careLog}
            onResetDemo={handleResetDemo}
          />
        )}
      </main>

      {/* Quiet Minimal Footer */}
      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>ROOTSENTRY · Early-Warning Urban Tree Stress Monitoring</span>
          <span>Live atmospheric data via Open-Meteo · Local offline-safe storage</span>
        </div>
      </footer>

      {/* Caretaker Treatment & Care Log Modal */}
      <TreatModal
        zone={treatModalTarget?.zone ?? null}
        breakdown={treatModalTarget?.breakdown ?? null}
        onClose={() => setTreatTargetZoneId(null)}
        onConfirmTreatment={handleConfirmTreatment}
      />
    </div>
  );
}
