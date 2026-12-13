import React from 'react';
import { WeatherState } from '../types/rootsentry';
import { calculateAirThirstPoints, formatShortTimestamp } from '../utils/stressEngine';
import { RefreshIcon } from './Icons';

interface WeatherStripProps {
  weather: WeatherState;
  onRefreshLive: () => void;
}

export const WeatherStrip: React.FC<WeatherStripProps> = ({ weather, onRefreshLive }) => {
  const air = calculateAirThirstPoints(weather.airTemp, weather.humidity);

  const airPointsColor =
    air.pts === 2
      ? 'text-red-700'
      : air.pts === 1
      ? 'text-amber-700'
      : 'text-emerald-700';

  return (
    <section
      aria-label="Live Weather and Air Thirst Engine"
      className="bg-white border border-slate-200 rounded-xl px-4 py-4 sm:px-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        {/* Left: Context & Source */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h2 className="font-display text-sm font-bold text-slate-900">
              Air Thirst Engine
            </h2>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="text-sm text-slate-600">{weather.cityName}</span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="text-xs text-slate-500">
              {weather.isLoading
                ? 'Syncing Open-Meteo...'
                : weather.source === 'live'
                ? `Open-Meteo live · ${formatShortTimestamp(weather.updatedAt)}`
                : weather.source === 'simulated'
                ? `Simulated preset (${weather.simulatedLabel ?? 'Custom'})`
                : 'Offline fallback active (34°C, 42% RH)'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Vapor Pressure Deficit (VPD) measures atmospheric moisture pull on young urban canopies and adds 0 to +2 points to every zone.
          </p>
        </div>

        {/* Right: Tabular Atmospheric Readouts + Action */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-3 border-t border-slate-100 lg:pt-0 lg:border-t-0">
          <div>
            <div className="text-xs text-slate-500">Air Temp</div>
            <div className="font-mono-data text-lg font-semibold text-slate-900">
              {weather.isLoading ? '—' : `${weather.airTemp}°C`}
            </div>
          </div>

          <div className="h-8 w-px bg-slate-200 hidden sm:block" aria-hidden="true" />

          <div>
            <div className="text-xs text-slate-500">Humidity</div>
            <div className="font-mono-data text-lg font-semibold text-slate-900">
              {weather.isLoading ? '—' : `${weather.humidity}%`}
            </div>
          </div>

          <div className="h-8 w-px bg-slate-200 hidden sm:block" aria-hidden="true" />

          <div>
            <div className="text-xs text-slate-500">VPD (Air Thirst)</div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono-data text-lg font-semibold text-slate-900">
                {weather.isLoading ? '—' : `${weather.vpd.toFixed(2)} kPa`}
              </span>
              <span className={`font-mono-data text-xs font-semibold ${airPointsColor}`}>
                +{air.pts} {air.pts === 1 ? 'pt' : 'pts'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onRefreshLive}
            disabled={weather.isLoading}
            className="ml-auto lg:ml-2 min-h-[40px] px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            title={
              weather.source === 'simulated'
                ? 'Return to live Open-Meteo weather'
                : 'Refresh live weather'
            }
          >
            <RefreshIcon className={`w-3.5 h-3.5 ${weather.isLoading ? 'animate-spin' : ''}`} />
            <span>{weather.source === 'simulated' ? 'Use Live Weather' : 'Refresh'}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
