import React, { useState } from 'react';
import { X, Plus, FileText, Sparkles } from 'lucide-react';
import { CategoryInfo, DocumentItem, DocumentStatus } from '../types';
import { CATEGORIES_INFO } from '../data/haccpData';

interface AddDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddDocument: (newDoc: DocumentItem) => void;
  categories?: CategoryInfo[];
}

export const AddDocumentModal: React.FC<AddDocumentModalProps> = ({
  isOpen,
  onClose,
  onAddDocument,
  categories = CATEGORIES_INFO
}) => {
  const [formData, setFormData] = useState({
    code: '',
    docNumber: '',
    title: '',
    categoryId: 1,
    subCategory: '',
    link: '',
    status: 'Aktif' as DocumentStatus,
    revision: 'Rev. 00',
    effectiveDate: '13 Juli 2026',
    notes: '',
    obsoleteReason: '',
    replacedByCode: '',
    pageCount: ''
  });

  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryName, setCustomCategoryName] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let finalCategoryId = formData.categoryId;
    let finalCategoryName = '';

    if (isCustomCategory && customCategoryName.trim()) {
      const cleanName = customCategoryName.trim();
      // Check if this category name already exists in categories prop
      const existing = categories.find(c => c.title.toLowerCase() === cleanName.toLowerCase());
      if (existing) {
        finalCategoryId = existing.id;
        finalCategoryName = existing.title;
      } else {
        // Generate new ID (e.g., max existing ID + 1)
        const maxId = categories.length > 0 ? Math.max(...categories.map(c => c.id)) : 9;
        finalCategoryId = Math.max(maxId + 1, 10);
        finalCategoryName = cleanName;
      }
    } else {
      const cat = categories.find(c => c.id === formData.categoryId);
      finalCategoryName = cat ? cat.title : 'Dokumen Tambahan';
    }

    const newDoc: DocumentItem = {
      id: formData.code || `custom-${Date.now()}`,
      code: formData.code,
      docNumber: formData.docNumber || undefined,
      title: formData.title,
      categoryId: finalCategoryId,
      categoryName: finalCategoryName,
      subCategory: formData.subCategory || finalCategoryName || 'Umum',
      link: formData.link,
      status: formData.status,
      revision: formData.revision,
      effectiveDate: formData.effectiveDate,
      notes: formData.notes,
      obsoleteReason: formData.obsoleteReason,
      replacedByCode: formData.replacedByCode,
      pageCount: formData.pageCount ? Number(formData.pageCount) : undefined,
      revisionHistory: [
        {
          id: `rev-00-${Date.now()}`,
          revisionNumber: formData.revision || 'Rev. 00',
          revisionDate: formData.effectiveDate || new Date().toISOString().split('T')[0],
          sectionOrPage: 'Seluruh Isi Dokumen',
          changeDescription: 'Penerbitan dan Penetapan Dokumen Perdana Sistem SPPG HACCP',
          reason: formData.notes || 'Pengesahan dokumen baru standar operasi SPPG',
          approvedBy: 'Kepala SPPG & Ketua Tim HACCP'
        }
      ]
    };

    onAddDocument(newDoc);
    onClose();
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
              <Plus className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Tambah Dokumen / Rekaman HACCP Baru</h3>
              <p className="text-xs text-sky-200">Masukkan entri baru ke dalam Daftar Induk SPPG Bandung Barat Cipongkor Sarinagen</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-blue-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                No. Induk (Code) <span className="text-blue-600">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 font-mono text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-blue-700"
                placeholder="1.1 atau 4.50"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Kode / No. Dokumen Master
              </label>
              <input
                type="text"
                value={formData.docNumber}
                onChange={(e) => setFormData({ ...formData, docNumber: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 font-mono text-sm text-slate-900 focus:ring-2 focus:ring-blue-700"
                placeholder="01/SKB-SPPG/HACCP/VII/2026"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Kategori Utama (Bab)
              </label>
              <select
                value={isCustomCategory ? 'custom' : formData.categoryId}
                onChange={(e) => {
                  if (e.target.value === 'custom') {
                    setIsCustomCategory(true);
                  } else {
                    setIsCustomCategory(false);
                    setFormData({ ...formData, categoryId: parseInt(e.target.value) });
                  }
                }}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-blue-700 bg-white"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {/^\d+\./.test(cat.title) ? cat.title : `${cat.id}. ${cat.title}`}
                  </option>
                ))}
                <option value="custom" className="font-bold text-blue-700">
                  + Input Kategori Kustom Baru...
                </option>
              </select>

              {isCustomCategory && (
                <div className="mt-2.5 p-3 bg-purple-50 rounded-xl border border-purple-200 animate-in fade-in duration-150 space-y-1.5">
                  <label className="block text-xs font-bold text-purple-900 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                    Nama Kategori Utama (BAB) Baru
                  </label>
                  <input
                    type="text"
                    required={isCustomCategory}
                    value={customCategoryName}
                    onChange={(e) => setCustomCategoryName(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-purple-300 bg-white text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-purple-600"
                    placeholder="Contoh: 8. Dokumen Tambahan Khusus / Penunjang"
                  />
                  <p className="text-[11px] text-purple-700 font-medium">
                    Kategori kustom ini akan otomatis disimpan di master dan sinkron ke Cloud Firebase.
                  </p>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Judul Dokumen / Rekaman <span className="text-blue-600">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-blue-700"
              placeholder="Contoh: SOP Penanganan Alergen Spesifik SPPG Bandung Barat Cipongkor Sarinagen"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Sub-Kategori / Seksi
            </label>
            <input
              type="text"
              value={formData.subCategory}
              onChange={(e) => setFormData({ ...formData, subCategory: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:ring-2 focus:ring-blue-700"
              placeholder="Contoh: A. Higiene dan Personel"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Link Tautan Google Drive (Opsional)
              </label>
              <input
                type="url"
                value={formData.link}
                onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 font-mono text-sm text-slate-900 focus:ring-2 focus:ring-blue-700"
                placeholder="https://drive.google.com/file/d/..."
              />
            </div>

            {Number(formData.categoryId) < 6 && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-blue-600" /> Jumlah Halaman (Opsional)
                </label>
                <input
                  type="number"
                  min="1"
                  max="999"
                  value={formData.pageCount}
                  onChange={(e) => setFormData({ ...formData, pageCount: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-blue-700"
                  placeholder="Contoh: 4"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Status Dokumen
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as DocumentStatus })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-blue-700"
              >
                <option value="Aktif">Aktif</option>
                <option value="Draf">Draf</option>
                <option value="Dalam Review">Dalam Review</option>
                <option value="Arsip">Arsip</option>
                <option value="Kadaluwarsa">Kadaluwarsa / Obsolete</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Revisi
              </label>
              <input
                type="text"
                value={formData.revision}
                onChange={(e) => setFormData({ ...formData, revision: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono text-slate-900 focus:ring-2 focus:ring-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Tanggal Berlaku
              </label>
              <input
                type="text"
                value={formData.effectiveDate}
                onChange={(e) => setFormData({ ...formData, effectiveDate: e.target.value })}
                placeholder="13 Juli 2026"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-blue-700"
              />
            </div>
          </div>

          {/* Obsolete Reason & Replacement Code */}
          {formData.status === 'Kadaluwarsa' && (
            <div className="bg-amber-50/80 p-4 rounded-xl border border-amber-300 space-y-3 animate-in fade-in duration-150">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-xs uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-amber-600"></span>
                <span>Keterangan Dokumen Kadaluwarsa / Pengajuan Revisi</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Alasan Menjadi Obsolete / Kadaluwarsa (No. Pengajuan Revisi & Detail Perubahan)
                </label>
                <textarea
                  rows={2}
                  value={formData.obsoleteReason || ''}
                  onChange={(e) => setFormData({ ...formData, obsoleteReason: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-amber-300 bg-white focus:ring-2 focus:ring-amber-600 text-slate-900 text-sm font-medium"
                  placeholder="Contoh: Dinyatakan kadaluwarsa setelah disetujuinya Pengajuan Revisi Dokumen No. PRV-2025-001 oleh Tim HACCP..."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Kode / Revisi Dokumen Pengganti (Aktif)
                </label>
                <input
                  type="text"
                  value={formData.replacedByCode || ''}
                  onChange={(e) => setFormData({ ...formData, replacedByCode: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-amber-300 bg-white focus:ring-2 focus:ring-amber-600 text-slate-900 text-sm font-mono"
                  placeholder="Contoh: 4.5 (Rev. 01)"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Catatan
            </label>
            <input
              type="text"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:ring-2 focus:ring-blue-700"
              placeholder="Keterangan lokasi fisik / PIC"
            />
          </div>

          {/* Action Footer */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-colors shadow-2xs flex items-center gap-2"
            >
              <Plus className="w-4 h-4 text-amber-300" />
              Tambahkan Dokumen
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
