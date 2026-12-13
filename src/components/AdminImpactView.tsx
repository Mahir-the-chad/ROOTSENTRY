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

  // Dynamic KPIs grounded in live zone telemetry & care log
  const totalTrees = zones.reduce((sum, z) => sum + z.treeCount, 0);
  const activeAlertZones = zones.filter((z) => z.stressScore >= 3).length;
  const historicalEarlyAlerts = trendData.slice(0, 6).filter((d) => d.zoneAScore >= 3).length + 2;
  const earlyAlertsTriggered = historicalEarlyAlerts + activeAlertZones + careLog.length;

  const healthyTreesToday = zones
    .filter((z) => z.stressScore <= 2)
    .reduce((sum, z) => sum + z.treeCount, 0);
  // 6 prior days of skipped watering on healthy garden/perimeter cycles + today's skipped healthy zones (15L/tree)
  const estimatedWaterSavedLiters = 1200 + healthyTreesToday * 15;

  // SVG Chart Geometry
  const chartW = 680;
  const chartH = 248;
  const padLeft = 42;
  const padRight = 24;
  const padTop = 20;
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
    <div className="space-y-6">
      {/* Top Section Heading + Reset Demo Action */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Campus & Municipal Impact Summary
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Sentinel tree coverage, early subsurface stress trends, and verified caretaker interventions.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetDemo}
          className="self-start sm:self-auto min-h-[40px] px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
        >
          <RefreshIcon className="w-3.5 h-3.5" />
          <span>Reset Demo Data</span>
        </button>
      </div>

      {/* 4 Clean KPI Cards */}
      <section aria-label="Key Performance Indicators" className="rootsentry-kpi-grid">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-semibold text-slate-500">Total Trees Protected</div>
          <div className="font-mono-data text-3xl font-bold text-slate-900 mt-2">
            {totalTrees}
          </div>
          <div className="text-xs text-slate-500 mt-1.5">
            Monitored via 3 Sentinel Micro-Zone hubs
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-semibold text-slate-500">Early Alerts Triggered</div>
          <div className="font-mono-data text-3xl font-bold text-amber-700 mt-2">
            {earlyAlertsTriggered}
          </div>
          <div className="text-xs text-slate-500 mt-1.5">
            {activeAlertZones} active zone{activeAlertZones === 1 ? '' : 's'} flagged today
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-semibold text-slate-500">
            Avg. Lead Time Before Wilting
          </div>
          <div className="font-mono-data text-3xl font-bold text-[#15803D] mt-2">
            5.5 Days
          </div>
          <div className="text-xs text-slate-500 mt-1.5">
            Subsurface root detection ahead of leaf drop
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-semibold text-slate-500">Estimated Water Saved</div>
          <div className="font-mono-data text-3xl font-bold text-[#15803D] mt-2">
            {estimatedWaterSavedLiters.toLocaleString()} L
          </div>
          <div className="text-xs text-slate-500 mt-1.5">
            By skipping watering on healthy root zones ({healthyTreesToday} trees today)
          </div>
        </div>
      </section>

      {/* 7-Day Stress Trend Comparison Chart (Pure SVG) */}
      <section
        aria-label="7-Day Stress Trend Comparison"
        className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
              7-Day Stress Trend: Concrete-Pit vs. Garden-Bed Trees
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Compares daily 0–6 Tree Stress Index between Zone A (Concrete Strip) and Zone C (Shaded Garden Bed). Tap any day to inspect.
            </p>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-700 shrink-0">
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-0.5 bg-red-600 rounded-full inline-block" />
              Zone A · Concrete Pit
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-0.5 bg-[#15803D] rounded-full inline-block" />
              Zone C · Garden Bed
            </span>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="w-full h-auto min-w-[320px] select-none"
            role="img"
            aria-label="7-Day Stress Trend Comparison Chart between Zone A Concrete-Pit Trees and Zone C Garden-Bed Trees"
          >
            {/* Critical Zone Subtle Tint (5–6) */}
            <rect
              x={padLeft}
              y={getY(6)}
              width={plotW}
              height={getY(5) - getY(6)}
              fill="#FEF2F2"
            />
            {/* Early Warning Subtle Tint (3–5) */}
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
                    fontSize="11"
                    fill="#64748B"
                    className="font-mono-data"
                  >
                    {score}
                  </text>
                </g>
              );
            })}

            {/* Threshold Annotations inside right margin */}
            <text
              x={chartW - padRight - 4}
              y={getY(5) - 5}
              textAnchor="end"
              fontSize="10"
              fontWeight="600"
              fill="#B91C1C"
            >
              Critical (5+)
            </text>
            <text
              x={chartW - padRight - 4}
              y={getY(3) - 5}
              textAnchor="end"
              fontSize="10"
              fontWeight="600"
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

            {/* Subtle Area Fills */}
            <polygon points={zoneAArea} fill="#DC2626" fillOpacity="0.08" />
            <polygon points={zoneCArea} fill="#15803D" fillOpacity="0.08" />

            {/* Zone A Line (Concrete Pit) */}
            <polyline
              fill="none"
              stroke="#DC2626"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={zoneAPoints}
            />

            {/* Zone C Line (Garden Bed) */}
            <polyline
              fill="none"
              stroke="#15803D"
              strokeWidth="2.5"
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
                  className="cursor-pointer"
                  onClick={() => setSelectedDayIndex(idx)}
                  onMouseEnter={() => setSelectedDayIndex(idx)}
                >
                  {/* Wide invisible touch target column */}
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
                    r={isSelected ? 6 : 4.2}
                    fill="#DC2626"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <circle
                    cx={cx}
                    cy={yc}
                    r={isSelected ? 6 : 4.2}
                    fill="#15803D"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />

                  <text
                    x={cx}
                    y={chartH - 14}
                    textAnchor="middle"
                    fontSize="11"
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

        {/* Selected Day Quantitative Breakdown Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100 text-xs">
          <div>
            <div className="text-slate-500">Selected Reading</div>
            <div className="font-display text-sm font-bold text-slate-900 mt-0.5">
              {activeDay.dayLabel} · {activeDay.dateLabel}
              {activeDay.isToday ? ' (Live)' : ''}
            </div>
          </div>

          <div className="flex items-center justify-between sm:block">
            <div className="text-red-700 font-semibold">Zone A · Concrete Pit</div>
            <div className="font-mono-data text-slate-800 mt-0.5">
              Score <span className="font-bold">{activeDay.zoneAScore}/6</span> · Soil{' '}
              {activeDay.zoneASoilTemp}°C · Moisture {activeDay.zoneAMoisture}%
            </div>
          </div>

          <div className="flex items-center justify-between sm:block">
            <div className="text-[#15803D] font-semibold">Zone C · Garden Bed</div>
            <div className="font-mono-data text-slate-800 mt-0.5">
              Score <span className="font-bold">{activeDay.zoneCScore}/6</span> · Soil{' '}
              {activeDay.zoneCSoilTemp}°C · Moisture {activeDay.zoneCMoisture}%
            </div>
          </div>
        </div>
      </section>

      {/* Read-Only Care Intervention Audit Log */}
      <section
        aria-label="Care Intervention Audit Log"
        className="bg-white border border-slate-200 rounded-xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Care Intervention Audit Log
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Read-only record of completed caretaker treatments, recovery deltas, and field photos.
            </p>
          </div>
          <span className="font-mono-data text-xs font-semibold text-slate-500 whitespace-nowrap shrink-0">
            {careLog.length} {careLog.length === 1 ? 'Entry' : 'Entries'}
          </span>
        </div>

        {careLog.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              No care interventions logged yet.
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Switch to Caretaker Field View and select &ldquo;Mark Treated &amp; Log Care&rdquo; on any zone to record a field visit.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {careLog.map((entry) => (
              <div
                key={entry.id}
                className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-slate-50/60 transition-colors"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-display text-sm font-bold text-slate-900">
                      {entry.zoneName}
                    </span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-xs text-slate-500">
                      {entry.treeCount} Trees
                    </span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono-data text-xs text-slate-500">
                      {formatShortTimestamp(entry.timestamp)}
                    </span>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed">{entry.note}</p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-data text-xs text-slate-600 pt-1">
                    <span>
                      Moisture:{' '}
                      <strong className="text-emerald-700">
                        {entry.beforeMoisture}% → {entry.afterMoisture}%
                      </strong>
                    </span>
                    <span>
                      Soil Temp:{' '}
                      <strong className="text-emerald-700">
                        {entry.beforeSoilTemp}°C → {entry.afterSoilTemp}°C
                      </strong>
                    </span>
                    <span>
                      Stress:{' '}
                      <strong className="text-slate-900">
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
                    className="shrink-0 w-24 h-20 rounded-lg overflow-hidden border border-slate-200 hover:border-[#15803D] transition-colors cursor-pointer bg-slate-100"
                    title="View field photo"
                  >
                    <img
                      src={entry.photoDataUrl}
                      alt={`Field care photo for ${entry.zoneName}`}
                      className="w-full h-full object-cover"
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
          className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="bg-white rounded-xl overflow-hidden max-w-xl w-full shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
              <span className="text-xs font-semibold text-slate-700 truncate">
                {lightboxPhoto.caption}
              </span>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Close photo"
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>
            <img
              src={lightboxPhoto.src}
              alt={lightboxPhoto.caption}
              className="w-full max-h-[75vh] object-contain bg-slate-100"
            />
          </div>
        </div>
      )}
    </div>
  );
};
