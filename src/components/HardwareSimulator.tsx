import React, { useState } from 'react';
import { CompactionLevel, ZoneRecord } from '../types/rootsentry';
import { ChevronDownIcon, RefreshIcon, SlidersIcon } from './Icons';

export type SimulatorPresetId = 'cool-morning' | 'afternoon-heatwave' | 'post-watering';

interface HardwareSimulatorProps {
  isOpen: boolean;
  onToggleOpen: () => void;
  zones: ZoneRecord[];
  selectedZoneId: string;
  onSelectZone: (zoneId: string) => void;
  onUpdateZone: (
    zoneId: string,
    patch: Partial<Pick<ZoneRecord, 'deepMoisture' | 'soilTemp' | 'compaction'>>
  ) => void;
  onApplyPreset: (preset: SimulatorPresetId) => void;
  onResetDemo: () => void;
}

const COMPACTION_OPTIONS: CompactionLevel[] = [
  'Loose Soil',
  'Medium',
  'Tight Concrete Pit',
];

export const HardwareSimulator: React.FC<HardwareSimulatorProps> = ({
  isOpen,
  onToggleOpen,
  zones,
  selectedZoneId,
  onSelectZone,
  onUpdateZone,
  onApplyPreset,
  onResetDemo,
}) => {
  const [showSchema, setShowSchema] = useState(false);

  const selectedZone = zones.find((z) => z.zoneId === selectedZoneId) ?? zones[0];

  return (
    <section
      aria-label="Hardware Node Simulator"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      {/* Collapsible Header Button */}
      <button
        type="button"
        onClick={onToggleOpen}
        aria-expanded={isOpen}
        className="w-full min-h-[56px] px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-9 h-9 rounded-lg bg-emerald-50 text-[#15803D] flex items-center justify-center shrink-0">
            <SlidersIcon className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="font-display text-sm sm:text-base font-bold text-slate-900">
              Hardware Node Simulator
            </div>
            <p className="text-xs text-slate-500 truncate">
              Adjust subsurface moisture, soil heat, and pit compaction or run instant weather scenarios
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 shrink-0">
          <span className="hidden sm:inline">{isOpen ? 'Collapse' : 'Open Controls'}</span>
          <ChevronDownIcon
            className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          />
        </span>
      </button>

      {isOpen && selectedZone && (
        <div className="px-4 sm:px-6 pb-6 pt-4 border-t border-slate-200 space-y-6">
          {/* Scenario Preset Buttons + Reset */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-slate-600 mb-2">
                One-Click Field Scenarios
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onApplyPreset('cool-morning')}
                  className="min-h-[40px] px-3.5 py-2 text-xs font-semibold text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Cool Morning
                </button>
                <button
                  type="button"
                  onClick={() => onApplyPreset('afternoon-heatwave')}
                  className="min-h-[40px] px-3.5 py-2 text-xs font-semibold text-red-800 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Afternoon Heatwave
                </button>
                <button
                  type="button"
                  onClick={() => onApplyPreset('post-watering')}
                  className="min-h-[40px] px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200/80 border border-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Post-Watering Recovery
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start md:self-end">
              <button
                type="button"
                onClick={() => setShowSchema((prev) => !prev)}
                className="min-h-[40px] px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                {showSchema ? 'Hide JSON' : 'Inspect JSON'}
              </button>
              <button
                type="button"
                onClick={onResetDemo}
                className="min-h-[40px] px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RefreshIcon className="w-3.5 h-3.5" />
                <span>Reset Demo Data</span>
              </button>
            </div>
          </div>

          {/* Zone Selector Tabs */}
          <div>
            <div className="text-xs font-semibold text-slate-600 mb-2">
              Select Sentinel Micro-Zone Node
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {zones.map((z) => {
                const isSelected = z.zoneId === selectedZone.zoneId;
                return (
                  <button
                    key={z.zoneId}
                    type="button"
                    onClick={() => onSelectZone(z.zoneId)}
                    className={`min-h-[44px] px-3.5 py-2.5 rounded-lg text-left border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'bg-[#15803D] text-white border-[#15803D]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-xs font-semibold truncate">{z.name}</span>
                    <span
                      className={`font-mono-data text-xs font-bold shrink-0 ${
                        isSelected ? 'text-emerald-100' : 'text-slate-500'
                      }`}
                    >
                      {z.stressScore}/6
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Sliders + Compaction Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
            {/* Deep Root Moisture Slider */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="sim-moisture"
                  className="text-sm font-semibold text-slate-800"
                >
                  Deep Root Moisture (25 cm)
                </label>
                <span className="font-mono-data text-sm font-bold text-[#15803D]">
                  {Math.round(selectedZone.deepMoisture)}%
                </span>
              </div>
              <input
                id="sim-moisture"
                type="range"
                min={0}
                max={100}
                step={1}
                value={Math.round(selectedZone.deepMoisture)}
                onChange={(e) =>
                  onUpdateZone(selectedZone.zoneId, {
                    deepMoisture: Number(e.target.value),
                  })
                }
                className="rs-slider"
              />
              <div className="flex justify-between font-mono-data text-[11px] text-slate-500">
                <span>0% (Dry +2)</span>
                <span>25–35% (+1)</span>
                <span>100% (Optimal)</span>
              </div>
            </div>

            {/* Underground Soil Temp Slider */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="sim-soil-temp" className="text-sm font-semibold text-slate-800">
                  Underground Soil Temp
                </label>
                <span className="font-mono-data text-sm font-bold text-[#15803D]">
                  {Math.round(selectedZone.soilTemp)}°C
                </span>
              </div>
              <input
                id="sim-soil-temp"
                type="range"
                min={20}
                max={45}
                step={1}
                value={Math.round(selectedZone.soilTemp)}
                onChange={(e) =>
                  onUpdateZone(selectedZone.zoneId, {
                    soilTemp: Number(e.target.value),
                  })
                }
                className="rs-slider"
              />
              <div className="flex justify-between font-mono-data text-[11px] text-slate-500">
                <span>20°C (Cool)</span>
                <span>29–32°C (+1)</span>
                <span>45°C (Hot +2)</span>
              </div>
            </div>

            {/* Pit Compaction Level */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-800">
                  Pit Compaction Level
                </span>
              </div>
              <div
                role="radiogroup"
                aria-label="Pit compaction level"
                className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg"
              >
                {COMPACTION_OPTIONS.map((option) => {
                  const active = selectedZone.compaction === option;
                  const shortLabel =
                    option === 'Tight Concrete Pit' ? 'Concrete Pit' : option;
                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() =>
                        onUpdateZone(selectedZone.zoneId, { compaction: option })
                      }
                      className={`min-h-[38px] px-2 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap truncate ${
                        active
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                      title={option}
                    >
                      {shortLabel}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-500">
                Shapes pit heat-retention diagnosis & prescribed watering method.
              </p>
            </div>
          </div>

          {/* Optional Live JSON Schema Inspector */}
          {showSchema && (
            <div className="pt-2">
              <div className="text-xs font-semibold text-slate-600 mb-2">
                Live Persisted Zone JSON State (localStorage)
              </div>
              <pre className="font-mono-data text-xs bg-slate-900 text-emerald-100 rounded-lg p-4 overflow-x-auto max-w-full leading-relaxed">
                {JSON.stringify(
                  {
                    zoneId: selectedZone.zoneId,
                    name: selectedZone.name,
                    treeCount: selectedZone.treeCount,
                    airTemp: selectedZone.airTemp,
                    humidity: selectedZone.humidity,
                    soilTemp: selectedZone.soilTemp,
                    deepMoisture: selectedZone.deepMoisture,
                    compaction: selectedZone.compaction,
                    stressScore: selectedZone.stressScore,
                  },
                  null,
                  2
                )}
              </pre>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
