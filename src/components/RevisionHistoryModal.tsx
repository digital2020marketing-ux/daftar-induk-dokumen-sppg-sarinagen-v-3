import React, { useState } from 'react';
import { X, History, Plus, Trash2, CheckCircle2, ShieldCheck, FileText, Calendar, User, Edit3, Save, AlertCircle } from 'lucide-react';
import { DocumentItem, RevisionRecord, UserRole } from '../types';

export function getDocRevisionHistory(doc: DocumentItem): RevisionRecord[] {
  if (doc.revisionHistory && doc.revisionHistory.length > 0) {
    return doc.revisionHistory;
  }
  
  let revNum = doc.revision || '00';
  if (!revNum.toLowerCase().startsWith('rev')) revNum = `Rev. ${revNum}`;

  return [
    {
      id: `rev-00-${doc.id}`,
      revisionNumber: revNum,
      revisionDate: doc.effectiveDate || '13 Juli 2026',
      sectionOrPage: 'Seluruh Isi Dokumen',
      changeDescription: 'Penerbitan dan Penetapan Dokumen Perdana Sistem SPPG HACCP',
      reason: doc.obsoleteReason || 'Pengesahan awal dokumen standar operasional SPPG Bandung Barat Cipongkor Sarinagen',
      approvedBy: 'Kepala SPPG & Ketua Tim HACCP'
    }
  ];
}

interface RevisionHistoryModalProps {
  doc: DocumentItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSaveDocument: (updatedDoc: DocumentItem) => void;
  userRole: UserRole;
  onOpenAuthModal?: () => void;
}

export const RevisionHistoryModal: React.FC<RevisionHistoryModalProps> = ({
  doc,
  isOpen,
  onClose,
  onSaveDocument,
  userRole,
  onOpenAuthModal
}) => {
  if (!isOpen || !doc) return null;

  const historyList = getDocRevisionHistory(doc);

  const [showAddForm, setShowAddForm] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Calculate next revision number recommendation
  const suggestNextRevNum = () => {
    if (historyList.length === 0) return 'Rev. 01';
    const lastRev = historyList[historyList.length - 1].revisionNumber;
    const match = lastRev.match(/\d+/);
    if (match) {
      const nextNum = parseInt(match[0], 10) + 1;
      return `Rev. ${nextNum < 10 ? '0' + nextNum : nextNum}`;
    }
    return 'Rev. 01';
  };

  const [newForm, setNewForm] = useState({
    revisionNumber: suggestNextRevNum(),
    revisionDate: new Date().toISOString().split('T')[0],
    sectionOrPage: 'Halaman 1 - Subseksi Utama',
    changeDescription: '',
    reason: '',
    approvedBy: 'Kepala SPPG & Ketua Tim HACCP'
  });

  const handleAddRevision = (e: React.FormEvent) => {
    e.preventDefault();
    if (userRole !== 'admin') {
      if (onOpenAuthModal) onOpenAuthModal();
      return;
    }

    if (!newForm.changeDescription.trim()) {
      alert('Mohon isi deskripsi ringkas perubahan dokumen.');
      return;
    }

    const newRecord: RevisionRecord = {
      id: `rev-${Date.now()}`,
      revisionNumber: newForm.revisionNumber.trim() || 'Rev. 01',
      revisionDate: newForm.revisionDate,
      sectionOrPage: newForm.sectionOrPage.trim() || 'Seluruh Dokumen',
      changeDescription: newForm.changeDescription.trim(),
      reason: newForm.reason.trim() || 'Pembaruan rutin dokumen',
      approvedBy: newForm.approvedBy.trim() || 'Kepala SPPG'
    };

    const updatedHistory = [...historyList, newRecord];

    const updatedDoc: DocumentItem = {
      ...doc,
      revision: newRecord.revisionNumber,
      effectiveDate: newRecord.revisionDate,
      lastUpdated: newRecord.revisionDate,
      revisionHistory: updatedHistory
    };

    onSaveDocument(updatedDoc);
    setSuccessMsg('Catatan revisi baru berhasil ditambahkan!');
    setShowAddForm(false);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const handleDeleteRevision = (recId: string) => {
    if (userRole !== 'admin') {
      if (onOpenAuthModal) onOpenAuthModal();
      return;
    }

    if (!confirm('Apakah Anda yakin ingin menghapus entri riwayat revisi ini?')) return;

    const filtered = historyList.filter(r => r.id !== recId);
    const updatedDoc: DocumentItem = {
      ...doc,
      revisionHistory: filtered
    };

    if (filtered.length > 0) {
      const latest = filtered[filtered.length - 1];
      updatedDoc.revision = latest.revisionNumber;
      updatedDoc.effectiveDate = latest.revisionDate;
    }

    onSaveDocument(updatedDoc);
    setSuccessMsg('Entri riwayat revisi berhasil dihapus.');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/65 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden animate-in zoom-in-95 duration-150 my-6 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-[#0e1d33] px-5 py-4 text-white flex items-center justify-between border-b border-blue-900 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-900/80 rounded-xl text-amber-300 border border-blue-800/80">
              <History className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-extrabold text-amber-300 bg-blue-950 px-2 py-0.5 rounded border border-blue-800">
                  KODE {doc.code}
                </span>
                {doc.docNumber && (
                  <span className="text-[10px] font-mono font-extrabold text-sky-200 bg-blue-900 px-2 py-0.5 rounded border border-blue-800">
                    {doc.docNumber}
                  </span>
                )}
              </div>
              <h3 className="text-base font-bold text-white mt-1">Daftar Riwayat Revisi Dokumen</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-blue-900/80 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs text-slate-800 flex-1">
          
          {/* Success Banner */}
          {successMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-950 rounded-xl flex items-center gap-2 animate-in fade-in duration-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="font-bold text-xs">{successMsg}</span>
            </div>
          )}

          {/* Document Summary Header Card */}
          <div className="bg-sky-50/60 p-4 rounded-xl border border-sky-200/80 space-y-2">
            <div>
              <span className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider">Judul Dokumen / Rekaman HACCP</span>
              <h4 className="text-sm font-extrabold text-slate-900 leading-snug mt-0.5">{doc.title}</h4>
              <p className="text-xs text-slate-600 font-medium">{doc.subCategory || doc.categoryName}</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-sky-200/60 text-[11px]">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Revisi Berlaku</span>
                <span className="inline-block font-mono font-extrabold text-blue-950 bg-sky-100 px-2 py-0.5 rounded border border-sky-300 mt-0.5">
                  {doc.revision.toLowerCase().startsWith('rev') ? doc.revision : `Rev. ${doc.revision}`}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Tanggal Penetapan</span>
                <span className="font-semibold text-slate-800 mt-0.5 block">{doc.effectiveDate || '13 Juli 2026'}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Status Dokumen</span>
                <span className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded mt-0.5 ${
                  doc.status === 'Aktif' ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' : 'bg-slate-200 text-slate-700'
                }`}>
                  {doc.status}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Total Catatan Revisi</span>
                <span className="font-bold text-blue-900 mt-0.5 block">{historyList.length} Entri</span>
              </div>
            </div>
          </div>

          {/* Timeline / List Title & Action */}
          <div className="flex items-center justify-between pt-1">
            <h5 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <History className="w-4 h-4 text-blue-700" />
              <span>Daftar Riwayat Perubahan & Revisi Dokumen</span>
            </h5>

            {userRole === 'admin' ? (
              <button
                onClick={() => {
                  setNewForm({
                    revisionNumber: suggestNextRevNum(),
                    revisionDate: new Date().toISOString().split('T')[0],
                    sectionOrPage: 'Halaman 1 - Subseksi Utama',
                    changeDescription: '',
                    reason: '',
                    approvedBy: 'Kepala SPPG & Ketua Tim HACCP'
                  });
                  setShowAddForm(!showAddForm);
                }}
                className="px-3 py-1.5 bg-blue-900 hover:bg-blue-950 text-white font-bold text-xs rounded-lg shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{showAddForm ? 'Tutup Form' : 'Tambah Catatan Revisi'}</span>
              </button>
            ) : (
              <button
                onClick={onOpenAuthModal}
                className="px-3 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold text-[11px] rounded-lg transition-colors flex items-center gap-1"
                title="Login Admin untuk Menambah Catatan Revisi (Admin123)"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                <span>Login Admin Tambah Revisi</span>
              </button>
            )}
          </div>

          {/* Form Tambah Catatan Revisi Baru */}
          {showAddForm && userRole === 'admin' && (
            <form onSubmit={handleAddRevision} className="p-4 bg-amber-50/80 rounded-xl border border-amber-300 space-y-3 animate-in fade-in duration-150">
              <div className="flex items-center justify-between border-b border-amber-200/80 pb-2">
                <span className="font-extrabold text-amber-950 text-xs flex items-center gap-1.5">
                  <Edit3 className="w-4 h-4 text-amber-700" /> Form Input Catatan Perubahan / Revisi Dokumen Baru
                </span>
                <span className="text-[10px] text-amber-800 font-semibold bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                  Mode Admin
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">
                    Nomor Revisi Baru <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={newForm.revisionNumber}
                    onChange={(e) => setNewForm({ ...newForm, revisionNumber: e.target.value })}
                    placeholder="misal: Rev. 01"
                    required
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 text-xs font-bold text-blue-950 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">
                    Tanggal Penetapan / Revisi <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="date"
                    value={newForm.revisionDate}
                    onChange={(e) => setNewForm({ ...newForm, revisionDate: e.target.value })}
                    required
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 text-xs font-medium text-slate-800 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">
                    Bagian / Halaman yang Diubah
                  </label>
                  <input
                    type="text"
                    value={newForm.sectionOrPage}
                    onChange={(e) => setNewForm({ ...newForm, sectionOrPage: e.target.value })}
                    placeholder="misal: Hal. 2, Subseksi 3.1"
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 text-xs font-medium text-slate-800 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">
                  Uraian / Ringkasan Perubahan Isi Dokumen <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={2}
                  value={newForm.changeDescription}
                  onChange={(e) => setNewForm({ ...newForm, changeDescription: e.target.value })}
                  placeholder="Jelaskan secara singkat apa saja klausul, angka, atau prosedur yang diubah..."
                  required
                  className="w-full px-2.5 py-1.5 rounded border border-slate-300 text-xs font-medium text-slate-800 bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">
                    Alasan / Latar Belakang Perubahan
                  </label>
                  <input
                    type="text"
                    value={newForm.reason}
                    onChange={(e) => setNewForm({ ...newForm, reason: e.target.value })}
                    placeholder="misal: Hasil audit internal / Rekomendasi tim pengawas gizi"
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 text-xs font-medium text-slate-800 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">
                    Disetujui / Disahkan Oleh
                  </label>
                  <input
                    type="text"
                    value={newForm.approvedBy}
                    onChange={(e) => setNewForm({ ...newForm, approvedBy: e.target.value })}
                    placeholder="Kepala SPPG & Ketua Tim HACCP"
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 text-xs font-medium text-slate-800 bg-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-lg transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-900 hover:bg-blue-950 text-white font-bold text-xs rounded-lg shadow-2xs transition-colors flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan Catatan Revisi</span>
                </button>
              </div>
            </form>
          )}

          {/* Timeline Table of Revision History */}
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100/80 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                    <th className="py-2.5 px-3 text-center w-24">No. Revisi</th>
                    <th className="py-2.5 px-3 w-28 whitespace-nowrap">Tgl Penetapan</th>
                    <th className="py-2.5 px-3 w-36 whitespace-nowrap">Bagian / Hal</th>
                    <th className="py-2.5 px-4 min-w-[200px]">Uraian Perubahan Isi Dokumen</th>
                    <th className="py-2.5 px-3 min-w-[140px]">Alasan Perubahan</th>
                    <th className="py-2.5 px-3 w-36">Disetujui Oleh</th>
                    {userRole === 'admin' && <th className="py-2.5 px-2 text-center w-12">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {historyList.map((rec, index) => {
                    const isLatest = index === historyList.length - 1;
                    return (
                      <tr 
                        key={rec.id || index}
                        className={`transition-colors hover:bg-sky-50/50 ${isLatest ? 'bg-sky-50/30' : 'bg-white'}`}
                      >
                        {/* No. Revisi */}
                        <td className="py-3 px-3 text-center align-top">
                          <span className={`inline-block px-2 py-0.5 rounded font-mono font-extrabold text-[11px] border whitespace-nowrap ${
                            isLatest
                              ? 'bg-blue-100 text-blue-950 border-blue-300 shadow-2xs'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}>
                            {rec.revisionNumber}
                          </span>
                          {isLatest && (
                            <span className="block text-[9px] font-bold text-emerald-700 mt-1 uppercase">
                              (Terbaru)
                            </span>
                          )}
                        </td>

                        {/* Tanggal */}
                        <td className="py-3 px-3 align-top font-semibold text-slate-800 whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                            <span>{rec.revisionDate}</span>
                          </div>
                        </td>

                        {/* Bagian / Hal */}
                        <td className="py-3 px-3 align-top font-medium text-slate-700">
                          {rec.sectionOrPage || 'Seluruh Dokumen'}
                        </td>

                        {/* Uraian Perubahan */}
                        <td className="py-3 px-4 align-top font-semibold text-slate-900 leading-relaxed">
                          {rec.changeDescription}
                        </td>

                        {/* Alasan */}
                        <td className="py-3 px-3 align-top text-slate-600">
                          {rec.reason || '-'}
                        </td>

                        {/* Disetujui Oleh */}
                        <td className="py-3 px-3 align-top text-slate-700 font-medium">
                          <div className="flex items-center gap-1">
                            <User className="w-3 h-3 text-slate-400 shrink-0" />
                            <span>{rec.approvedBy || 'Kepala SPPG'}</span>
                          </div>
                        </td>

                        {/* Action Hapus for Admin */}
                        {userRole === 'admin' && (
                          <td className="py-3 px-2 text-center align-top">
                            {historyList.length > 1 ? (
                              <button
                                onClick={() => handleDeleteRevision(rec.id)}
                                className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                                title="Hapus entri revisi ini"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <span className="text-[10px] text-slate-300 font-mono">-</span>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-[11px] text-slate-600 space-y-1">
            <span className="font-extrabold text-slate-800 block">ℹ️ Catatan Sistem Mutu SPPG:</span>
            <p className="leading-relaxed">
              Daftar Riwayat Revisi Dokumen disesuaikan dengan standar mutu ISO 22000 / HACCP Sistem SPPG. Setiap kali dokumen mengalami perubahan isi/klausul, pengelola dokumen wajib mencatat nomor revisi, tanggal penetapan, serta deskripsi bagian yang diperbarui.
            </p>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 flex justify-between items-center shrink-0">
          <span className="text-[10px] text-slate-500 font-medium hidden sm:inline">
            SPPG Bandung Barat Cipongkor Sarinagen — Dokumen Kontrol Mutu
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#0e1d33] hover:bg-blue-950 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
