import React, { useState, useEffect } from 'react';
import { X, ExternalLink, Link2, Save, FileText, Sparkles } from 'lucide-react';
import { CategoryInfo, DocumentItem, DocumentStatus } from '../types';
import { CATEGORIES_INFO } from '../data/haccpData';

interface EditLinkModalProps {
  document: DocumentItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedDoc: DocumentItem) => void;
  categories?: CategoryInfo[];
}

export const EditLinkModal: React.FC<EditLinkModalProps> = ({
  document,
  isOpen,
  onClose,
  onSave,
  categories = CATEGORIES_INFO
}) => {
  const [formData, setFormData] = useState<DocumentItem | null>(document);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryName, setCustomCategoryName] = useState('');

  useEffect(() => {
    if (document) {
      setFormData({ ...document });
      // Check if current document category is standard or custom
      const isKnown = categories.some(c => c.id === document.categoryId);
      if (!isKnown && document.categoryName) {
        setIsCustomCategory(true);
        setCustomCategoryName(document.categoryName);
      } else {
        setIsCustomCategory(false);
        setCustomCategoryName('');
      }
    }
  }, [document, categories]);

  if (!isOpen || !document || !formData) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let updatedDoc = { ...formData };

    if (isCustomCategory && customCategoryName.trim()) {
      const cleanName = customCategoryName.trim();
      const existing = categories.find(c => c.title.toLowerCase() === cleanName.toLowerCase());
      if (existing) {
        updatedDoc.categoryId = existing.id;
        updatedDoc.categoryName = existing.title;
      } else {
        const maxId = categories.length > 0 ? Math.max(...categories.map(c => c.id)) : 7;
        updatedDoc.categoryId = Math.max(maxId + 1, 8);
        updatedDoc.categoryName = cleanName;
      }
    }

    onSave(updatedDoc);
    onClose();
  };

  const isGoogleDriveLink = formData.link.includes('drive.google.com');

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
              <FileText className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <span className="text-xs font-mono font-semibold text-amber-300 bg-blue-900 px-2 py-0.5 rounded border border-blue-800">
                KODE {formData.code}
              </span>
              <h2 className="text-lg font-bold text-white mt-0.5">Edit Link & Detail Dokumen</h2>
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
          
          {/* Document Title */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Nama Dokumen / Rekaman <span className="text-blue-600">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-700 focus:border-blue-700 text-slate-900 text-sm font-medium"
              placeholder="Contoh: SOP Cuci Tangan"
            />
          </div>

          {/* Link URL Google Drive */}
          <div className="bg-sky-50/60 p-4 rounded-xl border border-sky-200 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-blue-950 flex items-center gap-1.5">
                <Link2 className="w-4 h-4 text-blue-800" />
                Tautan / Link Google Drive Dokumen
              </label>
              {formData.link && (
                <a
                  href={formData.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-800 hover:text-blue-950 hover:underline"
                >
                  Buka Link <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            <input
              type="text"
              value={formData.link}
              onChange={(e) => setFormData({ ...formData, link: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-sky-300 bg-white focus:ring-2 focus:ring-blue-700 focus:border-blue-700 text-slate-900 text-sm font-mono"
              placeholder="https://drive.google.com/file/d/.../view?usp=sharing"
            />
            
            <p className="text-xs text-slate-500">
              Tempelkan link Google Drive (akses &quot;Siapa saja yang memiliki link bisa melihat&quot;) atau link PDF/Word eksternal.
            </p>
          </div>

          {/* Code, Doc Number & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                No. Induk (Code)
              </label>
              <input
                type="text"
                required
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-700 focus:border-blue-700 text-slate-900 text-sm font-mono font-semibold"
                placeholder="1.1"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Kode / No. Dokumen Master
              </label>
              <input
                type="text"
                value={formData.docNumber || ''}
                onChange={(e) => setFormData({ ...formData, docNumber: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-700 focus:border-blue-700 text-slate-900 text-sm font-mono"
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
                    const catId = parseInt(e.target.value);
                    const cat = categories.find(c => c.id === catId);
                    setFormData({
                      ...formData,
                      categoryId: catId,
                      categoryName: cat ? cat.title : formData.categoryName
                    });
                  }
                }}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-700 focus:border-blue-700 text-slate-900 text-sm font-medium bg-white"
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
                    Kategori kustom ini akan tersimpan ke master dan terhubung ke Cloud Firebase.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Subcategory & Page Count */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Sub-Kategori / Seksi
              </label>
              <input
                type="text"
                value={formData.subCategory || ''}
                onChange={(e) => setFormData({ ...formData, subCategory: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-700 focus:border-blue-700 text-slate-900 text-sm"
                placeholder="Contoh: B. Higiene dan Personel"
              />
            </div>

            {Number(formData.categoryId || document?.categoryId) < 6 && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-blue-600" /> Jumlah Halaman
                </label>
                <input
                  type="number"
                  min="1"
                  max="999"
                  value={formData.pageCount || ''}
                  onChange={(e) => setFormData({ ...formData, pageCount: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-700 focus:border-blue-700 text-slate-900 text-sm font-semibold"
                  placeholder="Contoh: 4"
                />
              </div>
            )}
          </div>

          {/* Status, Revision, Effective Date */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Status Dokumen
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as DocumentStatus })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-700 focus:border-blue-700 text-slate-900 text-sm font-medium"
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
                Revisi / Versi
              </label>
              <input
                type="text"
                value={formData.revision}
                onChange={(e) => setFormData({ ...formData, revision: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-700 focus:border-blue-700 text-slate-900 text-sm font-mono"
                placeholder="Rev. 00"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Tanggal Berlaku
              </label>
              <input
                type="text"
                value={formData.effectiveDate || ''}
                onChange={(e) => setFormData({ ...formData, effectiveDate: e.target.value })}
                placeholder="13 Juli 2026"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-700 focus:border-blue-700 text-slate-900 text-sm font-medium"
              />
            </div>
          </div>

          {/* Obsolete Reason & Replacement Code (Conditional / Highlighted when Kadaluwarsa) */}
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
                  placeholder="Contoh: Dinyatakan kadaluwarsa setelah disetujuinya Pengajuan Revisi Dokumen No. PRV-2025-001 oleh Tim HACCP karena penyesuaian alur 6 langkah cuci tangan standar baku..."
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

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Catatan / Keterangan Tambahan
            </label>
            <textarea
              rows={2}
              value={formData.notes || ''}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-700 focus:border-blue-700 text-slate-900 text-sm"
              placeholder="Catatan penanggung jawab, lokasi fisik file, atau riwayat perbaikan..."
            />
          </div>

          {/* Buttons Footer */}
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
              <Save className="w-4 h-4 text-amber-300" />
              Simpan Perubahan
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
