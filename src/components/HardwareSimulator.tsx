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
    <section aria-label="Hardware Node Simulator" className="rs-sim-card">
      <button
        type="button"
        onClick={onToggleOpen}
        aria-expanded={isOpen}
        className="rs-sim-toggle"
      >
        <div className="rs-sim-toggle-left">
          <span className="rs-sim-icon-box">
            <SlidersIcon className="rs-icon-sm" />
          </span>
          <div>
            <div className="rs-sim-title">Hardware Node Simulator</div>
            <p className="rs-sim-subtitle">
              Adjust subsurface moisture, soil heat, and pit compaction or run instant weather scenarios
            </p>
          </div>
        </div>

        <span className="rs-sim-chevron-wrap">
          <span>{isOpen ? 'Collapse' : 'Open Controls'}</span>
          <ChevronDownIcon className={`rs-icon-sm rs-chevron ${isOpen ? 'is-open' : ''}`} />
        </span>
      </button>

      {isOpen && selectedZone && (
        <div className="rs-sim-body">
          {/* Scenario Preset Buttons + Reset */}
          <div className="rs-sim-toolbar">
            <div>
              <span className="rs-control-group-label">One-Click Field Scenarios</span>
              <div className="rs-btn-row">
                <button
                  type="button"
                  onClick={() => onApplyPreset('cool-morning')}
                  className="rs-btn rs-btn-compact rs-btn-preset-cool"
                >
                  Cool Morning
                </button>
                <button
                  type="button"
                  onClick={() => onApplyPreset('afternoon-heatwave')}
                  className="rs-btn rs-btn-compact rs-btn-preset-heat"
                >
                  Afternoon Heatwave
                </button>
                <button
                  type="button"
                  onClick={() => onApplyPreset('post-watering')}
                  className="rs-btn rs-btn-compact rs-btn-preset-water"
                >
                  Post-Watering Recovery
                </button>
              </div>
            </div>

            <div className="rs-btn-row">
              <button
                type="button"
                onClick={() => setShowSchema((prev) => !prev)}
                className="rs-btn rs-btn-compact rs-btn-ghost"
              >
                {showSchema ? 'Hide JSON' : 'Inspect JSON'}
              </button>
              <button
                type="button"
                onClick={onResetDemo}
                className="rs-btn rs-btn-compact rs-btn-secondary"
              >
                <RefreshIcon className="rs-icon-sm" />
                <span>Reset Demo Data</span>
              </button>
            </div>
          </div>

          {/* Zone Selector Tabs */}
          <div>
            <span className="rs-control-group-label">Select Sentinel Micro-Zone Node</span>
            <div className="rs-sim-zone-tabs">
              {zones.map((z) => {
                const isSelected = z.zoneId === selectedZone.zoneId;
                return (
                  <button
                    key={z.zoneId}
                    type="button"
                    onClick={() => onSelectZone(z.zoneId)}
                    className={`rs-sim-zone-btn ${isSelected ? 'is-selected' : ''}`}
                  >
                    <span className="rs-sim-zone-name">{z.name}</span>
                    <span className="rs-sim-zone-score">{z.stressScore}/6</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Sliders + Compaction Controls */}
          <div className="rs-sim-controls-grid">
            {/* Deep Root Moisture Slider */}
            <div className="rs-slider-block">
              <div className="rs-slider-header">
                <label htmlFor="sim-moisture" className="rs-slider-label">
                  Deep Root Moisture (25 cm)
                </label>
                <span className="rs-slider-value">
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
              <div className="rs-slider-ticks">
                <span>0% (Dry +2)</span>
                <span>25–35% (+1)</span>
                <span>100% (Optimal)</span>
              </div>
            </div>

            {/* Underground Soil Temp Slider */}
            <div className="rs-slider-block">
              <div className="rs-slider-header">
                <label htmlFor="sim-soil-temp" className="rs-slider-label">
                  Underground Soil Temp
                </label>
                <span className="rs-slider-value">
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
              <div className="rs-slider-ticks">
                <span>20°C (Cool)</span>
                <span>29–32°C (+1)</span>
                <span>45°C (Hot +2)</span>
              </div>
            </div>

            {/* Pit Compaction Level */}
            <div className="rs-slider-block">
              <span className="rs-slider-label">Pit Compaction Level</span>
              <div
                role="radiogroup"
                aria-label="Pit compaction level"
                className="rs-segmented"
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
                      className={`rs-segmented-btn ${active ? 'is-active' : ''}`}
                      title={option}
                    >
                      {shortLabel}
                    </button>
                  );
                })}
              </div>
              <p className="rs-helper-text">
                Shapes pit heat-retention diagnosis &amp; prescribed watering method.
              </p>
            </div>
          </div>

          {/* Optional Live JSON Schema Inspector */}
          {showSchema && (
            <div>
              <span className="rs-control-group-label">
                Live Persisted Zone JSON State (localStorage)
              </span>
              <pre className="rs-json-pre">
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
