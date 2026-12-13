import React, { useEffect, useState } from 'react';
import { StressBreakdown, ZoneRecord } from '../types/rootsentry';
import { compressImageToDataUrl } from '../utils/stressEngine';
import { CameraIcon, CloseIcon, DropletIcon } from './Icons';

interface TreatModalProps {
  zone: ZoneRecord | null;
  breakdown: StressBreakdown | null;
  onClose: () => void;
  onConfirmTreatment: (zoneId: string, note: string, photoDataUrl?: string) => void;
}

const QUICK_NOTES = [
  '15L slow deep-root soak per pit + dry leaf mulch applied',
  '10L basin watering completed & compacted topsoil loosened',
  'Evening drip soak verified; root collar shaded with organic mulch',
];

export const TreatModal: React.FC<TreatModalProps> = ({
  zone,
  breakdown,
  onClose,
  onConfirmTreatment,
}) => {
  const [note, setNote] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [photoStatus, setPhotoStatus] = useState<string>('');
  const [isCompressing, setIsCompressing] = useState(false);

  useEffect(() => {
    if (zone) {
      setNote('');
      setPhotoDataUrl(undefined);
      setPhotoStatus('');
      setIsCompressing(false);
    }
  }, [zone]);

  useEffect(() => {
    if (!zone) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [zone, onClose]);

  if (!zone || !breakdown) return null;

  const projectedMoisture = Math.min(100, Math.round(zone.deepMoisture + 25));
  const projectedSoilTemp = Math.max(20, Math.round(zone.soilTemp - 3));

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsCompressing(true);
    setPhotoStatus('Compressing photo via Canvas...');
    try {
      const compressed = await compressImageToDataUrl(file, 640, 0.62);
      setPhotoDataUrl(compressed);
      const kb = Math.round((compressed.length * 3) / 4 / 1024);
      setPhotoStatus(`Compressed (${kb} KB) — ready for offline log`);
    } catch {
      setPhotoStatus('Could not process photo. You can still submit the care log.');
      setPhotoDataUrl(undefined);
    } finally {
      setIsCompressing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalNote =
      note.trim() ||
      `Completed prescribed care for ${zone.treeCount} trees (${breakdown.prescribedCare})`;
    onConfirmTreatment(zone.zoneId, finalNote, photoDataUrl);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="treat-modal-title"
      className="rs-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="rs-modal-panel">
        <div className="rs-modal-header">
          <div>
            <h2 id="treat-modal-title" className="rs-modal-title">
              Mark Treated & Log Care
            </h2>
            <p className="rs-modal-subtitle">
              {zone.name} · {zone.treeCount} Young Trees
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rs-icon-close-btn"
          >
            <CloseIcon className="rs-icon-md" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="rs-modal-form">
          {/* Expected Recovery Preview */}
          <div className="rs-recovery-box">
            <span className="rs-recovery-title">Expected Post-Treatment Recovery</span>
            <div className="rs-recovery-grid">
              <div>
                <span className="rs-recovery-label">Deep Moisture (+25%)</span>
                <span className="rs-recovery-val">
                  {Math.round(zone.deepMoisture)}% → {projectedMoisture}%
                </span>
              </div>
              <div>
                <span className="rs-recovery-label">Soil Temp (-3°C)</span>
                <span className="rs-recovery-val">
                  {Math.round(zone.soilTemp)}°C → {projectedSoilTemp}°C
                </span>
              </div>
            </div>
          </div>

          {/* Care Note Input */}
          <div className="rs-form-field">
            <label htmlFor="care-note" className="rs-form-label">
              Field Care Note
            </label>
            <textarea
              id="care-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Applied 15L slow deep-root watering per pit and added dry leaf mulch..."
              className="rs-textarea"
            />
            <div className="rs-quick-notes">
              {QUICK_NOTES.map((template) => (
                <button
                  key={template}
                  type="button"
                  onClick={() => setNote(template)}
                  className="rs-quick-note-btn"
                >
                  + {template}
                </button>
              ))}
            </div>
          </div>

          {/* Optional Photo Upload */}
          <div className="rs-form-field">
            <span className="rs-form-label">Optional Field Photo</span>
            <label className="rs-upload-label">
              <CameraIcon className="rs-icon-sm" />
              <span>{photoDataUrl ? 'Replace Field Photo' : 'Attach or Capture Photo'}</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhotoChange}
                className="rs-sr-only"
              />
            </label>

            {photoStatus && <p className="rs-helper-text">{photoStatus}</p>}

            {photoDataUrl && (
              <div className="rs-photo-preview-wrap">
                <img
                  src={photoDataUrl}
                  alt="Compressed field care verification preview"
                  className="rs-photo-preview-img"
                />
                <button
                  type="button"
                  onClick={() => {
                    setPhotoDataUrl(undefined);
                    setPhotoStatus('');
                  }}
                  className="rs-photo-remove-btn"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="rs-modal-footer">
            <button type="button" onClick={onClose} className="rs-btn rs-btn-secondary">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isCompressing}
              className="rs-btn rs-btn-primary"
            >
              <DropletIcon className="rs-icon-sm" />
              <span>Save Treatment & Restore Zone</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
