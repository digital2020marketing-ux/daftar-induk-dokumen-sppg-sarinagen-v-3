import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { StatsOverview } from './components/StatsOverview';
import { DocumentTable } from './components/DocumentTable';
import { EditLinkModal } from './components/EditLinkModal';
import { DrivePreviewModal } from './components/DrivePreviewModal';
import { PrintViewModal } from './components/PrintViewModal';
import { SppgInfoModal } from './components/SppgInfoModal';
import { ExportImportModal } from './components/ExportImportModal';
import { AddDocumentModal } from './components/AddDocumentModal';
import { DocumentDistributionModal } from './components/DocumentDistributionModal';
import { ManageCategoriesModal } from './components/ManageCategoriesModal';
import { ConfirmDeleteDocModal } from './components/ConfirmDeleteDocModal';
import { ConfirmResetModal } from './components/ConfirmResetModal';

import { CategoryInfo, DocumentItem, DocumentStatus, FilterState, SppgMetadata, UserRole } from './types';
import { CATEGORIES_INFO, INITIAL_DOCUMENTS, INITIAL_SPPG_METADATA } from './data/haccpData';
import { ShieldCheck, X, Users, CloudCheck, Settings } from 'lucide-react';
import { RoleAuthModal } from './components/RoleAuthModal';
import { LoginGate } from './components/LoginGate';
import {
  subscribeToDocuments,
  subscribeToMetadata,
  saveDocumentToCloud,
  deleteDocumentFromCloud,
  saveMetadataToCloud,
  importDocumentsToCloud
} from './lib/firebase';

const STORAGE_KEY_ROLE = 'sppg_haccp_role_v1';
const STORAGE_KEY_AUTH = 'sppg_haccp_auth_v1';

export default function App() {
  // Authentication Gate State (Default true so application opens directly)
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);

  // 0. User Role state (Default is always 'user' read-only on app startup)
  const [userRole, setUserRole] = useState<UserRole>('user');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // 1. Documents State (from Firebase Realtime Sync)
  const [documents, setDocuments] = useState<DocumentItem[]>(INITIAL_DOCUMENTS);

  // Compute dynamic category list combining CATEGORIES_INFO + any custom categories in documents
  const allCategories = React.useMemo(() => {
    const catMap = new Map<number, CategoryInfo>();
    (CATEGORIES_INFO || []).forEach(cat => catMap.set(cat.id, cat));

    (documents || []).forEach(doc => {
      if (!doc) return;
      const catIdNum = Number(doc.categoryId);
      if (!isNaN(catIdNum) && catIdNum > 0 && !catMap.has(catIdNum)) {
        catMap.set(catIdNum, {
          id: catIdNum,
          codePrefix: `${catIdNum}`,
          title: doc.categoryName || `Bab ${catIdNum}`,
          description: 'Kategori kustom tambahan pengguna',
          badgeColor: 'bg-purple-100 text-purple-800 border-purple-300'
        });
      }
    });

    return Array.from(catMap.values()).sort((a, b) => a.id - b.id);
  }, [documents]);

  // 2. Metadata State (from Firebase Realtime Sync)
  const [sppgMetadata, setSppgMetadata] = useState<SppgMetadata>(INITIAL_SPPG_METADATA);

  // 3. Filters State
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    categoryId: 'all',
    subCategory: 'all',
    linkFilter: 'all',
    statusFilter: 'all'
  });

  // 4. Modal States & Mobile Drawer
  const [editingDoc, setEditingDoc] = useState<DocumentItem | null>(null);
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null);
  const [deletingDoc, setDeletingDoc] = useState<DocumentItem | null>(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [isSppgInfoOpen, setIsSppgInfoOpen] = useState(false);
  const [isPrintOpen, setIsPrintOpen] = useState(false);
  const [isExportImportOpen, setIsExportImportOpen] = useState(false);
  const [isAddDocOpen, setIsAddDocOpen] = useState(false);
  const [isDistributionOpen, setIsDistributionOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isManageCategoriesOpen, setIsManageCategoriesOpen] = useState(false);

  // Subscribe to Realtime Firestore updates on mount
  useEffect(() => {
    const unsubscribeDocs = subscribeToDocuments((cloudDocs) => {
      setDocuments(cloudDocs);
    });

    const unsubscribeMeta = subscribeToMetadata((cloudMeta) => {
      setSppgMetadata(cloudMeta);
    });

    return () => {
      unsubscribeDocs();
      unsubscribeMeta();
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ROLE, userRole);
    } catch (e) {
      console.error('Failed to store role in LocalStorage', e);
    }
  }, [userRole]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_AUTH, String(isAuthenticated));
    } catch (e) {
      console.error('Failed to store auth status in LocalStorage', e);
    }
  }, [isAuthenticated]);

  const handleLoginSuccess = (role: UserRole) => {
    setUserRole(role);
    setIsAuthenticated(true);
  };

  const handleLogoutPortal = () => {
    setIsAuthenticated(false);
    localStorage.removeItem(STORAGE_KEY_AUTH);
  };

  // If user is not authenticated yet, show Login Gate (Pintu Masuk Portal)
  if (!isAuthenticated) {
    return (
      <LoginGate
        metadata={sppgMetadata}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  // Handlers - All mutations save directly to Cloud (Firebase)
  const handleSaveDoc = async (updatedDoc: DocumentItem) => {
    if (userRole !== 'admin') {
      setIsAuthModalOpen(true);
      return;
    }
    
    // Optimistic update
    setDocuments(prev => prev.map(d => d.id === updatedDoc.id ? updatedDoc : d));
    
    try {
      await saveDocumentToCloud(updatedDoc);
    } catch (err) {
      console.error('Failed to save document to Firebase:', err);
      // Optional: Revert optimistic update here if needed
    }
  };

  const handleAddDoc = async (newDoc: DocumentItem) => {
    if (userRole !== 'admin') {
      setIsAuthModalOpen(true);
      return;
    }
    try {
      await saveDocumentToCloud(newDoc);
    } catch (err) {
      console.error('Failed to add document to Firebase:', err);
    }
  };

  const handleDeleteDoc = (docId: string) => {
    if (userRole !== 'admin') {
      setIsAuthModalOpen(true);
      return;
    }
    const targetDoc = documents.find(d => d.id === docId);
    if (targetDoc) {
      setDeletingDoc(targetDoc);
    }
  };

  const handleConfirmDeleteDoc = async (docId: string) => {
    // Optimistic update
    setDocuments(prev => prev.filter(d => d.id !== docId));
    try {
      await deleteDocumentFromCloud(docId);
    } catch (err) {
      console.error('Failed to delete document from Firebase:', err);
    }
  };

  const handleResetData = () => {
    if (userRole !== 'admin') {
      setIsAuthModalOpen(true);
      return;
    }
    setIsResetConfirmOpen(true);
  };

  const handleConfirmResetData = async () => {
    try {
      await importDocumentsToCloud(INITIAL_DOCUMENTS);
      await saveMetadataToCloud(INITIAL_SPPG_METADATA);
    } catch (err) {
      console.error('Failed to reset data in Firebase:', err);
    }
  };

  const handleBatchUpdateLinks = async (updates: { code: string; link: string }[]) => {
    const updateMap = new Map(updates.map(u => [u.code, u.link]));
    const updatedDocs = documents.map(doc => {
      if (updateMap.has(doc.code)) {
        return {
          ...doc,
          link: updateMap.get(doc.code) || doc.link,
          status: 'Aktif' as DocumentStatus
        };
      }
      return doc;
    });
    try {
      await importDocumentsToCloud(updatedDocs);
    } catch (err) {
      console.error('Failed batch link update to Firebase:', err);
    }
  };

  const handleSaveMetadata = async (newMeta: SppgMetadata) => {
    try {
      await saveMetadataToCloud(newMeta);
    } catch (err) {
      console.error('Failed to save metadata to Firebase:', err);
    }
  };

  const handleImportData = async (imported: DocumentItem[]) => {
    try {
      await importDocumentsToCloud(imported);
    } catch (err) {
      console.error('Failed to import data to Firebase:', err);
    }
  };

  const handleRenameCategory = async (categoryId: number, newTitle: string) => {
    const updatedDocs = documents.map(doc => {
      if (doc.categoryId === categoryId) {
        return {
          ...doc,
          categoryName: newTitle,
          subCategory: doc.subCategory === doc.categoryName ? newTitle : doc.subCategory
        };
      }
      return doc;
    });
    await importDocumentsToCloud(updatedDocs);
  };

  const handleDeleteCategory = async (categoryId: number, targetReassignCategoryId?: number) => {
    if (targetReassignCategoryId) {
      const targetCat = allCategories.find(c => c.id === targetReassignCategoryId);
      const targetTitle = targetCat ? targetCat.title : `Bab ${targetReassignCategoryId}`;
      const updatedDocs = documents.map(doc => {
        if (doc.categoryId === categoryId) {
          return {
            ...doc,
            categoryId: targetReassignCategoryId,
            categoryName: targetTitle
          };
        }
        return doc;
      });
      await importDocumentsToCloud(updatedDocs);
    } else {
      const docsToDelete = documents.filter(d => d.categoryId === categoryId);
      for (const d of docsToDelete) {
        await deleteDocumentFromCloud(d.id);
      }
    }
  };

  const handleAddCategory = async (newTitle: string) => {
    const maxId = allCategories.length > 0 ? Math.max(...allCategories.map(c => c.id)) : 7;
    const nextId = Math.max(maxId + 1, 8);

    const newDoc: DocumentItem = {
      id: `doc-bab-${nextId}-${Date.now().toString().slice(-4)}`,
      code: `DOC-BAB${nextId}-01`,
      title: `Dokumen Inisiasi ${newTitle}`,
      categoryId: nextId,
      categoryName: newTitle,
      subCategory: newTitle,
      link: '#',
      status: 'Draf',
      revision: '00',
      notes: 'Dokumen inisiasi bab baru'
    };
    await saveDocumentToCloud(newDoc);
  };

  const handleAddActivity = async (newActivity: { title: string; author: string; time: string }) => {
    const current = sppgMetadata.recentActivities || [];
    const updatedMeta: SppgMetadata = {
      ...sppgMetadata,
      recentActivities: [
        { id: Date.now().toString(), ...newActivity, type: 'primary' },
        ...current
      ]
    };
    await handleSaveMetadata(updatedMeta);
  };

  const handleCategorySelect = (catId: number | 'all') => {
    setFilters(f => ({ ...f, categoryId: catId, subCategory: 'all' }));
    setIsMobileMenuOpen(false); // Auto close mobile drawer when category selected
  };

  // Common Sidebar Navigation Content
  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between">
      <div>
        {/* Sidebar Header Brand (SPPG Uniform Navy + Gold Border) */}
        <div className="p-4 border-b-2 border-[#e5a93c] flex items-center justify-between bg-[#0e1d33]">
          <div className="flex items-center space-x-3">
            <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center p-1.5 shadow-md border-2 border-[#e5a93c] flex-shrink-0">
              <img 
                src="https://i.ibb.co.com/Nn6JMkDK/logo-BGN.png" 
                alt="Logo BGN" 
                className="w-full h-full object-contain" 
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <h2 className="text-xs sm:text-sm font-black text-white leading-tight">SPPG Bandung Barat Cipongkor Sarinagen</h2>
              <p className="text-[10px] text-amber-300 font-mono font-bold mt-0.5">Satuan Pelayanan Pemenuhan Gizi</p>
            </div>
          </div>
          <span className="text-[10px] bg-[#162a4a] text-amber-300 font-mono font-bold px-2 py-0.5 rounded border border-blue-800">
            CXC 1:1969
          </span>
        </div>

        {/* Navigation Items (8 Categories + All) */}
        <div className="p-3 space-y-1">
          <div className="flex items-center justify-between px-3 mb-2">
            <p className="text-[10px] font-black uppercase text-sky-200/80 tracking-wider">
              BAB DOKUMEN MASTER
            </p>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-amber-300 font-bold">{documents.length} Dok.</span>
              {userRole === 'admin' && (
                <button
                  onClick={() => setIsManageCategoriesOpen(true)}
                  className="px-1.5 py-0.5 text-sky-200 hover:text-white hover:bg-[#1f375f] rounded transition-colors text-[10px] font-bold flex items-center gap-1 border border-blue-800 bg-[#162a4a]"
                  title="Kelola Bab / Kategori (Edit / Hapus)"
                >
                  <Settings className="w-3 h-3 text-amber-300" />
                  <span>Kelola</span>
                </button>
              )}
            </div>
          </div>

          <button
            onClick={() => handleCategorySelect('all')}
            className={`w-full text-left px-3 py-2.5 rounded text-xs font-extrabold transition-all flex items-center justify-between ${
              filters.categoryId === 'all'
                ? 'bg-[#e5a93c] text-[#0e1d33] shadow-md border border-amber-300'
                : 'text-sky-100 hover:text-white hover:bg-[#162a4a]'
            }`}
          >
            <span>Semua Dokumen Master</span>
            <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ${
              filters.categoryId === 'all' ? 'bg-[#0e1d33] text-amber-300' : 'bg-[#162a4a] text-sky-200'
            }`}>
              {documents.length}
            </span>
          </button>

          {allCategories.map(cat => {
            const catCount = (documents || []).filter(d => Number(d.categoryId) === Number(cat.id)).length;
            const isSelected = Number(filters.categoryId) === Number(cat.id);

            return (
              <button
                key={cat.id}
                onClick={() => handleCategorySelect(cat.id)}
                className={`w-full text-left px-3 py-2 rounded text-xs font-extrabold transition-all flex items-center justify-between ${
                  isSelected
                    ? 'bg-[#e5a93c] text-[#0e1d33] shadow-md border border-amber-300'
                    : 'text-sky-100 hover:text-white hover:bg-[#162a4a]'
                }`}
              >
                <span className="truncate pr-2">
                  {cat.title && /^\d+\./.test(cat.title) ? cat.title : `${cat.id}. ${cat.title || ''}`}
                </span>
                <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono shrink-0 font-bold ${
                  isSelected ? 'bg-[#0e1d33] text-amber-300' : 'bg-[#162a4a] text-sky-200'
                }`}>
                  {catCount}
                </span>
              </button>
            );
          })}

          <div className="pt-3 mt-3 border-t border-blue-900/80">
            <button
              onClick={() => {
                setIsDistributionOpen(true);
                setIsMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2.5 rounded text-xs font-bold transition-all flex items-center justify-between bg-sky-100 hover:bg-sky-200 text-[#0e1d33] border border-sky-300 group shadow-2xs"
            >
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#0e1d33] group-hover:scale-110 transition-transform" />
                <span>Matriks Distribusi Dokumen</span>
              </div>
              <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-[#0e1d33] text-amber-300 font-extrabold">
                14 Peran
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Sidebar Footer Audit Status Widget */}
      <div className="p-4 border-t border-blue-900 bg-[#0e1d33]">
        <div className="flex items-center justify-between mb-1.5 text-xs">
          <span className="text-[10px] font-bold uppercase text-sky-200/80 tracking-wider">Kepatuhan HACCP</span>
          <span className="text-amber-300 font-mono font-bold text-xs">100% Sesuai</span>
        </div>
        <div className="w-full bg-[#162a4a] rounded-full h-1.5 overflow-hidden mb-2 border border-blue-800">
          <div className="bg-[#e5a93c] h-1.5 rounded-full w-[100%]"></div>
        </div>
        <p className="text-[10px] text-sky-200/80 leading-tight">
          Standardized Food Safety System • Satuan Pelayanan Pemenuhan Gizi (SPPG Bandung Barat Cipongkor Sarinagen).
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f0f7ff] text-slate-900 font-sans flex flex-col md:flex-row antialiased selection:bg-[#0e1d33] selection:text-white">
      
      {/* Desktop Sidebar Navigation (Hidden on HP small screens) - SPPG Polo Theme */}
      <aside className="hidden md:flex w-64 lg:w-72 bg-[#0e1d33] text-white flex-shrink-0 border-r-2 border-[#e5a93c] flex-col justify-between sticky top-0 h-screen overflow-y-auto">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-over Drawer Backdrop & Drawer (Visible on HP small screens when opened) */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Overlay backdrop */}
          <div 
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          ></div>

          {/* Drawer content */}
          <div className="relative w-4/5 max-w-xs bg-slate-950 text-slate-300 h-full flex flex-col z-10 shadow-xl border-r border-slate-900 overflow-y-auto">
            <div className="p-3 border-b border-blue-900 flex items-center justify-between bg-blue-950">
              <span className="text-xs font-bold text-white uppercase tracking-wider">Navigasi Bab Master</span>
              <button 
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Main Workspace Panel */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        
        {/* Header Bar */}
        <Header
          metadata={sppgMetadata}
          userRole={userRole}
          isMobileMenuOpen={isMobileMenuOpen}
          onToggleMobileMenu={() => setIsMobileMenuOpen(prev => !prev)}
          onOpenSppgInfo={() => setIsSppgInfoOpen(true)}
          onOpenPrint={() => setIsPrintOpen(true)}
          onOpenExportImport={() => setIsExportImportOpen(true)}
          onOpenAddDocument={() => setIsAddDocOpen(true)}
          onOpenDistribution={() => setIsDistributionOpen(true)}
          onOpenAuthModal={() => setIsAuthModalOpen(true)}
          onResetData={handleResetData}
          onLogoutPortal={handleLogoutPortal}
        />

        {/* Main Workspace Body (100% HP width, 95% PC/Desktop width) */}
        <main className="flex-1 w-full max-w-none md:max-w-[95%] mx-auto px-2 sm:px-4 lg:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
          
          {/* Stats Overview */}
          <StatsOverview
            documents={documents}
            categories={allCategories}
            selectedCategoryId={filters.categoryId}
            onSelectCategory={(catId) => handleCategorySelect(catId)}
            metadata={sppgMetadata}
            userRole={userRole}
            onOpenMetadataModal={() => setIsSppgInfoOpen(true)}
            onAddActivity={handleAddActivity}
          />

          {/* Master Document Table */}
          <DocumentTable
            documents={documents}
            categories={allCategories}
            filters={filters}
            userRole={userRole}
            metadata={sppgMetadata}
            onFilterChange={setFilters}
            onEditDocument={(doc) => setEditingDoc(doc)}
            onPreviewDocument={(doc) => setPreviewDoc(doc)}
            onDeleteDocument={handleDeleteDoc}
            onOpenAuthModal={() => setIsAuthModalOpen(true)}
          />

        </main>

        {/* Footer */}
        <footer className="bg-white text-slate-500 border-t border-slate-200 text-xs py-5 mt-8 sm:mt-12">
          <div className="w-full md:max-w-[95%] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
            <div>
              <p className="font-extrabold text-slate-800">
                DAFTAR INDUK DOKUMEN DAN REKAMAN SISTEM HACCP SPPG BANDUNG BARAT CIPONGKOR SARINAGEN
              </p>
              <p className="text-slate-500 mt-0.5 text-[11px]">
                Satuan Pelayanan Pemenuhan Gizi (MBG) • Program Makan Bergizi Gratis Standardized Food Safety Portal
              </p>
            </div>
            <div className="text-slate-400 font-mono text-[11px]">
              <span>Doc Version: {sppgMetadata.versi}</span> • <span className="text-blue-900 font-extrabold">SNI CXC 1:1969 Compliant</span>
            </div>
          </div>
        </footer>

      </div>

      {/* MODALS */}
      <EditLinkModal
        document={editingDoc}
        isOpen={!!editingDoc}
        onClose={() => setEditingDoc(null)}
        onSave={handleSaveDoc}
        categories={allCategories}
      />

      <DrivePreviewModal
        document={previewDoc}
        isOpen={!!previewDoc}
        onClose={() => setPreviewDoc(null)}
      />

      <PrintViewModal
        documents={documents}
        metadata={sppgMetadata}
        isOpen={isPrintOpen}
        onClose={() => setIsPrintOpen(false)}
      />

      <SppgInfoModal
        metadata={sppgMetadata}
        isOpen={isSppgInfoOpen}
        onClose={() => setIsSppgInfoOpen(false)}
        onSaveMetadata={handleSaveMetadata}
        userRole={userRole}
      />

      <ExportImportModal
        documents={documents}
        sppgMetadata={sppgMetadata}
        isOpen={isExportImportOpen}
        onClose={() => setIsExportImportOpen(false)}
        onImportData={handleImportData}
        onBatchUpdateLinks={handleBatchUpdateLinks}
      />

      <AddDocumentModal
        isOpen={isAddDocOpen}
        onClose={() => setIsAddDocOpen(false)}
        onAddDocument={handleAddDoc}
        categories={allCategories}
      />

      <DocumentDistributionModal
        isOpen={isDistributionOpen}
        onClose={() => setIsDistributionOpen(false)}
        metadata={sppgMetadata}
        documents={documents}
        userRole={userRole}
      />

      <RoleAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        currentRole={userRole}
        onRoleChange={setUserRole}
      />

      <ManageCategoriesModal
        isOpen={isManageCategoriesOpen}
        onClose={() => setIsManageCategoriesOpen(false)}
        categories={allCategories}
        documents={documents}
        onRenameCategory={handleRenameCategory}
        onDeleteCategory={handleDeleteCategory}
        onAddCategory={handleAddCategory}
      />

      <ConfirmDeleteDocModal
        isOpen={!!deletingDoc}
        document={deletingDoc}
        onClose={() => setDeletingDoc(null)}
        onConfirmDelete={handleConfirmDeleteDoc}
      />

      <ConfirmResetModal
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        onConfirmReset={handleConfirmResetData}
      />

    </div>
  );
}
