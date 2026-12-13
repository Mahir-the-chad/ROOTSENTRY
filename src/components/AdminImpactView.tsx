import React, { useMemo, useState } from 'react';
import { CareLogEntry, ZoneRecord } from '../types/rootsentry';
import { buildSevenDayTrend, formatShortTimestamp } from '../utils/stressEngine';
import { CloseIcon, RefreshIcon } from './Icons';

interface AdminImpactViewProps {
  zones: ZoneRecord[];
  careLog: CareLogEntry[];
  onResetDemo: () => void;
}

export const AdminImpactView: React.FC<AdminImpactViewProps> = ({
  zones,
  careLog,
  onResetDemo,
}) => {
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(6);
  const [lightboxPhoto, setLightboxPhoto] = useState<{ src: string; caption: string } | null>(null);

  const zoneA = zones.find((z) => z.zoneId === 'zone-a') ?? zones[0];
  const zoneC = zones.find((z) => z.zoneId === 'zone-c') ?? zones[2] ?? zones[0];

  const trendData = useMemo(() => buildSevenDayTrend(zoneA, zoneC), [zoneA, zoneC]);
  const activeDay = trendData[selectedDayIndex] ?? trendData[trendData.length - 1];

  const totalTrees = zones.reduce((sum, z) => sum + z.treeCount, 0);
  const activeAlertZones = zones.filter((z) => z.stressScore >= 3).length;
  const historicalEarlyAlerts = trendData.slice(0, 6).filter((d) => d.zoneAScore >= 3).length + 2;
  const earlyAlertsTriggered = historicalEarlyAlerts + activeAlertZones + careLog.length;

  const healthyTreesToday = zones
    .filter((z) => z.stressScore <= 2)
    .reduce((sum, z) => sum + z.treeCount, 0);
  const estimatedWaterSavedLiters = 1200 + healthyTreesToday * 15;

  // Responsive SVG geometry (scales cleanly via viewBox with max-width: 100%)
  const chartW = 680;
  const chartH = 256;
  const padLeft = 40;
  const padRight = 24;
  const padTop = 22;
  const padBottom = 38;
  const plotW = chartW - padLeft - padRight;
  const plotH = chartH - padTop - padBottom;

  const getX = (index: number) =>
    padLeft + (index / Math.max(1, trendData.length - 1)) * plotW;
  const getY = (score: number) => padTop + ((6 - score) / 6) * plotH;

  const zoneAPoints = trendData.map((d, i) => `${getX(i)},${getY(d.zoneAScore)}`).join(' ');
  const zoneCPoints = trendData.map((d, i) => `${getX(i)},${getY(d.zoneCScore)}`).join(' ');

  const zoneAArea = `${padLeft},${padTop + plotH} ${zoneAPoints} ${getX(
    trendData.length - 1
  )},${padTop + plotH}`;
  const zoneCArea = `${padLeft},${padTop + plotH} ${zoneCPoints} ${getX(
    trendData.length - 1
  )},${padTop + plotH}`;

  return (
    <div className="rs-admin-stack">
      {/* Top Section Heading + Reset Demo Action */}
      <div className="rs-section-header">
        <div>
          <h1 className="rs-page-title">Campus &amp; Municipal Impact Summary</h1>
          <p className="rs-page-subtitle">
            Sentinel tree coverage, early subsurface stress trends, and verified caretaker interventions.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetDemo}
          className="rs-btn rs-btn-secondary rs-btn-compact"
        >
          <RefreshIcon className="rs-icon-sm" />
          <span>Reset Demo Data</span>
        </button>
      </div>

      {/* 4 Clean KPI Cards */}
      <section aria-label="Key Performance Indicators" className="rs-kpi-grid">
        <div className="rs-kpi-card">
          <span className="rs-kpi-label">Total Trees Protected</span>
          <span className="rs-kpi-value">{totalTrees}</span>
          <span className="rs-kpi-sub">Monitored via 3 Sentinel Micro-Zone hubs</span>
        </div>

        <div className="rs-kpi-card">
          <span className="rs-kpi-label">Early Alerts Triggered</span>
          <span className="rs-kpi-value rs-kpi-value-amber">{earlyAlertsTriggered}</span>
          <span className="rs-kpi-sub">
            {activeAlertZones} active zone{activeAlertZones === 1 ? '' : 's'} flagged today
          </span>
        </div>

        <div className="rs-kpi-card">
          <span className="rs-kpi-label">Avg. Lead Time Before Wilting</span>
          <span className="rs-kpi-value rs-kpi-value-brand">5.5 Days</span>
          <span className="rs-kpi-sub">Subsurface root detection ahead of leaf drop</span>
        </div>

        <div className="rs-kpi-card">
          <span className="rs-kpi-label">Estimated Water Saved</span>
          <span className="rs-kpi-value rs-kpi-value-brand">
            {estimatedWaterSavedLiters.toLocaleString()} L
          </span>
          <span className="rs-kpi-sub">
            By skipping watering on healthy root zones ({healthyTreesToday} trees today)
          </span>
        </div>
      </section>

      {/* 7-Day Stress Trend Comparison Chart (Pure Responsive SVG) */}
      <section aria-label="7-Day Stress Trend Comparison" className="rs-chart-card">
        <div className="rs-chart-header">
          <div>
            <h2 className="rs-chart-title">
              7-Day Stress Trend: Concrete-Pit vs. Garden-Bed Trees
            </h2>
            <p className="rs-chart-subtitle">
              Compares daily 0–6 Tree Stress Index between Zone A (Concrete Strip) and Zone C (Shaded Garden Bed). Tap any day to inspect.
            </p>
          </div>

          <div className="rs-chart-legend">
            <span className="rs-legend-item">
              <span className="rs-legend-swatch rs-swatch-zone-a" />
              Zone A · Concrete Pit
            </span>
            <span className="rs-legend-item">
              <span className="rs-legend-swatch rs-swatch-zone-c" />
              Zone C · Garden Bed
            </span>
          </div>
        </div>

        <div className="rs-chart-svg-wrap">
          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="rs-chart-svg"
            role="img"
            aria-label="7-Day Stress Trend Comparison Chart between Zone A Concrete-Pit Trees and Zone C Garden-Bed Trees"
          >
            {/* Critical Zone Tint (5–6) */}
            <rect
              x={padLeft}
              y={getY(6)}
              width={plotW}
              height={getY(5) - getY(6)}
              fill="#FEF2F2"
            />
            {/* Early Warning Tint (3–5) */}
            <rect
              x={padLeft}
              y={getY(5)}
              width={plotW}
              height={getY(3) - getY(5)}
              fill="#FFFBEB"
            />

            {/* Horizontal Gridlines & Y-Axis Labels */}
            {[0, 1, 2, 3, 4, 5, 6].map((score) => {
              const y = getY(score);
              const isThreshold = score === 5 || score === 3;
              return (
                <g key={score}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={chartW - padRight}
                    y2={y}
                    stroke={
                      score === 5 ? '#FCA5A5' : score === 3 ? '#FCD34D' : '#E2E8F0'
                    }
                    strokeWidth={isThreshold ? 1.25 : 1}
                    strokeDasharray={isThreshold ? '4 4' : undefined}
                  />
                  <text
                    x={padLeft - 12}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="12"
                    fill="#64748B"
                    className="rs-mono"
                  >
                    {score}
                  </text>
                </g>
              );
            })}

            {/* Threshold Annotations */}
            <text
              x={chartW - padRight - 4}
              y={getY(5) - 6}
              textAnchor="end"
              fontSize="11"
              fontWeight="700"
              fill="#B91C1C"
            >
              Critical (5+)
            </text>
            <text
              x={chartW - padRight - 4}
              y={getY(3) - 6}
              textAnchor="end"
              fontSize="11"
              fontWeight="700"
              fill="#B45309"
            >
              Warning (3+)
            </text>

            {/* Selected Day Vertical Focus Line */}
            <line
              x1={getX(selectedDayIndex)}
              y1={padTop}
              x2={getX(selectedDayIndex)}
              y2={padTop + plotH}
              stroke="#94A3B8"
              strokeWidth="1"
              strokeDasharray="3 3"
            />

            {/* Area Fills */}
            <polygon points={zoneAArea} fill="#DC2626" fillOpacity="0.08" />
            <polygon points={zoneCArea} fill="#15803D" fillOpacity="0.08" />

            {/* Zone A Line (Concrete Pit) */}
            <polyline
              fill="none"
              stroke="#DC2626"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={zoneAPoints}
            />

            {/* Zone C Line (Garden Bed) */}
            <polyline
              fill="none"
              stroke="#15803D"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={zoneCPoints}
            />

            {/* Interactive Day Points & X-Axis Labels */}
            {trendData.map((d, idx) => {
              const cx = getX(idx);
              const ya = getY(d.zoneAScore);
              const yc = getY(d.zoneCScore);
              const isSelected = idx === selectedDayIndex;
              return (
                <g
                  key={d.dateLabel}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedDayIndex(idx)}
                  onMouseEnter={() => setSelectedDayIndex(idx)}
                >
                  <rect
                    x={cx - 32}
                    y={padTop}
                    width={64}
                    height={plotH + padBottom}
                    fill="transparent"
                  />
                  <circle
                    cx={cx}
                    cy={ya}
                    r={isSelected ? 6.5 : 4.5}
                    fill="#DC2626"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <circle
                    cx={cx}
                    cy={yc}
                    r={isSelected ? 6.5 : 4.5}
                    fill="#15803D"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <text
                    x={cx}
                    y={chartH - 12}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight={isSelected || d.isToday ? '700' : '500'}
                    fill={isSelected ? '#0F172A' : '#64748B'}
                  >
                    {d.dayLabel}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Day Breakdown */}
        <div className="rs-chart-detail-grid">
          <div>
            <div className="rs-chart-detail-label">Selected Reading</div>
            <div className="rs-chart-detail-date">
              {activeDay.dayLabel} · {activeDay.dateLabel}
              {activeDay.isToday ? ' (Live)' : ''}
            </div>
          </div>

          <div>
            <div className="rs-chart-detail-label rs-chart-detail-label-a">
              Zone A · Concrete Pit
            </div>
            <div className="rs-chart-detail-val">
              Score <strong>{activeDay.zoneAScore}/6</strong> · Soil {activeDay.zoneASoilTemp}°C ·
              Moisture {activeDay.zoneAMoisture}%
            </div>
          </div>

          <div>
            <div className="rs-chart-detail-label rs-chart-detail-label-c">
              Zone C · Garden Bed
            </div>
            <div className="rs-chart-detail-val">
              Score <strong>{activeDay.zoneCScore}/6</strong> · Soil {activeDay.zoneCSoilTemp}°C ·
              Moisture {activeDay.zoneCMoisture}%
            </div>
          </div>
        </div>
      </section>

      {/* Read-Only Care Intervention Audit Log */}
      <section aria-label="Care Intervention Audit Log" className="rs-log-card">
        <div className="rs-log-header">
          <div>
            <h2 className="rs-chart-title">Care Intervention Audit Log</h2>
            <p className="rs-chart-subtitle">
              Read-only record of completed caretaker treatments, recovery deltas, and field photos.
            </p>
          </div>
          <span className="rs-log-count">
            {careLog.length} {careLog.length === 1 ? 'Entry' : 'Entries'}
          </span>
        </div>

        {careLog.length === 0 ? (
          <div className="rs-log-empty">
            <p className="rs-log-zone-name">No care interventions logged yet.</p>
            <p className="rs-helper-text">
              Switch to Caretaker Field View and select &ldquo;Mark Treated &amp; Log Care&rdquo; on any zone to record a field visit.
            </p>
          </div>
        ) : (
          <div className="rs-log-list">
            {careLog.map((entry) => (
              <div key={entry.id} className="rs-log-row">
                <div className="rs-log-content">
                  <div className="rs-log-meta">
                    <span className="rs-log-zone-name">{entry.zoneName}</span>
                    <span className="rs-dot-sep" aria-hidden="true">
                      ·
                    </span>
                    <span>{entry.treeCount} Trees</span>
                    <span className="rs-dot-sep" aria-hidden="true">
                      ·
                    </span>
                    <span className="rs-mono">{formatShortTimestamp(entry.timestamp)}</span>
                  </div>

                  <p className="rs-log-note">{entry.note}</p>

                  <div className="rs-log-deltas">
                    <span>
                      Moisture:{' '}
                      <span className="rs-delta-good">
                        {entry.beforeMoisture}% → {entry.afterMoisture}%
                      </span>
                    </span>
                    <span>
                      Soil Temp:{' '}
                      <span className="rs-delta-good">
                        {entry.beforeSoilTemp}°C → {entry.afterSoilTemp}°C
                      </span>
                    </span>
                    <span>
                      Stress:{' '}
                      <strong>
                        {entry.beforeScore}/6 → {entry.afterScore}/6
                      </strong>
                    </span>
                  </div>
                </div>

                {entry.photoDataUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxPhoto({
                        src: entry.photoDataUrl!,
                        caption: `${entry.zoneName} — ${formatShortTimestamp(entry.timestamp)}`,
                      })
                    }
                    className="rs-log-thumb-btn"
                    title="View field photo"
                  >
                    <img
                      src={entry.photoDataUrl}
                      alt={`Field care photo for ${entry.zoneName}`}
                      className="rs-log-thumb-img"
                    />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Photo Lightbox */}
      {lightboxPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Field photo preview"
          className="rs-modal-backdrop"
          onClick={() => setLightboxPhoto(null)}
        >
          <div className="rs-modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="rs-modal-header">
              <span className="rs-form-label">{lightboxPhoto.caption}</span>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Close photo"
                className="rs-icon-close-btn"
              >
                <CloseIcon className="rs-icon-md" />
              </button>
            </div>
            <img
              src={lightboxPhoto.src}
              alt={lightboxPhoto.caption}
              className="rs-lightbox-img"
            />
          </div>
        </div>
      )}
    </div>
  );
};
