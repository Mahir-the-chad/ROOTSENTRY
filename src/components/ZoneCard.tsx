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

  const statusKey =
    breakdown.status === 'CRITICAL STRESS'
      ? 'critical'
      : breakdown.status === 'EARLY WARNING'
      ? 'warning'
      : 'healthy';

  const isStressed = breakdown.totalScore >= 3;

  const getPtsClass = (pts: 0 | 1 | 2) =>
    pts === 2 ? 'rs-pts-high' : pts === 1 ? 'rs-pts-mid' : 'rs-pts-low';

  return (
    <article className="rs-zone-card">
      <div className="rs-zone-body">
        {/* Card Header */}
        <div className="rs-zone-header">
          <div className="rs-zone-title-row">
            <h3 className="rs-zone-title">{zone.name}</h3>
            {priorityRank !== undefined && isStressed && (
              <span className="rs-priority-label">Priority #{priorityRank}</span>
            )}
          </div>
          <div className="rs-zone-meta">
            <strong>{zone.treeCount} Young Trees</strong>
            <span className="rs-dot-sep" aria-hidden="true">
              ·
            </span>
            <span>{zone.compaction}</span>
            {meta && (
              <>
                <span className="rs-dot-sep" aria-hidden="true">
                  ·
                </span>
                <span className="rs-mono">{meta.shortCode}</span>
              </>
            )}
          </div>
        </div>

        {/* Stress Index Readout + Status Badge + 6-Segment Meter */}
        <div className="rs-zone-section">
          <div className="rs-score-row">
            <div className="rs-score-readout">
              <span className={`rs-score-number rs-score-${statusKey}`}>
                {breakdown.totalScore}
              </span>
              <span className="rs-score-denom">/ 6</span>
              <span className="rs-score-caption">Stress Index</span>
            </div>

            <span className={`rs-status-badge rs-status-${statusKey}`}>
              {breakdown.status === 'HEALTHY' ? (
                <CheckCircleIcon className="rs-icon-sm" />
              ) : (
                <AlertTriangleIcon className="rs-icon-sm" />
              )}
              <span>{breakdown.status}</span>
            </span>
          </div>

          <div
            className="rs-stress-meter"
            role="meter"
            aria-label={`Tree Stress Index ${breakdown.totalScore} out of 6`}
            aria-valuemin={0}
            aria-valuemax={6}
            aria-valuenow={breakdown.totalScore}
          >
            {[1, 2, 3, 4, 5, 6].map((segment) => (
              <div
                key={segment}
                className={`rs-meter-seg ${
                  segment <= breakdown.totalScore ? `is-${statusKey}` : ''
                }`}
              />
            ))}
          </div>

          {breakdown.status === 'CRITICAL STRESS' && (
            <p className="rs-lead-warning">{breakdown.leadTimeNote}</p>
          )}
        </div>

        {/* Subsurface Telemetry Readouts */}
        <div className="rs-telemetry-grid">
          <div className="rs-telemetry-cell">
            <span className="rs-telemetry-label">Deep Moisture</span>
            <span className="rs-telemetry-val">{Math.round(zone.deepMoisture)}%</span>
            <span className={`rs-telemetry-pts ${getPtsClass(breakdown.moisturePts)}`}>
              +{breakdown.moisturePts} pt{breakdown.moisturePts === 1 ? '' : 's'}
            </span>
          </div>

          <div className="rs-telemetry-cell">
            <span className="rs-telemetry-label">Soil Temp (25cm)</span>
            <span className="rs-telemetry-val">{Math.round(zone.soilTemp)}°C</span>
            <span className={`rs-telemetry-pts ${getPtsClass(breakdown.soilHeatPts)}`}>
              +{breakdown.soilHeatPts} pt{breakdown.soilHeatPts === 1 ? '' : 's'}
            </span>
          </div>

          <div className="rs-telemetry-cell">
            <span className="rs-telemetry-label">Air Thirst</span>
            <span className="rs-telemetry-val">{breakdown.vpd.toFixed(1)} kPa</span>
            <span className={`rs-telemetry-pts ${getPtsClass(breakdown.airThirstPts)}`}>
              +{breakdown.airThirstPts} pt{breakdown.airThirstPts === 1 ? '' : 's'}
            </span>
          </div>
        </div>

        {/* Compound Diagnosis */}
        <div className="rs-zone-section">
          <span className="rs-field-label">Compound Diagnosis</span>
          <p className="rs-diagnosis-text">{breakdown.diagnosis}</p>
        </div>

        {/* Prescribed Care */}
        <div className={`rs-care-box rs-care-${statusKey}`}>
          <span className={`rs-care-heading rs-care-heading-${statusKey}`}>
            Prescribed Care
          </span>
          <p className="rs-care-text">{breakdown.prescribedCare}</p>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="rs-zone-footer">
        <div className="rs-zone-actions">
          <button
            type="button"
            onClick={() => onOpenTreatModal(zone)}
            className={`rs-btn rs-btn-block ${
              isStressed ? 'rs-btn-primary' : 'rs-btn-secondary'
            }`}
          >
            <DropletIcon className="rs-icon-sm" />
            <span>Mark Treated & Log Care</span>
          </button>

          <button
            type="button"
            onClick={() => onInspectInSimulator(zone.zoneId)}
            className="rs-btn rs-btn-ghost"
          >
            Tune Node
          </button>
        </div>

        {zone.lastTreatedAt && (
          <p className="rs-last-treated">
            Last care logged: {formatShortTimestamp(zone.lastTreatedAt)}
          </p>
        )}
      </div>
    </article>
  );
};
