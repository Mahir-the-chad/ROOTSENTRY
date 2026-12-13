import React from 'react';
import { StressBreakdown, ZoneRecord } from '../types/rootsentry';
import { formatShortTimestamp, ZONE_METADATA } from '../utils/stressEngine';
import { AlertTriangleIcon, CheckCircleIcon, DropletIcon } from './Icons';

interface ZoneCardProps {
  zone: ZoneRecord;
  breakdown: StressBreakdown;
  priorityRank?: number;
  onOpenTreatModal: (zone: ZoneRecord) => void;
  onInspectInSimulator: (zoneId: string) => void;
}

export const ZoneCard: React.FC<ZoneCardProps> = ({
  zone,
  breakdown,
  priorityRank,
  onOpenTreatModal,
  onInspectInSimulator,
}) => {
  const meta = ZONE_METADATA[zone.zoneId];

  const statusStyles = {
    HEALTHY: {
      badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      barActive: 'bg-emerald-600',
      scoreText: 'text-emerald-700',
      careBox: 'bg-slate-50 border-slate-200/80',
      careHeading: 'text-slate-700',
      cta: 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50',
    },
    'EARLY WARNING': {
      badge: 'bg-amber-50 text-amber-800 border-amber-200',
      barActive: 'bg-amber-500',
      scoreText: 'text-amber-700',
      careBox: 'bg-amber-50/50 border-amber-200/70',
      careHeading: 'text-amber-900',
      cta: 'bg-[#15803D] text-white hover:bg-[#166534]',
    },
    'CRITICAL STRESS': {
      badge: 'bg-red-50 text-red-700 border-red-200',
      barActive: 'bg-red-600',
      scoreText: 'text-red-700',
      careBox: 'bg-red-50/60 border-red-200/80',
      careHeading: 'text-red-900',
      cta: 'bg-[#15803D] text-white hover:bg-[#166534]',
    },
  }[breakdown.status];

  const isStressed = breakdown.totalScore >= 3;

  return (
    <article className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-5">
      <div className="space-y-4">
        {/* Card Header: Title + Quiet Unboxed Metadata */}
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-base font-bold text-slate-900 leading-snug">
              {zone.name}
            </h3>
            {priorityRank !== undefined && isStressed && (
              <span className="font-mono-data text-xs font-semibold text-slate-500 whitespace-nowrap shrink-0 pt-0.5">
                Priority #{priorityRank}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
            <span className="font-medium text-slate-700">{zone.treeCount} Young Trees</span>
            <span aria-hidden="true">·</span>
            <span>{zone.compaction}</span>
            {meta && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono-data">{meta.shortCode}</span>
              </>
            )}
          </div>
        </div>

        {/* Stress Index Readout + Status Badge + 6-Segment Meter */}
        <div className="space-y-2.5 pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-baseline gap-1.5">
              <span className={`font-mono-data text-2xl font-bold ${statusStyles.scoreText}`}>
                {breakdown.totalScore}
              </span>
              <span className="font-mono-data text-xs text-slate-400">/ 6</span>
              <span className="text-xs text-slate-500 ml-1">Stress Index</span>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold tracking-wide rounded-md border whitespace-nowrap shrink-0 ${statusStyles.badge}`}
            >
              {breakdown.status === 'HEALTHY' ? (
                <CheckCircleIcon className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <AlertTriangleIcon className="w-3.5 h-3.5 shrink-0" />
              )}
              {breakdown.status}
            </span>
          </div>

          {/* 6-Segment Stress Scale Bar */}
          <div
            className="grid grid-cols-6 gap-1.5"
            role="meter"
            aria-label={`Tree Stress Index ${breakdown.totalScore} out of 6`}
            aria-valuemin={0}
            aria-valuemax={6}
            aria-valuenow={breakdown.totalScore}
          >
            {[1, 2, 3, 4, 5, 6].map((segment) => (
              <div
                key={segment}
                className={`h-2 rounded-full transition-colors duration-200 ${
                  segment <= breakdown.totalScore ? statusStyles.barActive : 'bg-slate-100'
                }`}
              />
            ))}
          </div>

          {breakdown.status === 'CRITICAL STRESS' && (
            <p className="text-xs font-medium text-red-700 leading-relaxed">
              {breakdown.leadTimeNote}
            </p>
          )}
        </div>

        {/* Subsurface Telemetry Readouts (3 Factors) */}
        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100">
          <div>
            <div className="text-[11px] text-slate-500">Deep Moisture</div>
            <div className="font-mono-data text-base font-semibold text-slate-900 mt-0.5">
              {Math.round(zone.deepMoisture)}%
            </div>
            <div
              className={`font-mono-data text-[11px] font-medium ${
                breakdown.moisturePts === 2
                  ? 'text-red-700'
                  : breakdown.moisturePts === 1
                  ? 'text-amber-700'
                  : 'text-emerald-700'
              }`}
            >
              +{breakdown.moisturePts} pt{breakdown.moisturePts === 1 ? '' : 's'}
            </div>
          </div>

          <div>
            <div className="text-[11px] text-slate-500">Soil Temp (25cm)</div>
            <div className="font-mono-data text-base font-semibold text-slate-900 mt-0.5">
              {Math.round(zone.soilTemp)}°C
            </div>
            <div
              className={`font-mono-data text-[11px] font-medium ${
                breakdown.soilHeatPts === 2
                  ? 'text-red-700'
                  : breakdown.soilHeatPts === 1
                  ? 'text-amber-700'
                  : 'text-emerald-700'
              }`}
            >
              +{breakdown.soilHeatPts} pt{breakdown.soilHeatPts === 1 ? '' : 's'}
            </div>
          </div>

          <div>
            <div className="text-[11px] text-slate-500">Air Thirst</div>
            <div className="font-mono-data text-base font-semibold text-slate-900 mt-0.5">
              {breakdown.vpd.toFixed(1)} kPa
            </div>
            <div
              className={`font-mono-data text-[11px] font-medium ${
                breakdown.airThirstPts === 2
                  ? 'text-red-700'
                  : breakdown.airThirstPts === 1
                  ? 'text-amber-700'
                  : 'text-emerald-700'
              }`}
            >
              +{breakdown.airThirstPts} pt{breakdown.airThirstPts === 1 ? '' : 's'}
            </div>
          </div>
        </div>

        {/* Compound Diagnosis */}
        <div className="pt-3 border-t border-slate-100">
          <div className="text-xs font-semibold text-slate-500 mb-1">Compound Diagnosis</div>
          <p className="text-sm text-slate-800 leading-relaxed">{breakdown.diagnosis}</p>
        </div>

        {/* Prescribed Care */}
        <div className={`rounded-lg border p-3.5 ${statusStyles.careBox}`}>
          <div className={`text-xs font-semibold mb-1 ${statusStyles.careHeading}`}>
            Prescribed Care
          </div>
          <p className="text-sm text-slate-800 leading-relaxed">{breakdown.prescribedCare}</p>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="space-y-2.5 pt-2">
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            onClick={() => onOpenTreatModal(zone)}
            className={`flex-1 min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${statusStyles.cta}`}
          >
            <DropletIcon className="w-4 h-4 shrink-0" />
            <span>Mark Treated & Log Care</span>
          </button>

          <button
            type="button"
            onClick={() => onInspectInSimulator(zone.zoneId)}
            className="min-h-[44px] px-3 py-2.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Tune Node
          </button>
        </div>

        {zone.lastTreatedAt && (
          <p className="text-xs text-slate-500 text-center sm:text-left">
            Last care logged: {formatShortTimestamp(zone.lastTreatedAt)}
          </p>
        )}
      </div>
    </article>
  );
};
