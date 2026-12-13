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

  const airPointsClass =
    air.pts === 2 ? 'rs-pts-high' : air.pts === 1 ? 'rs-pts-mid' : 'rs-pts-low';

  return (
    <section aria-label="Live Weather and Air Thirst Engine" className="rs-weather-card">
      <div className="rs-weather-info">
        <div className="rs-weather-meta-row">
          <h2 className="rs-weather-title">Air Thirst Engine</h2>
          <span className="rs-dot-sep" aria-hidden="true">
            ·
          </span>
          <span className="rs-weather-city">{weather.cityName}</span>
          <span className="rs-dot-sep" aria-hidden="true">
            ·
          </span>
          <span className="rs-weather-source">
            {weather.isLoading
              ? 'Syncing Open-Meteo...'
              : weather.source === 'live'
              ? `Open-Meteo live · ${formatShortTimestamp(weather.updatedAt)}`
              : weather.source === 'simulated'
              ? `Simulated preset (${weather.simulatedLabel ?? 'Custom'})`
              : 'Offline fallback active (34°C, 42% RH)'}
          </span>
        </div>
        <p className="rs-weather-desc">
          Vapor Pressure Deficit (VPD) measures atmospheric moisture pull on young urban canopies and adds 0 to +2 points to every zone.
        </p>
      </div>

      <div className="rs-weather-metrics">
        <div className="rs-metric-block">
          <span className="rs-metric-label">Air Temp</span>
          <span className="rs-metric-value">
            {weather.isLoading ? '—' : `${weather.airTemp}°C`}
          </span>
        </div>

        <div className="rs-metric-divider" aria-hidden="true" />

        <div className="rs-metric-block">
          <span className="rs-metric-label">Humidity</span>
          <span className="rs-metric-value">
            {weather.isLoading ? '—' : `${weather.humidity}%`}
          </span>
        </div>

        <div className="rs-metric-divider" aria-hidden="true" />

        <div className="rs-metric-block">
          <span className="rs-metric-label">VPD (Air Thirst)</span>
          <div className="rs-metric-value-row">
            <span className="rs-metric-value">
              {weather.isLoading ? '—' : `${weather.vpd.toFixed(2)} kPa`}
            </span>
            <span className={`rs-pts-tag ${airPointsClass}`}>
              +{air.pts} {air.pts === 1 ? 'pt' : 'pts'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onRefreshLive}
          disabled={weather.isLoading}
          className="rs-btn rs-btn-secondary rs-btn-compact"
          title={
            weather.source === 'simulated'
              ? 'Return to live Open-Meteo weather'
              : 'Refresh live weather'
          }
        >
          <RefreshIcon className={`rs-icon-sm ${weather.isLoading ? 'rs-spin' : ''}`} />
          <span>{weather.source === 'simulated' ? 'Use Live Weather' : 'Refresh'}</span>
        </button>
      </div>
    </section>
  );
};
