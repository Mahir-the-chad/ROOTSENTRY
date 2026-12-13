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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-200">
          <div>
            <h2 id="treat-modal-title" className="font-display text-lg font-bold text-slate-900">
              Mark Treated & Log Care
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {zone.name} · {zone.treeCount} Young Trees
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-w-[40px] min-h-[40px] -mr-2 -mt-1 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {/* Expected Recovery Preview */}
          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-lg p-3.5">
            <div className="text-xs font-semibold text-emerald-900 mb-2">
              Expected Post-Treatment Recovery
            </div>
            <div className="grid grid-cols-2 gap-3 font-mono-data text-xs">
              <div>
                <span className="text-slate-600 block">Deep Moisture (+25%)</span>
                <span className="text-sm font-bold text-emerald-800">
                  {Math.round(zone.deepMoisture)}% → {projectedMoisture}%
                </span>
              </div>
              <div>
                <span className="text-slate-600 block">Soil Temp (-3°C)</span>
                <span className="text-sm font-bold text-emerald-800">
                  {Math.round(zone.soilTemp)}°C → {projectedSoilTemp}°C
                </span>
              </div>
            </div>
          </div>

          {/* Care Note Input */}
          <div className="space-y-2">
            <label htmlFor="care-note" className="block text-sm font-semibold text-slate-800">
              Field Care Note
            </label>
            <textarea
              id="care-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Applied 15L slow deep-root watering per pit and added dry leaf mulch..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#15803D]/30 focus:border-[#15803D]"
            />
            <div className="flex flex-wrap gap-1.5">
              {QUICK_NOTES.map((template) => (
                <button
                  key={template}
                  type="button"
                  onClick={() => setNote(template)}
                  className="text-[11px] font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 px-2.5 py-1.5 rounded-md transition-colors cursor-pointer text-left"
                >
                  + {template}
                </button>
              ))}
            </div>
          </div>

          {/* Optional Photo Upload (Canvas Compressed) */}
          <div className="space-y-2">
            <span className="block text-sm font-semibold text-slate-800">
              Optional Field Photo
            </span>
            <label className="min-h-[44px] px-4 py-2.5 rounded-lg border border-dashed border-slate-300 hover:border-[#15803D] bg-slate-50 hover:bg-emerald-50/40 flex items-center justify-center gap-2 text-sm font-medium text-slate-700 transition-colors cursor-pointer">
              <CameraIcon className="w-4 h-4 text-slate-500" />
              <span>{photoDataUrl ? 'Replace Field Photo' : 'Attach or Capture Photo'}</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhotoChange}
                className="sr-only"
              />
            </label>

            {photoStatus && <p className="text-xs text-slate-500">{photoStatus}</p>}

            {photoDataUrl && (
              <div className="relative rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                <img
                  src={photoDataUrl}
                  alt="Compressed field care verification preview"
                  className="w-full max-h-44 object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    setPhotoDataUrl(undefined);
                    setPhotoStatus('');
                  }}
                  className="absolute top-2 right-2 px-2.5 py-1 text-xs font-semibold bg-slate-900/80 text-white rounded-md hover:bg-slate-900 cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          {/* Modal Action Footer */}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isCompressing}
              className="min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
            >
              <DropletIcon className="w-4 h-4" />
              <span>Save Treatment & Restore Zone</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
