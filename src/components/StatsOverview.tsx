import React, { useState } from 'react';
import { 
  FileText, 
  Link2, 
  AlertCircle, 
  CheckCircle2, 
  BarChart3,
  Layers,
  Plus,
  Edit2,
  PhoneCall,
  Activity
} from 'lucide-react';
import { CategoryInfo, DocumentItem, SppgMetadata, UserRole } from '../types';

interface StatsOverviewProps {
  documents: DocumentItem[];
  categories: CategoryInfo[];
  selectedCategoryId: number | 'all';
  onSelectCategory: (catId: number | 'all') => void;
  metadata?: SppgMetadata;
  userRole?: UserRole;
  onOpenMetadataModal?: () => void;
  onAddActivity?: (activity: { title: string; author: string; time: string }) => void;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({
  documents,
  categories,
  selectedCategoryId,
  onSelectCategory,
  metadata,
  userRole = 'user',
  onOpenMetadataModal,
  onAddActivity
}) => {
  const [isAddingActivity, setIsAddingActivity] = useState(false);
  const [activityTitle, setActivityTitle] = useState('');
  const [activityAuthor, setActivityAuthor] = useState('');

  const totalCount = documents.length;
  const linkedCount = documents.filter(doc => doc.link && doc.link.trim() !== '').length;
  const unlinkedCount = totalCount - linkedCount;
  const percentage = totalCount > 0 ? Math.round((linkedCount / totalCount) * 100) : 0;

  const activeCount = documents.filter(doc => doc.status === 'Aktif').length;
  const draftCount = documents.filter(doc => doc.status === 'Draf').length;
  const obsoleteCount = documents.filter(doc => doc.status === 'Kadaluwarsa').length;

  // Group A: Menu 1 s/d 5 (Perhitungan Dokumen & Jumlah Halaman)
  const docsGroupA = documents.filter(doc => Number(doc.categoryId) >= 1 && Number(doc.categoryId) <= 5);
  const countGroupA = docsGroupA.length;
  const pagesGroupA = docsGroupA.reduce((acc, doc) => acc + (doc.link && doc.link.trim() !== '' ? (doc.pageCount || 1) : 0), 0);

  // Group B: Menu 6 s/d 9 (Perhitungan Dokumen saja - Tidak Pakai Jumlah Halaman)
  const docsGroupB = documents.filter(doc => Number(doc.categoryId) >= 6 && Number(doc.categoryId) <= 9);
  const countGroupB = docsGroupB.length;

  const activeCategory = selectedCategoryId === 'all' 
    ? null 
    : categories.find(c => c.id === selectedCategoryId);

  const contacts = metadata?.contacts || [
    { id: '1', role: 'Kepala SPPG', ext: 'EXT 101' },
    { id: '2', role: 'Pengawas Gizi / Ketua Tim HACCP', ext: 'EXT 204' },
    { id: '3', role: 'Pengendali Dokumen & Data', ext: 'EXT 205' }
  ];

  const recentActivities = metadata?.recentActivities || [
    { id: '1', title: 'Pembaruan Manual HACCP 2.6 & 2.7', author: 'Tim Quality Control', time: '2 jam lalu', type: 'primary' },
    { id: '2', title: 'Penyusunan Draf Analisis Bahaya (CCP)', author: 'Ketua Tim HACCP', time: 'Kemarin', type: 'amber' }
  ];

  const handleCreateActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activityTitle.trim()) return;
    if (onAddActivity) {
      onAddActivity({
        title: activityTitle.trim(),
        author: activityAuthor.trim() || 'Tim HACCP',
        time: 'Baru saja'
      });
    }
    setActivityTitle('');
    setActivityAuthor('');
    setIsAddingActivity(false);
  };

  return (
    <div className="space-y-4">
      
      {/* Top Banner: Active Category Highlight & Consolidated Metrics Bar */}
      <div className="bg-[#e0f2fe]/70 p-4 sm:p-5 rounded-xl border-2 border-sky-300 shadow-2xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        
        {/* Left Section: Icon & Category Info */}
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 bg-[#0e1d33] rounded-lg border-2 border-[#e5a93c] flex items-center justify-center text-amber-300 flex-shrink-0 shadow-sm">
            <Layers className="w-6 h-6 text-amber-300" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] text-[#0e1d33] font-black uppercase tracking-widest bg-sky-200/90 px-2 py-0.5 rounded border border-sky-300">
                KATEGORI TERPILIH
              </span>
              <span className="text-[10px] text-blue-900 font-bold bg-white/80 px-2 py-0.5 rounded border border-sky-200 shadow-2xs">
                SPPG Bandung Barat Cipongkor Sarinagen
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-black text-[#0e1d33] leading-snug mt-1 truncate">
              {activeCategory ? `${activeCategory.id}. ${activeCategory.title}` : `Semua Kategori Master (Bab 1 - ${categories.length || 9})`}
            </h3>
            <p className="text-xs text-slate-700 font-medium mt-0.5 line-clamp-1">
              {activeCategory ? activeCategory.description : 'Sistem Manajemen Keamanan Pangan HACCP — Satuan Pelayanan Pemenuhan Gizi'}
            </p>
          </div>
        </div>

        {/* Right Section: Integrated Metrics Badges */}
        <div className="flex items-center gap-2 sm:gap-3 self-stretch lg:self-auto border-t lg:border-t-0 border-sky-200/80 pt-3 lg:pt-0 w-full lg:w-auto justify-between lg:justify-end flex-wrap sm:flex-nowrap">
          
          {/* Group A: Menu 1 - 5 (Wajib Terdistribusi & Matriks Distribusi Dokumen) */}
          <div className="bg-white/95 px-3 py-1.5 rounded-lg border-2 border-blue-300 shadow-2xs flex flex-col justify-center" title="Dokumen Wajib Terdistribusi & Masuk Matriks Distribusi Dokumen">
            <span className="text-[9px] font-black uppercase tracking-wider text-blue-900 bg-blue-100 px-1.5 py-0.2 rounded border border-blue-200 w-fit">
              A. Menu 1 - 5 (Wajib Terdistribusi)
            </span>
            <div className="flex items-center gap-2.5 mt-1">
              <div className="text-left">
                <span className="text-base font-black text-[#0e1d33]">{countGroupA}</span>
                <span className="text-[9px] text-slate-600 font-extrabold ml-1 uppercase">Dok</span>
              </div>
              <div className="border-l border-slate-300 pl-2 text-left">
                <span className="text-base font-black text-blue-800 flex items-center gap-0.5 inline-flex">
                  <FileText className="w-3.5 h-3.5 text-blue-700 inline" />
                  {pagesGroupA}
                </span>
                <span className="text-[9px] text-slate-600 font-extrabold ml-1 uppercase">Hal</span>
              </div>
            </div>
          </div>

          {/* Group B: Menu 6 - 9 (Dokumen Acuan/Pendukung - Tidak Masuk Matriks Distribusi) */}
          <div className="bg-white/95 px-3 py-1.5 rounded-lg border-2 border-purple-300 shadow-2xs flex flex-col justify-center" title="Dokumen Acuan & Pendukung (Tidak Masuk Matriks Distribusi)">
            <span className="text-[9px] font-black uppercase tracking-wider text-purple-900 bg-purple-100 px-1.5 py-0.2 rounded border border-purple-200 w-fit">
              B. Menu 6 - 9 (Pendukung / Acuan)
            </span>
            <div className="flex items-center gap-2 mt-1">
              <div className="text-left">
                <span className="text-base font-black text-[#0e1d33]">{countGroupB}</span>
                <span className="text-[9px] text-slate-600 font-extrabold ml-1 uppercase">Dok</span>
              </div>
            </div>
          </div>

          {/* Overall Total */}
          <div className="text-center px-2.5 py-1.5 bg-white/90 rounded-lg border border-sky-200 min-w-[55px] shadow-2xs">
            <p className="text-base font-black text-[#0e1d33] leading-none">{totalCount}</p>
            <p className="text-[9px] text-slate-600 uppercase font-bold mt-1">Total</p>
          </div>
        </div>

      </div>



      {/* Category Selection Filter Tabs */}
      <div className="bg-white rounded-lg p-3 border-2 border-sky-200 shadow-2xs">
        <div className="flex items-center justify-between mb-2 px-1">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#0e1d33]" />
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0e1d33]">Daftar Bab Master ({categories.length || 9} Kategori Utama)</h3>
          </div>
          {selectedCategoryId !== 'all' && (
            <button
              onClick={() => onSelectCategory('all')}
              className="text-xs text-blue-900 hover:text-black font-extrabold hover:underline"
            >
              Reset Pilihan ({documents.length} Dokumen)
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1.5 pt-1 scrollbar-thin scrollbar-thumb-sky-300 touch-pan-x">
          <button
            onClick={() => onSelectCategory('all')}
            className={`px-3.5 py-2 rounded-md text-xs font-extrabold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              selectedCategoryId === 'all'
                ? 'bg-[#0e1d33] text-white shadow-xs border-2 border-[#e5a93c]'
                : 'bg-sky-100 text-[#0e1d33] hover:bg-sky-200 border border-sky-300'
            }`}
          >
            <span>Semua Bab Master</span>
            <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ${
              selectedCategoryId === 'all' ? 'bg-[#162a4a] text-[#e5a93c]' : 'bg-white text-[#0e1d33]'
            }`}>
              {documents.length}
            </span>
          </button>

          {categories.map((cat) => {
            const catDocs = documents.filter(d => d.categoryId === cat.id);
            const catLinked = catDocs.filter(d => d.link && d.link.trim() !== '').length;
            const isSelected = selectedCategoryId === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`px-3.5 py-2 rounded-md text-xs font-extrabold whitespace-nowrap transition-all flex items-center gap-2 border ${
                  isSelected
                    ? 'bg-[#0e1d33] text-white border-2 border-[#e5a93c] shadow-xs'
                    : 'bg-white text-[#0e1d33] border-sky-200 hover:bg-sky-100 hover:border-sky-300'
                }`}
              >
                <span className={`w-4 h-4 rounded flex items-center justify-center text-[10px] font-black ${
                  isSelected ? 'bg-[#162a4a] text-[#e5a93c]' : 'bg-sky-100 text-[#0e1d33]'
                }`}>
                  {cat.id}
                </span>
                <span className="truncate max-w-[160px]">{cat.title}</span>
                <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ${
                  isSelected 
                    ? 'bg-[#162a4a] text-white' 
                    : catLinked > 0 ? 'bg-sky-100 text-[#0e1d33] border border-sky-300' : 'bg-slate-100 text-slate-500'
                }`}>
                  {catLinked}/{catDocs.length}
                </span>
              </button>
            );
          })}
        </div>
      </div>

    </div>
  );
};
