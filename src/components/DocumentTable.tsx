import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  ExternalLink, 
  Edit3, 
  Trash2, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Eye, 
  Copy, 
  Check, 
  LayoutList, 
  LayoutGrid,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Link2,
  FolderOpen,
  Lock,
  History,
  Clock,
  FileSignature,
  X
} from 'lucide-react';
import { CategoryInfo, DocumentItem, DocumentStatus, FilterState, SppgMetadata, UserRole } from '../types';
import { RevisionHistoryModal } from './RevisionHistoryModal';
import { RetentionScheduleModal, getDocRetentionDetails } from './RetentionScheduleModal';
import { DigitalDisposalReportModal } from './DigitalDisposalReportModal';

export function getDocDisplayDetails(doc: DocumentItem) {
  let docNumber = doc.docNumber || '';
  let cleanTitle = doc.title || '';

  if (!docNumber && cleanTitle.includes(' — ')) {
    const parts = cleanTitle.split(' — ');
    if (parts[0].includes('/') || parts[0].includes('SK/') || parts[0].includes('SOP') || parts[0].includes('IK') || parts[0].includes('MAN')) {
      docNumber = parts[0].trim();
      cleanTitle = parts.slice(1).join(' — ').trim();
    }
  }

  return {
    code: doc.code,
    docNumber: docNumber || '-',
    title: cleanTitle
  };
}

interface DocumentTableProps {
  documents: DocumentItem[];
  categories: CategoryInfo[];
  filters: FilterState;
  userRole: UserRole;
  metadata?: SppgMetadata;
  onFilterChange: (newFilters: FilterState) => void;
  onEditDocument: (doc: DocumentItem) => void;
  onPreviewDocument: (doc: DocumentItem) => void;
  onDeleteDocument: (docId: string) => void;
  onOpenAuthModal?: () => void;
}

export const DocumentTable: React.FC<DocumentTableProps> = ({
  documents,
  categories,
  filters,
  userRole,
  metadata,
  onFilterChange,
  onEditDocument,
  onPreviewDocument,
  onDeleteDocument,
  onOpenAuthModal
}) => {
  const [viewMode, setViewMode] = useState<'table' | 'cards'>(
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'cards' : 'table'
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [collapsedCategories, setCollapsedCategories] = useState<Record<number, boolean>>({});
  const [activeRevisionDoc, setActiveRevisionDoc] = useState<DocumentItem | null>(null);
  const [isRetentionModalOpen, setIsRetentionModalOpen] = useState(false);
  const [isDisposalReportOpen, setIsDisposalReportOpen] = useState(false);

  // Helper to format revision and date tag
  const getRevisionInfo = (doc: DocumentItem) => {
    let revText = doc.revision || '00';
    if (!revText.toLowerCase().startsWith('rev')) {
      revText = `Rev. ${revText}`;
    }

    let yearLabel = '';
    if (doc.effectiveDate) {
      if (doc.effectiveDate.includes('-')) {
        yearLabel = doc.effectiveDate.split('-')[0];
      } else {
        yearLabel = doc.effectiveDate;
      }
    } else if (doc.lastUpdated) {
      yearLabel = doc.lastUpdated.split('-')[0] || doc.lastUpdated;
    } else {
      yearLabel = '2023';
    }

    return {
      revText,
      yearLabel,
      fullTag: `${revText} - ${yearLabel}`
    };
  };

  // Toggle Category collapse
  const toggleCategoryCollapse = (catId: number) => {
    setCollapsedCategories(prev => {
      const isCurrentlyCollapsed = prev[catId] ?? (filters.searchQuery ? false : true);
      return {
        ...prev,
        [catId]: !isCurrentlyCollapsed
      };
    });
  };

  // Get available subcategories based on selected category
  const availableSubCategories = useMemo(() => {
    const subSet = new Set<string>();
    documents.forEach(doc => {
      if (filters.categoryId === 'all' || doc.categoryId === filters.categoryId) {
        if (doc.subCategory) {
          subSet.add(doc.subCategory);
        }
      }
    });
    return Array.from(subSet).sort();
  }, [documents, filters.categoryId]);

  // Filter documents
  const filteredDocuments = useMemo(() => {
    return (documents || []).filter(doc => {
      if (!doc) return false;
      // Search query
      if (filters.searchQuery.trim() !== '') {
        const query = filters.searchQuery.toLowerCase();
        const matchesCode = (doc.code || '').toLowerCase().includes(query);
        const matchesTitle = (doc.title || '').toLowerCase().includes(query);
        const matchesSub = (doc.subCategory || '').toLowerCase().includes(query);
        const matchesCat = (doc.categoryName || '').toLowerCase().includes(query);
        const matchesNotes = (doc.notes || '').toLowerCase().includes(query);
        if (!matchesCode && !matchesTitle && !matchesSub && !matchesCat && !matchesNotes) {
          return false;
        }
      }

      // Category filter (comparing numbers)
      if (filters.categoryId !== 'all' && Number(doc.categoryId) !== Number(filters.categoryId)) {
        return false;
      }

      // Subcategory filter
      if (filters.subCategory !== 'all' && doc.subCategory !== filters.subCategory) {
        return false;
      }

      // Link filter
      if (filters.linkFilter === 'has_link' && (!doc.link || doc.link.trim() === '')) {
        return false;
      }
      if (filters.linkFilter === 'no_link' && doc.link && doc.link.trim() !== '') {
        return false;
      }

      // Status filter
      if (filters.statusFilter !== 'all' && doc.status !== filters.statusFilter) {
        return false;
      }

      return true;
    });
  }, [documents, filters]);

  // Group filtered documents by Category
  const groupedDocuments = useMemo(() => {
    const groups: { category: CategoryInfo; docs: DocumentItem[] }[] = [];

    (categories || []).forEach(cat => {
      if (filters.categoryId !== 'all' && Number(cat.id) !== Number(filters.categoryId)) return;

      const catDocs = filteredDocuments.filter(d => Number(d.categoryId) === Number(cat.id));
      if (catDocs.length > 0) {
        groups.push({
          category: cat,
          docs: catDocs
        });
      }
    });

    return groups;
  }, [filteredDocuments, categories, filters.categoryId]);

  const handleCopyLink = (doc: DocumentItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (doc.link) {
      navigator.clipboard.writeText(doc.link);
      setCopiedId(doc.id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  return (
    <div className="space-y-4">
      
      {/* Search & Filter Toolbar */}
      <div className="bg-white rounded-lg p-4 border-2 border-sky-200 shadow-2xs space-y-3">
        
        {/* Row 1: Search Input & View Toggle */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              id="input-search-documents"
              value={filters.searchQuery}
              onChange={(e) => onFilterChange({ ...filters, searchQuery: e.target.value })}
              placeholder="Cari kode (misal 2.1, 4.15), judul dokumen, SOP, CCP, atau kata kunci..."
              className="w-full pl-10 pr-4 py-2 rounded-md border border-sky-300 focus:ring-2 focus:ring-[#0e1d33] focus:border-[#0e1d33] text-xs text-slate-900 font-semibold placeholder-slate-400 bg-sky-50/30"
            />
            {filters.searchQuery && (
              <button
                onClick={() => onFilterChange({ ...filters, searchQuery: '' })}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-500 hover:text-slate-700 bg-sky-100 rounded px-1.5 py-0.5"
              >
                Clear
              </button>
            )}
          </div>

          {/* Layout Toggle */}
          <div className="flex items-center gap-1 bg-sky-100 p-1 rounded-md self-end sm:self-auto border border-sky-300">
            <button
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-extrabold transition-all ${
                viewMode === 'table'
                  ? 'bg-[#0e1d33] text-white shadow-2xs border border-[#e5a93c]'
                  : 'text-[#0e1d33] hover:text-black'
              }`}
            >
              <LayoutList className="w-3.5 h-3.5" />
              <span>Tabel</span>
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-extrabold transition-all ${
                viewMode === 'cards'
                  ? 'bg-[#0e1d33] text-white shadow-2xs border border-[#e5a93c]'
                  : 'text-[#0e1d33] hover:text-black'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Kartu HP</span>
            </button>
          </div>

        </div>

        {/* Row 2: Select Filters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
          
          {/* Category Selector */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
              Kategori Utama
            </label>
            <select
              value={filters.categoryId}
              onChange={(e) => {
                const val = e.target.value === 'all' ? 'all' : parseInt(e.target.value);
                onFilterChange({ ...filters, categoryId: val, subCategory: 'all' });
              }}
              className="w-full px-2.5 py-1.5 rounded border border-slate-300 text-xs text-slate-800 font-medium focus:ring-1 focus:ring-blue-800 bg-white"
            >
              <option value="all">Semua Kategori (1-9)</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.id}. {cat.title}
                </option>
              ))}
            </select>
          </div>

          {/* Subcategory Selector */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
              Sub-Kategori / Seksi
            </label>
            <select
              value={filters.subCategory}
              onChange={(e) => onFilterChange({ ...filters, subCategory: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded border border-slate-300 text-xs text-slate-800 font-medium focus:ring-1 focus:ring-blue-800 bg-white"
            >
              <option value="all">Semua Sub-Kategori</option>
              {availableSubCategories.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>

          {/* Link Status Filter */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
              Filter Tautan Drive
            </label>
            <select
              value={filters.linkFilter}
              onChange={(e) => onFilterChange({ ...filters, linkFilter: e.target.value as any })}
              className="w-full px-2.5 py-1.5 rounded border border-slate-300 text-xs text-slate-800 font-medium focus:ring-1 focus:ring-blue-800 bg-white"
            >
              <option value="all">Semua Dokumen</option>
              <option value="has_link">Ada Link Drive</option>
              <option value="no_link">Belum Ada Link</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
              Status Dokumen
            </label>
            <select
              value={filters.statusFilter}
              onChange={(e) => onFilterChange({ ...filters, statusFilter: e.target.value as any })}
              className="w-full px-2.5 py-1.5 rounded border border-slate-300 text-xs text-slate-800 font-medium focus:ring-1 focus:ring-blue-800 bg-white"
            >
              <option value="all">Semua Status</option>
              <option value="Aktif">Aktif</option>
              <option value="Draf">Draf</option>
              <option value="Dalam Review">Dalam Review</option>
              <option value="Arsip">Arsip</option>
              <option value="Kadaluwarsa">Kadaluwarsa / Obsolete</option>
            </select>
          </div>

        </div>

      </div>

      {/* Filter Result Stats Bar */}
      <div className="flex items-center justify-between text-xs text-slate-600 px-1">
        <div>
          Menampilkan <span className="font-bold text-slate-900">{filteredDocuments.length}</span> dari {documents.length} dokumen
          {filters.searchQuery && <span> untuk kata kunci &quot;<span className="font-semibold text-emerald-700">{filters.searchQuery}</span>&quot;</span>}
        </div>

        {(filters.searchQuery || filters.categoryId !== 'all' || filters.subCategory !== 'all' || filters.linkFilter !== 'all' || filters.statusFilter !== 'all') && (
          <button
            onClick={() => onFilterChange({
              searchQuery: '',
              categoryId: 'all',
              subCategory: 'all',
              linkFilter: 'all',
              statusFilter: 'all'
            })}
            className="text-emerald-700 hover:text-emerald-800 font-semibold hover:underline"
          >
            Reset Semua Filter
          </button>
        )}
      </div>

      {/* Main Document Content */}
      {groupedDocuments.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <FolderOpen className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800">Tidak ada dokumen yang ditemukan</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Coba ubah kata kunci pencarian atau sesuaikan opsi filter di atas.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedDocuments.map(({ category, docs }) => {
            const isCollapsed = collapsedCategories[category.id] ?? (filters.searchQuery ? false : true);
            const categoryLinkedCount = docs.filter(d => d.link && d.link.trim() !== '').length;
            const showPageCountCol = Number(category.id) >= 1 && Number(category.id) <= 5;
            const showDocNumberCol = Number(category.id) !== 7 && Number(category.id) !== 8;
            const categoryTotalPages = showPageCountCol 
              ? docs.reduce((acc, d) => acc + (d.link && d.link.trim() !== '' ? (d.pageCount || 1) : 0), 0)
              : 0;

            return (
              <div 
                key={category.id} 
                className="bg-white rounded-lg border border-slate-200 shadow-2xs overflow-hidden transition-all"
              >
                {/* Category Group Header */}
                <div 
                  onClick={() => toggleCategoryCollapse(category.id)}
                  className="bg-[#0e1d33] text-white px-5 py-3 flex items-center justify-between cursor-pointer hover:bg-[#162a4a] transition-colors select-none border-b-2 border-[#e5a93c]"
                >
                  <div className="flex items-center space-x-3">
                    <button className="text-sky-200 hover:text-white transition-colors">
                      {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    <span className="w-6 h-6 rounded bg-[#162a4a] text-[#e5a93c] text-xs font-black flex items-center justify-center border border-amber-400/60">
                      {category.id}
                    </span>
                    <div>
                      <h3 className="text-sm font-black text-white">
                        {category.title}
                      </h3>
                      <p className="text-[11px] text-sky-200/90 hidden sm:block mt-0.5 font-medium">
                        {category.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {Number(category.id) === 9 && (
                      <>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsRetentionModalOpen(true);
                          }}
                          className="px-2.5 py-1 rounded-md text-[11px] font-extrabold bg-amber-400 hover:bg-amber-300 text-blue-950 border border-amber-500 shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 whitespace-nowrap"
                          title="Klik untuk melihat Matriks Masa Simpan (Retensi) & Jadwal Pemusnahan Rekaman Mutu"
                        >
                          <Clock className="w-3.5 h-3.5 text-blue-950 shrink-0" />
                          <span className="hidden sm:inline">Matriks Retensi Rekaman</span>
                          <span className="sm:hidden">Retensi</span>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsDisposalReportOpen(true);
                          }}
                          className="px-2.5 py-1 rounded-md text-[11px] font-extrabold bg-rose-600 hover:bg-rose-500 text-white border border-rose-400 shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 whitespace-nowrap"
                          title="Klik untuk membuat / mencetak Berita Acara Pemusnahan Rekaman Mutu Digital (FRM/SPPG-SRG/DOK-05)"
                        >
                          <FileSignature className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                          <span className="hidden sm:inline">Berita Acara Pemusnahan</span>
                          <span className="sm:hidden">BA Pemusnahan</span>
                        </button>
                      </>
                    )}
                    {showPageCountCol && categoryTotalPages > 0 && (
                      <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-[#162a4a] text-sky-200 border border-blue-800 font-mono flex items-center gap-1">
                        <FileText className="w-3 h-3 text-sky-300" />
                        {categoryTotalPages} Hal.
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-[#162a4a] text-slate-200 border border-blue-800">
                      {docs.length} Dokumen
                    </span>
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-[#162a4a] text-amber-300 border border-blue-800 font-mono">
                      {categoryLinkedCount} Terlink
                    </span>
                  </div>
                </div>

                {/* Category Body */}
                {!isCollapsed && (
                  <div>
                    {viewMode === 'table' ? (
                      /* Table View */
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                              <th className="py-3 px-3 text-center w-14">No.</th>
                              {showDocNumberCol && (
                                <th className="py-3 px-3 text-left whitespace-nowrap">Kode / No. Dokumen</th>
                              )}
                              <th className="py-3 px-4 min-w-[240px]">Nama Dokumen / Rekaman HACCP</th>
                              <th className="py-3 px-4">Sub-Kategori / Seksi</th>
                              {showPageCountCol && (
                                <th className="py-3 px-3 text-center w-20 whitespace-nowrap">Jml Hal.</th>
                              )}
                              <th className="py-3 px-4 text-center w-32">Revisi / Riwayat</th>
                              <th className="py-3 px-4 text-center w-24">Status</th>
                              <th className="py-3 px-4 text-center w-28">Tautan Drive</th>
                              <th className="py-3 px-4 text-center w-36">Aksi</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {docs.map((doc) => {
                              const hasLink = doc.link && doc.link.trim() !== '';
                              const revInfo = getRevisionInfo(doc);
                              const details = getDocDisplayDetails(doc);

                              return (
                                <tr key={doc.id} className="hover:bg-slate-50/80 transition-colors">
                                  {/* Code / No. Induk */}
                                  <td className="py-3 px-3 text-center font-mono font-extrabold">
                                    <div className="flex flex-col items-center justify-center gap-1">
                                      <span className={`px-2 py-0.5 rounded text-xs inline-block ${
                                        doc.status === 'Kadaluwarsa'
                                          ? 'bg-amber-100 text-amber-950 border border-amber-300 line-through decoration-amber-700 font-black'
                                          : 'text-blue-950 bg-sky-50/80 border border-sky-200 font-extrabold'
                                      }`}>
                                        {doc.code}
                                      </span>

                                      {doc.replacedByCode && (
                                        <span className="text-[10px] font-mono font-extrabold text-blue-900 bg-sky-100 px-1.5 py-0.5 rounded border border-sky-200 whitespace-nowrap" title="Dokumen Pengganti yang Aktif">
                                          ➜ {doc.replacedByCode}
                                        </span>
                                      )}
                                    </div>
                                  </td>

                                  {/* Kode / No. Dokumen Legal Master */}
                                  {showDocNumberCol && (
                                    <td className="py-3 px-3 font-mono text-xs whitespace-nowrap">
                                      {details.docNumber !== '-' ? (
                                        <span className="px-2 py-1 rounded-md bg-blue-50 text-blue-950 border border-blue-200/80 font-extrabold font-mono inline-block text-[11px] leading-tight whitespace-nowrap">
                                          {details.docNumber}
                                        </span>
                                      ) : (
                                        <span className="text-slate-400 font-mono text-xs text-center block">-</span>
                                      )}
                                    </td>
                                  )}

                                  {/* Title */}
                                  <td className="py-3 px-4">
                                    <div className="flex flex-wrap items-center gap-1.5 font-bold text-slate-900 text-xs sm:text-sm leading-snug">
                                      <span>{details.title}</span>
                                      {doc.status === 'Kadaluwarsa' && (
                                        <span className="px-2 py-0.5 rounded text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-300 uppercase tracking-wider">
                                          Obsolete / Kadaluwarsa
                                        </span>
                                      )}
                                    </div>

                                    {doc.obsoleteReason && (
                                      <div className="mt-1.5 p-2 rounded bg-amber-50 border border-amber-200 text-[11px] text-amber-950 font-medium leading-relaxed">
                                        <span className="font-extrabold text-amber-900 mr-1">
                                          ⚠️ Alasan Kadaluwarsa (Revisi Dokumen):
                                        </span>
                                        {doc.obsoleteReason}
                                        {doc.replacedByCode && (
                                          <span className="ml-1.5 inline-block font-mono font-bold text-blue-900 bg-sky-100 px-1.5 py-0.5 rounded border border-sky-200">
                                            Pengganti: {doc.replacedByCode}
                                          </span>
                                        )}
                                      </div>
                                    )}

                                    {doc.notes && (
                                      <div className="text-[11px] text-slate-500 mt-0.5 italic">
                                        Catatan: {doc.notes}
                                      </div>
                                    )}

                                    {Number(doc.categoryId) === 9 && (
                                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px]">
                                        <span className="font-extrabold text-blue-950 bg-sky-100 px-2 py-0.5 rounded border border-sky-200 shadow-2xs" title="Masa simpan rekaman terisi sejak pengisian">
                                          ⏱️ Masa Simpan: {getDocRetentionDetails(doc).period}
                                        </span>
                                        <span className="text-slate-600 font-medium truncate max-w-xs" title={`Cara Pemusnahan: ${getDocRetentionDetails(doc).method}`}>
                                          • Pemusnahan: {getDocRetentionDetails(doc).method}
                                        </span>
                                      </div>
                                    )}
                                  </td>

                                  {/* Subcategory */}
                                  <td className="py-3 px-4 text-slate-600 font-medium text-xs">
                                    {doc.subCategory || '-'}
                                  </td>

                                  {/* Page Count Column (Only for Category 1-5) */}
                                  {showPageCountCol && (
                                    <td className="py-3 px-3 text-center">
                                      {hasLink ? (
                                        <span className="inline-flex items-center gap-1 bg-sky-50 text-blue-900 border border-sky-200 px-2 py-0.5 rounded text-xs font-extrabold font-mono" title={`${doc.pageCount || 1} Halaman Dokumen`}>
                                          <FileText className="w-3 h-3 text-blue-600" />
                                          {doc.pageCount || 1} Hal.
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-500 border border-slate-200 px-2 py-0.5 rounded text-xs font-extrabold font-mono" title="Belum Ada Link (0 Hal.)">
                                          <FileText className="w-3 h-3 text-slate-400" />
                                          0 Hal.
                                        </span>
                                      )}
                                    </td>
                                  )}

                                  {/* Revision & History Tooltip */}
                                  <td className="py-3 px-4 text-center">
                                    <div className="relative group inline-block">
                                      <button
                                        onClick={() => setActiveRevisionDoc(doc)}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono font-bold bg-slate-100 hover:bg-sky-100 text-slate-800 hover:text-blue-950 border border-slate-200 hover:border-sky-300 transition-all shadow-2xs cursor-pointer active:scale-95 whitespace-nowrap"
                                        title="Klik untuk melihat detail lengkap riwayat revisi"
                                      >
                                        <History className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                                        <span>{revInfo.fullTag}</span>
                                      </button>

                                      {/* Tooltip Hover Preview */}
                                      <div className="absolute z-30 bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-60 p-3 bg-slate-900 text-white rounded-xl shadow-xl text-left text-[11px] space-y-1.5 pointer-events-none border border-slate-700 animate-in fade-in duration-150">
                                        <div className="flex items-center justify-between border-b border-slate-700 pb-1">
                                          <span className="font-extrabold text-amber-400 flex items-center gap-1">
                                            <History className="w-3 h-3 text-amber-400" /> Riwayat Revisi
                                          </span>
                                          <span className="font-mono text-[10px] text-slate-400">{doc.code}</span>
                                        </div>
                                        <div className="space-y-1 text-slate-300">
                                          <p><strong className="text-white">Nomor Versi:</strong> {revInfo.revText}</p>
                                          <p><strong className="text-white">Tgl Penetapan:</strong> {doc.effectiveDate || '10 Jan 2025'}</p>
                                          <p><strong className="text-white">Status:</strong> {doc.status}</p>
                                          {doc.obsoleteReason && (
                                            <p className="text-amber-300 text-[10px] bg-amber-950/80 p-1.5 rounded border border-amber-800/80 mt-1">
                                              ⚠️ {doc.obsoleteReason}
                                            </p>
                                          )}
                                        </div>
                                        <p className="text-[9px] text-sky-300 text-center pt-0.5 font-medium">
                                          (Klik untuk melihat riwayat lengkap)
                                        </p>
                                      </div>
                                    </div>
                                  </td>

                                  {/* Status Badge */}
                                  <td className="py-3 px-4 text-center">
                                    <span className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded ${
                                      doc.status === 'Aktif' 
                                        ? 'bg-sky-50 text-blue-950 border border-sky-200' 
                                        : doc.status === 'Draf'
                                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                        : doc.status === 'Kadaluwarsa'
                                        ? 'bg-amber-100 text-amber-900 border border-amber-300 font-black'
                                        : 'bg-slate-100 text-slate-600 border border-slate-200'
                                    }`}>
                                      {doc.status}
                                    </span>
                                  </td>

                                  {/* Drive Link Status */}
                                  <td className="py-3 px-4 text-center">
                                    {doc.adminOnly && userRole !== 'admin' ? (
                                      <button
                                        onClick={onOpenAuthModal}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 transition-colors active:scale-95 cursor-pointer"
                                        title="Folder Word-Edit khusus Akun Admin (Klik untuk Login)"
                                      >
                                        <Lock className="w-3.5 h-3.5 text-amber-600" />
                                        <span>Khusus Admin</span>
                                      </button>
                                    ) : hasLink ? (
                                      <button
                                        onClick={() => onPreviewDocument(doc)}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold text-blue-950 bg-sky-50 hover:bg-sky-100 border border-sky-200 transition-colors active:scale-95"
                                        title="Buka Preview Dokumen"
                                      >
                                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-700" />
                                        <span>{doc.adminOnly ? 'Folder Admin' : 'Lihat Drive'}</span>
                                      </button>
                                    ) : userRole === 'admin' ? (
                                      <button
                                        onClick={() => onEditDocument(doc)}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 transition-colors active:scale-95"
                                        title="Klik untuk memasukkan link Google Drive"
                                      >
                                        <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                                        <span>+ Set Link</span>
                                      </button>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium text-slate-400 bg-slate-100 border border-slate-200">
                                        Belum Ada Link
                                      </span>
                                    )}
                                  </td>

                                  {/* Action Buttons */}
                                  <td className="py-3 px-4 text-center">
                                    <div className="flex items-center justify-center space-x-1">
                                      {hasLink && (
                                        <>
                                          {doc.adminOnly && userRole !== 'admin' ? (
                                            <button
                                              onClick={onOpenAuthModal}
                                              className="p-1.5 rounded text-amber-600 hover:text-amber-800 hover:bg-amber-50 transition-colors"
                                              title="Folder khusus Akun Admin (Klik untuk Login Admin)"
                                            >
                                              <Lock className="w-4 h-4" />
                                            </button>
                                          ) : (
                                            <>
                                              <button
                                                onClick={() => onPreviewDocument(doc)}
                                                className="p-1.5 rounded text-slate-500 hover:text-blue-900 hover:bg-sky-50 transition-colors"
                                                title="Pratinjau Dokumen PDF/Drive"
                                              >
                                                <Eye className="w-4 h-4" />
                                              </button>

                                              <a
                                                href={doc.link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="p-1.5 rounded text-slate-500 hover:text-blue-900 hover:bg-sky-50 transition-colors"
                                                title="Buka di Google Drive (Tab Baru)"
                                              >
                                                <ExternalLink className="w-4 h-4" />
                                              </a>

                                              <button
                                                onClick={(e) => handleCopyLink(doc, e)}
                                                className="p-1.5 rounded text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                                                title="Salin Link Google Drive"
                                              >
                                                {copiedId === doc.id ? (
                                                  <Check className="w-4 h-4 text-blue-800" />
                                                ) : (
                                                  <Copy className="w-4 h-4" />
                                                )}
                                              </button>
                                            </>
                                          )}
                                        </>
                                      )}

                                      {userRole === 'admin' ? (
                                        <>
                                          <button
                                            onClick={() => onEditDocument(doc)}
                                            className="p-1.5 rounded text-slate-500 hover:text-amber-700 hover:bg-amber-50 transition-colors"
                                            title="Edit Detail & Tautan"
                                          >
                                            <Edit3 className="w-4 h-4" />
                                          </button>

                                          <button
                                            onClick={() => onDeleteDocument(doc.id)}
                                            className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                            title="Hapus Dokumen"
                                          >
                                            <Trash2 className="w-4 h-4" />
                                          </button>
                                        </>
                                      ) : (
                                        <button
                                          onClick={onOpenAuthModal}
                                          className="p-1.5 rounded text-slate-300 hover:text-amber-700 hover:bg-amber-50 transition-colors"
                                          title="Mode Read Only (Klik untuk Login Admin: Admin123)"
                                        >
                                          <Lock className="w-3.5 h-3.5" />
                                        </button>
                                      )}
                                    </div>
                                  </td>

                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      /* Grid View (Cards for Mobile Phones HP) */
                      <div className="p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {docs.map((doc) => {
                          const hasLink = doc.link && doc.link.trim() !== '';
                          const details = getDocDisplayDetails(doc);

                          return (
                            <div 
                              key={doc.id}
                              className="bg-white rounded-xl border border-slate-200 p-3.5 sm:p-4 shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between space-y-3"
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className={`px-2 py-0.5 rounded text-xs font-mono font-extrabold ${
                                      doc.status === 'Kadaluwarsa'
                                        ? 'bg-amber-100 text-amber-950 border border-amber-300 line-through decoration-amber-700'
                                        : 'bg-blue-950 text-amber-300'
                                    }`}>
                                      No. {doc.code}
                                    </span>
                                    {showDocNumberCol && details.docNumber !== '-' && (
                                      <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-blue-50 text-blue-950 border border-blue-200 whitespace-nowrap">
                                        {details.docNumber}
                                      </span>
                                    )}
                                    {doc.replacedByCode && (
                                      <span className="text-[10px] font-mono font-bold text-blue-900 bg-sky-100 px-1.5 py-0.5 rounded border border-sky-200">
                                        ➜ {doc.replacedByCode}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                                      doc.status === 'Aktif' 
                                        ? 'bg-sky-50 text-blue-950 border border-sky-200' 
                                        : doc.status === 'Kadaluwarsa'
                                        ? 'bg-amber-100 text-amber-900 border border-amber-300 font-extrabold'
                                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                                    }`}>
                                      {doc.status}
                                    </span>
                                    <button
                                      onClick={() => setActiveRevisionDoc(doc)}
                                      className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 hover:bg-sky-100 text-slate-800 border border-slate-200 flex items-center gap-1 active:scale-95"
                                      title="Lihat detail riwayat revisi"
                                    >
                                      <History className="w-3 h-3 text-blue-700 shrink-0" />
                                      <span>{getRevisionInfo(doc).fullTag}</span>
                                    </button>
                                  </div>
                                </div>

                                <div className="flex items-start justify-between gap-2">
                                  <h4 className="font-extrabold text-slate-900 text-sm leading-snug">
                                    {details.title}
                                  </h4>
                                  {showPageCountCol && (
                                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold border inline-flex items-center gap-1 shrink-0 mt-0.5 ${
                                      hasLink ? 'bg-sky-50 text-blue-900 border-sky-200' : 'bg-slate-100 text-slate-500 border-slate-200'
                                    }`} title={hasLink ? `${doc.pageCount || 1} Halaman Dokumen` : 'Belum Ada Link (0 Hal.)'}>
                                      <FileText className="w-3 h-3 text-blue-600" />
                                      {hasLink ? `${doc.pageCount || 1} Hal.` : '0 Hal.'}
                                    </span>
                                  )}
                                </div>

                                <p className="text-xs text-slate-500 font-medium truncate">
                                  {doc.subCategory || doc.categoryName}
                                </p>

                                {Number(doc.categoryId) === 9 && (
                                  <div className="p-2 rounded-lg bg-sky-50 border border-sky-200 text-[11px] text-blue-950 font-medium space-y-0.5">
                                    <span className="font-extrabold text-blue-900 block">⏱️ Masa Simpan: {getDocRetentionDetails(doc).period}</span>
                                    <span className="text-[10px] text-slate-600 block leading-tight">Pemusnahan: {getDocRetentionDetails(doc).method}</span>
                                  </div>
                                )}

                                {doc.obsoleteReason && (
                                  <div className="p-2 rounded bg-amber-50 border border-amber-200 text-[11px] text-amber-950 font-medium leading-relaxed mt-1">
                                    <span className="font-extrabold text-amber-900 block mb-0.5">
                                      ⚠️ Alasan Kadaluwarsa:
                                    </span>
                                    {doc.obsoleteReason}
                                    {doc.replacedByCode && (
                                      <div className="mt-1 font-mono font-bold text-blue-900 bg-sky-100 px-1.5 py-0.5 rounded border border-sky-200 inline-block text-[10px]">
                                        Pengganti: {doc.replacedByCode}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>

                              <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                                {doc.adminOnly && userRole !== 'admin' ? (
                                  <button
                                    onClick={onOpenAuthModal}
                                    className="px-3 py-1.5 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold flex items-center gap-1.5 flex-1 active:scale-95 cursor-pointer"
                                    title="Khusus Akun Admin"
                                  >
                                    <Lock className="w-3.5 h-3.5 text-amber-600" /> Khusus Admin
                                  </button>
                                ) : hasLink ? (
                                  <div className="flex items-center gap-1.5 flex-1">
                                    <button
                                      onClick={() => onPreviewDocument(doc)}
                                      className="px-3 py-1.5 rounded-md bg-blue-900 hover:bg-blue-950 text-white text-xs font-bold flex items-center gap-1 transition-colors shadow-xs active:scale-95"
                                    >
                                      <Eye className="w-3.5 h-3.5" /> Preview
                                    </button>
                                    <a
                                      href={doc.link}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100 border border-slate-200"
                                    >
                                      <ExternalLink className="w-4 h-4" />
                                    </a>
                                  </div>
                                ) : userRole === 'admin' ? (
                                  <button
                                    onClick={() => onEditDocument(doc)}
                                    className="px-3 py-1.5 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold flex items-center gap-1 flex-1 active:scale-95"
                                  >
                                    <Link2 className="w-3.5 h-3.5" /> + Set Link
                                  </button>
                                ) : (
                                  <span className="text-[11px] font-medium text-slate-400 bg-slate-100 px-2.5 py-1 rounded border border-slate-200 flex-1">
                                    Belum Ada Link
                                  </span>
                                )}

                                {userRole === 'admin' ? (
                                  <div className="flex items-center space-x-1">
                                    <button
                                      onClick={() => onEditDocument(doc)}
                                      className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-md"
                                      title="Edit Dokumen"
                                    >
                                      <Edit3 className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => onDeleteDocument(doc.id)}
                                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md"
                                      title="Hapus Dokumen"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={onOpenAuthModal}
                                    className="p-2 text-slate-300 hover:text-amber-700 hover:bg-amber-50 rounded-md"
                                    title="Mode Read Only (Klik untuk Login Admin: Admin123)"
                                  >
                                    <Lock className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}

      {/* Revision History Detail Modal */}
      <RevisionHistoryModal
        doc={activeRevisionDoc}
        isOpen={!!activeRevisionDoc}
        onClose={() => setActiveRevisionDoc(null)}
        onSaveDocument={onEditDocument}
        userRole={userRole}
        onOpenAuthModal={onOpenAuthModal}
      />

      {/* Retention Schedule Modal */}
      <RetentionScheduleModal
        isOpen={isRetentionModalOpen}
        onClose={() => setIsRetentionModalOpen(false)}
        documents={documents}
        userRole={userRole}
        metadata={metadata}
      />

      {/* Digital Disposal Report Modal */}
      <DigitalDisposalReportModal
        isOpen={isDisposalReportOpen}
        onClose={() => setIsDisposalReportOpen(false)}
        documents={documents}
        userRole={userRole}
        metadata={metadata}
      />

    </div>
  );
};
