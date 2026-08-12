import React, { useState } from 'react';
import { X, Edit2, Trash2, Plus, Sparkles, AlertTriangle, Layers, Save } from 'lucide-react';
import { CategoryInfo, DocumentItem } from '../types';

interface ManageCategoriesModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: CategoryInfo[];
  documents: DocumentItem[];
  onRenameCategory: (categoryId: number, newTitle: string) => Promise<void>;
  onDeleteCategory: (categoryId: number, targetReassignCategoryId?: number) => Promise<void>;
  onAddCategory: (newTitle: string) => Promise<void>;
}

export const ManageCategoriesModal: React.FC<ManageCategoriesModalProps> = ({
  isOpen,
  onClose,
  categories,
  documents,
  onRenameCategory,
  onDeleteCategory,
  onAddCategory
}) => {
  const [editingCatId, setEditingCatId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [deletingCat, setDeletingCat] = useState<CategoryInfo | null>(null);
  const [reassignTargetId, setReassignTargetId] = useState<number>(1);
  const [deleteOption, setDeleteOption] = useState<'reassign' | 'deleteAll'>('reassign');

  const [newCatTitle, setNewCatTitle] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const startEdit = (cat: CategoryInfo) => {
    setEditingCatId(cat.id);
    setEditingTitle(cat.title);
  };

  const handleSaveRename = async (catId: number) => {
    if (!editingTitle.trim()) return;
    setIsSubmitting(true);
    try {
      await onRenameCategory(catId, editingTitle.trim());
      setEditingCatId(null);
    } catch (err) {
      console.error(err);
      alert('Gagal mengedit nama kategori.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddNew = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatTitle.trim()) return;
    setIsSubmitting(true);
    try {
      await onAddCategory(newCatTitle.trim());
      setNewCatTitle('');
      setIsAdding(false);
    } catch (err) {
      console.error(err);
      alert('Gagal menambahkan kategori.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const startDelete = (cat: CategoryInfo) => {
    setDeletingCat(cat);
    // Pick first available other category as default reassign target
    const fallback = categories.find(c => c.id !== cat.id);
    if (fallback) {
      setReassignTargetId(fallback.id);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCat) return;
    setIsSubmitting(true);
    try {
      if (deleteOption === 'reassign') {
        await onDeleteCategory(deletingCat.id, reassignTargetId);
      } else {
        await onDeleteCategory(deletingCat.id, undefined);
      }
      setDeletingCat(null);
    } catch (err) {
      console.error(err);
      alert('Gagal menghapus kategori.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
        
        {/* Modal Header */}
        <div className="p-5 bg-gradient-to-r from-blue-900 to-indigo-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-800/60 rounded-xl border border-blue-700">
              <Layers className="w-5 h-5 text-blue-200" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight">Kelola Bab / Kategori Utama</h3>
              <p className="text-xs text-blue-200 mt-0.5">Edit nama Bab atau hapus Kategori Dokumen Master</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-blue-800/80 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          
          {/* Add New Category Toggle / Form */}
          {!isAdding ? (
            <button
              onClick={() => setIsAdding(true)}
              className="w-full py-2.5 px-4 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors active:scale-98"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Kategori Bab Baru</span>
            </button>
          ) : (
            <form onSubmit={handleAddNew} className="p-4 bg-purple-50 border border-purple-200 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  Tambah Bab / Kategori Baru
                </span>
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="text-xs text-slate-500 hover:text-slate-800"
                >
                  Batal
                </button>
              </div>
              <input
                type="text"
                required
                value={newCatTitle}
                onChange={(e) => setNewCatTitle(e.target.value)}
                placeholder="Contoh: 9. Dokumen Sistem Kemitraan & Audit"
                className="w-full px-3.5 py-2 rounded-lg border border-purple-300 text-sm font-semibold bg-white focus:ring-2 focus:ring-purple-600 focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200/60 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !newCatTitle.trim()}
                  className="px-4 py-1.5 text-xs font-bold bg-purple-700 hover:bg-purple-800 text-white rounded-lg transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Kategori'}
                </button>
              </div>
            </form>
          )}

          {/* List of Categories */}
          <div className="space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400 block px-1">
              Daftar Bab Terdaftar ({categories.length})
            </span>

            {categories.map((cat) => {
              const docCount = documents.filter(d => d.categoryId === cat.id).length;
              const isEditingThis = editingCatId === cat.id;

              return (
                <div
                  key={cat.id}
                  className="p-3 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl flex items-center justify-between gap-3 transition-colors"
                >
                  {isEditingThis ? (
                    <div className="flex-1 flex items-center gap-2">
                      <input
                        type="text"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        className="flex-1 px-3 py-1.5 text-sm font-semibold border border-blue-400 rounded-lg bg-white focus:ring-2 focus:ring-blue-600 focus:outline-none"
                        autoFocus
                      />
                      <button
                        onClick={() => handleSaveRename(cat.id)}
                        disabled={isSubmitting}
                        className="p-1.5 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors"
                        title="Simpan"
                      >
                        <Save className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingCatId(null)}
                        className="p-1.5 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
                        title="Batal"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-900 font-bold text-xs flex items-center justify-center shrink-0">
                          {cat.id}
                        </span>
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-slate-800 truncate">
                            {cat.title && /^\d+\./.test(cat.title) ? cat.title : `${cat.id}. ${cat.title || ''}`}
                          </h4>
                          <span className="text-[11px] text-slate-500 font-medium">
                            {docCount} Dokumen Terdaftar
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => startEdit(cat)}
                          className="p-2 text-slate-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit Nama Bab"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => startDelete(cat)}
                          className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Hapus Bab Ini"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>

        </div>

        {/* Delete Confirmation Overlay Modal */}
        {deletingCat && (
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4 z-20 animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl p-5 max-w-md w-full border border-slate-200 shadow-2xl space-y-4">
              <div className="flex items-start gap-3 text-rose-600">
                <div className="p-2.5 bg-rose-100 rounded-xl">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-base">Hapus Bab / Kategori?</h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Anda akan menghapus <strong className="text-slate-900">{deletingCat.title}</strong>
                  </p>
                </div>
              </div>

              {/* Check if docs exist */}
              {documents.filter(d => d.categoryId === deletingCat.id).length > 0 ? (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 space-y-3">
                  <p className="text-xs font-semibold text-amber-900">
                    Terdapat {documents.filter(d => d.categoryId === deletingCat.id).length} dokumen di kategori ini. Pilih opsi penanganan dokumen:
                  </p>

                  <div className="space-y-2">
                    <label className="flex items-start gap-2.5 cursor-pointer text-xs font-medium text-slate-800">
                      <input
                        type="radio"
                        name="delOption"
                        checked={deleteOption === 'reassign'}
                        onChange={() => setDeleteOption('reassign')}
                        className="mt-0.5 text-blue-700"
                      />
                      <span>Pindahkan seluruh dokumen ke Bab lain:</span>
                    </label>

                    {deleteOption === 'reassign' && (
                      <select
                        value={reassignTargetId}
                        onChange={(e) => setReassignTargetId(parseInt(e.target.value))}
                        className="w-full px-3 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-lg text-slate-800"
                      >
                        {categories
                          .filter(c => c.id !== deletingCat.id)
                          .map(c => (
                            <option key={c.id} value={c.id}>
                              {c.id}. {c.title}
                            </option>
                          ))}
                      </select>
                    )}

                    <label className="flex items-center gap-2.5 cursor-pointer text-xs font-medium text-rose-700 pt-1">
                      <input
                        type="radio"
                        name="delOption"
                        checked={deleteOption === 'deleteAll'}
                        onChange={() => setDeleteOption('deleteAll')}
                        className="text-rose-600"
                      />
                      <span>Hapus juga seluruh {documents.filter(d => d.categoryId === deletingCat.id).length} dokumen di bab ini secara permanen</span>
                    </label>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200">
                  Tidak ada dokumen di bab ini. Kategori dapat dihapus secara langsung dari sistem.
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setDeletingCat(null)}
                  disabled={isSubmitting}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={handleConfirmDelete}
                  disabled={isSubmitting}
                  className="px-4 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl transition-colors shadow-sm disabled:opacity-50"
                >
                  {isSubmitting ? 'Menghapus...' : 'Ya, Hapus Kategori'}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
