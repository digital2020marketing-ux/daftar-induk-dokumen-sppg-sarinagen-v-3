import React, { useState } from 'react';
import { X, RotateCcw, AlertTriangle } from 'lucide-react';

interface ConfirmResetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmReset: () => Promise<void>;
}

export const ConfirmResetModal: React.FC<ConfirmResetModalProps> = ({
  isOpen,
  onClose,
  onConfirmReset
}) => {
  const [isResetting, setIsResetting] = useState(false);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    setIsResetting(true);
    try {
      await onConfirmReset();
      onClose();
    } catch (err) {
      console.error('Failed to reset data:', err);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150 my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-amber-950 px-5 py-4 text-white flex items-center justify-between border-b border-amber-900">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-amber-900 rounded-lg text-amber-200 border border-amber-800">
              <RotateCcw className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white">Reset Data Ke Default</h3>
              <p className="text-[11px] text-amber-200/80">Pengembalian Data HACCP Standar Master</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-amber-200 hover:text-white hover:bg-amber-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-4 text-xs">
          <p className="text-slate-700 font-medium leading-relaxed">
            Apakah Anda yakin ingin mengembalikan seluruh <strong className="text-slate-900">Daftar Induk Dokumen</strong> ke data standar bawaan di <strong className="text-slate-900">Cloud Firebase</strong>?
          </p>

          <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-amber-950 text-[11px] leading-relaxed space-y-1">
            <strong className="text-amber-900 block font-bold">⚠️ Perhatian:</strong>
            Seluruh perubahan tautan Drive, dokumen kustom, dan status yang telah diubah akan disetel ulang ke kondisi awal.
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isResetting}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-100 transition-colors text-xs disabled:opacity-50"
            >
              Batal
            </button>

            <button
              type="button"
              onClick={handleConfirm}
              disabled={isResetting}
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold transition-colors text-xs shadow-sm flex items-center gap-1.5 active:scale-95 disabled:opacity-50"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{isResetting ? 'Mereset Data...' : 'Ya, Reset Data'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
