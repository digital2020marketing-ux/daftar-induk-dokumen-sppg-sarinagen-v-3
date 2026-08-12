import React, { useState } from 'react';
import { X, Trash2, AlertTriangle, FileText } from 'lucide-react';
import { DocumentItem } from '../types';

interface ConfirmDeleteDocModalProps {
  document: DocumentItem | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmDelete: (docId: string) => Promise<void>;
}

export const ConfirmDeleteDocModal: React.FC<ConfirmDeleteDocModalProps> = ({
  document,
  isOpen,
  onClose,
  onConfirmDelete
}) => {
  const [isDeleting, setIsDeleting] = useState(false);

  if (!isOpen || !document) return null;

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      await onConfirmDelete(document.id);
      onClose();
    } catch (err) {
      console.error('Failed to delete document:', err);
    } finally {
      setIsDeleting(false);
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
        <div className="bg-rose-950 px-5 py-4 text-white flex items-center justify-between border-b border-rose-900">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-rose-900 rounded-lg text-rose-200 border border-rose-800">
              <AlertTriangle className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white">Konfirmasi Hapus Dokumen</h3>
              <p className="text-[11px] text-rose-200/80">Penghapusan Dokumen HACCP SPPG Bandung Barat Cipongkor Sarinagen</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-rose-200 hover:text-white hover:bg-rose-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-4 text-xs">
          <p className="text-slate-700 font-medium leading-relaxed">
            Apakah Anda yakin ingin menghapus dokumen berikut dari <strong className="text-slate-900">Daftar Induk Dokumen</strong> dan <strong className="text-slate-900">Cloud Firebase</strong>?
          </p>

          {/* Document Preview Card */}
          <div className="p-3.5 bg-rose-50/60 rounded-xl border border-rose-200 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2 py-0.5 rounded text-xs font-mono font-extrabold bg-blue-950 text-amber-300">
                {document.code}
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                {document.status}
              </span>
            </div>

            <div className="space-y-1">
              <h4 className="font-extrabold text-slate-900 text-sm leading-snug">
                {document.title}
              </h4>
              <p className="text-slate-500 text-[11px] font-medium flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-slate-400" />
                <span>{document.subCategory || document.categoryName}</span>
              </p>
            </div>
          </div>

          <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-amber-950 text-[11px] leading-relaxed">
            <strong className="text-amber-900 block font-bold mb-0.5">⚠️ Catatan Penting:</strong>
            Tindakan penghapusan ini akan menghapus data dokumen secara permanen dari basis data Cloud.
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isDeleting}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-100 transition-colors text-xs disabled:opacity-50"
            >
              Batal
            </button>

            <button
              type="button"
              onClick={handleConfirm}
              disabled={isDeleting}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold transition-colors text-xs shadow-sm flex items-center gap-1.5 active:scale-95 disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
              <span>{isDeleting ? 'Menghapus...' : 'Ya, Hapus Dokumen'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
