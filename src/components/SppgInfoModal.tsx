import React, { useState } from 'react';
import { X, Building2, Save, FileCheck, Users, Shield, Check } from 'lucide-react';
import { SppgMetadata, UserRole } from '../types';

interface SppgInfoModalProps {
  metadata: SppgMetadata;
  isOpen: boolean;
  onClose: () => void;
  onSaveMetadata: (newMeta: SppgMetadata) => void;
  userRole?: UserRole;
}

export const SppgInfoModal: React.FC<SppgInfoModalProps> = ({
  metadata,
  isOpen,
  onClose,
  onSaveMetadata,
  userRole = 'user'
}) => {
  const [formData, setFormData] = useState<SppgMetadata>({ ...metadata });
  const [savedSuccess, setSavedSuccess] = useState(false);

  React.useEffect(() => {
    if (metadata) {
      setFormData({
        namaSppg: metadata.namaSppg || '',
        mitra: metadata.mitra || '',
        kepalaSppg: metadata.kepalaSppg || '',
        ketuaHaccp: metadata.ketuaHaccp || '',
        pengendaliDokumen: metadata.pengendaliDokumen || '',
        nomorDokumenMaster: metadata.nomorDokumenMaster || '',
        versi: metadata.versi || '',
        tanggalPenetapan: metadata.tanggalPenetapan || '',
        contacts: metadata.contacts || [],
        recentActivities: metadata.recentActivities || []
      });
    }
  }, [metadata, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveMetadata(formData);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div 
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-blue-950 px-6 py-4 text-white flex items-center justify-between border-b border-blue-900">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-900 rounded-lg text-amber-300 border border-blue-800">
              <Building2 className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Informasi & Metadata SPPG Bandung Barat Cipongkor Sarinagen</h3>
              <p className="text-xs text-sky-200">Pengaturan Identitas Satuan Pelayanan Pemenuhan Gizi</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-blue-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Nama SPPG
              </label>
              <input
                type="text"
                required
                disabled={userRole !== 'admin'}
                value={formData.namaSppg}
                onChange={(e) => setFormData({ ...formData, namaSppg: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-blue-700 disabled:bg-slate-100 disabled:text-slate-700"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Mitra Pengelola MBG
              </label>
              <input
                type="text"
                required
                disabled={userRole !== 'admin'}
                value={formData.mitra}
                onChange={(e) => setFormData({ ...formData, mitra: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:ring-2 focus:ring-blue-700 disabled:bg-slate-100 disabled:text-slate-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Kepala SPPG
              </label>
              <input
                type="text"
                required
                disabled={userRole !== 'admin'}
                value={formData.kepalaSppg}
                onChange={(e) => setFormData({ ...formData, kepalaSppg: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-blue-700 disabled:bg-slate-100 disabled:text-slate-700"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Ketua Tim HACCP / Pgw Gizi
              </label>
              <input
                type="text"
                disabled={userRole !== 'admin'}
                value={formData.ketuaHaccp || ''}
                onChange={(e) => setFormData({ ...formData, ketuaHaccp: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-blue-700 disabled:bg-slate-100 disabled:text-slate-700"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Pengendali Dokumen & Data
              </label>
              <input
                type="text"
                required
                disabled={userRole !== 'admin'}
                value={formData.pengendaliDokumen}
                onChange={(e) => setFormData({ ...formData, pengendaliDokumen: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-blue-700 disabled:bg-slate-100 disabled:text-slate-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                No. Dokumen Master
              </label>
              <input
                type="text"
                required
                disabled={userRole !== 'admin'}
                value={formData.nomorDokumenMaster}
                onChange={(e) => setFormData({ ...formData, nomorDokumenMaster: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-xs text-slate-900 focus:ring-2 focus:ring-blue-700 disabled:bg-slate-100 disabled:text-slate-700"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Versi / Revisi Master
              </label>
              <input
                type="text"
                required
                disabled={userRole !== 'admin'}
                value={formData.versi}
                onChange={(e) => setFormData({ ...formData, versi: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-blue-700 disabled:bg-slate-100 disabled:text-slate-700"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Tanggal Penetapan
              </label>
              <input
                type="text"
                required
                disabled={userRole !== 'admin'}
                value={formData.tanggalPenetapan}
                onChange={(e) => setFormData({ ...formData, tanggalPenetapan: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-blue-700 disabled:bg-slate-100 disabled:text-slate-700"
              />
            </div>
          </div>

          {/* Kontak Manajemen Section */}
          <div className="border-t border-slate-200 pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-blue-950 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-blue-700" />
                Daftar Kontak Manajemen SPPG
              </label>
              {userRole === 'admin' && (
                <button
                  type="button"
                  onClick={() => {
                    const current = formData.contacts || [];
                    setFormData({
                      ...formData,
                      contacts: [...current, { id: Date.now().toString(), role: 'Jabatan Baru', ext: 'EXT 100' }]
                    });
                  }}
                  className="text-xs font-bold text-blue-700 hover:text-blue-900 underline"
                >
                  + Tambah Kontak
                </button>
              )}
            </div>

            <div className="space-y-2">
              {(formData.contacts || []).map((contact, idx) => (
                <div key={contact.id || idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    disabled={userRole !== 'admin'}
                    value={contact.role}
                    onChange={(e) => {
                      const updated = [...(formData.contacts || [])];
                      updated[idx].role = e.target.value;
                      setFormData({ ...formData, contacts: updated });
                    }}
                    placeholder="Jabatan/Role"
                    className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 disabled:bg-slate-100 disabled:text-slate-700"
                  />
                  <input
                    type="text"
                    disabled={userRole !== 'admin'}
                    value={contact.ext}
                    onChange={(e) => {
                      const updated = [...(formData.contacts || [])];
                      updated[idx].ext = e.target.value;
                      setFormData({ ...formData, contacts: updated });
                    }}
                    placeholder="No Ext/Telp"
                    className="w-28 px-3 py-1.5 rounded-lg border border-slate-300 font-mono text-xs text-slate-800 disabled:bg-slate-100 disabled:text-slate-700"
                  />
                  {userRole === 'admin' && (
                    <button
                      type="button"
                      onClick={() => {
                        const updated = (formData.contacts || []).filter((_, i) => i !== idx);
                        setFormData({ ...formData, contacts: updated });
                      }}
                      className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded"
                      title="Hapus Kontak"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Guide Card */}
          <div className="bg-sky-50/60 p-4 rounded-xl border border-sky-200 text-xs text-slate-600 space-y-2 mt-2">
            <h4 className="font-bold text-blue-950 flex items-center gap-1.5 text-xs">
              <Shield className="w-4 h-4 text-blue-800" />
              Petunjuk Pengendalian Dokumen HACCP SPPG
            </h4>
            <ul className="list-disc list-inside space-y-1 text-slate-600">
              <li>Daftar Induk ini mencakup 8 kelompok dokumen utama sesuai standar SPPG - MBG Sistem HACCP.</li>
              <li>Setiap perubahan tautan Google Drive akan disimpan secara lokal pada peramban web ini.</li>
              <li>Dokumen fisik wajib disimpan sesuai susunan penomoran 1.1 hingga 8.22 oleh Pengendali Dokumen.</li>
            </ul>
          </div>

          {/* Action Footer */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
            {savedSuccess ? (
              <span className="text-xs font-semibold text-blue-800 flex items-center gap-1">
                <Check className="w-4 h-4 text-blue-800" /> Informasi Berhasil Disimpan!
              </span>
            ) : (
              <span className="text-xs text-slate-500">
                {userRole === 'admin' ? 'Disimpan otomatis di browser ini.' : 'Mode Pratinjau (Read Only)'}
              </span>
            )}

            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-100 transition-colors"
              >
                {userRole === 'admin' ? 'Batal' : 'Tutup'}
              </button>
              {userRole === 'admin' && (
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors shadow-md flex items-center gap-2"
                >
                  <Save className="w-4 h-4 text-amber-300" />
                  Simpan Metadata
                </button>
              )}
            </div>
          </div>

        </form>
      </div>
    </div>
  );
};
