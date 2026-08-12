import React from 'react';
import { 
  FileCheck2, 
  Printer, 
  Download, 
  Plus, 
  Info, 
  ShieldCheck,
  Menu,
  X,
  Award,
  Users,
  UserCheck,
  Lock,
  LogOut
} from 'lucide-react';
import { SppgMetadata, UserRole } from '../types';

interface HeaderProps {
  metadata: SppgMetadata;
  userRole: UserRole;
  isMobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  onOpenSppgInfo: () => void;
  onOpenPrint: () => void;
  onOpenExportImport: () => void;
  onOpenAddDocument: () => void;
  onOpenDistribution: () => void;
  onOpenAuthModal: () => void;
  onResetData: () => void;
  onLogoutPortal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  metadata,
  userRole,
  isMobileMenuOpen,
  onToggleMobileMenu,
  onOpenSppgInfo,
  onOpenPrint,
  onOpenExportImport,
  onOpenAddDocument,
  onOpenDistribution,
  onOpenAuthModal,
  onResetData,
  onLogoutPortal
}) => {
  return (
    <header className="bg-[#0e1d33] text-white border-b-4 border-[#e5a93c] sticky top-0 z-30 shadow-md">
      <div className="w-full max-w-none md:max-w-[95%] mx-auto px-3 sm:px-4 lg:px-6 py-3">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          
          {/* Top Bar: Brand, Logo & Mobile Hamburger Toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 sm:space-x-4">
              {/* SPPG MBG Official Emblem Badge - Logo BGN */}
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white rounded-xl flex items-center justify-center p-1.5 shadow-md flex-shrink-0 border-2 border-[#e5a93c]">
                <img 
                  src="https://i.ibb.co.com/Nn6JMkDK/logo-BGN.png" 
                  alt="Logo BGN" 
                  className="w-full h-full object-contain" 
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-base sm:text-xl lg:text-2xl font-black text-white tracking-tight leading-tight">
                    Daftar Induk Dokumen & Rekaman Sistem Keamanan Pangan HACCP
                  </h1>
                  <span className="text-[10px] font-bold text-[#0e1d33] bg-[#e5a93c] px-2 py-0.5 rounded-full border border-amber-300 flex items-center gap-1 shadow-2xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-700 animate-pulse"></span>
                    Firebase Cloud Sync
                  </span>
                  <span className="text-[10px] text-sky-100 font-mono font-bold bg-[#162a4a] px-1.5 py-0.5 rounded border border-blue-800">
                    {metadata?.versi || 'v1.0'}
                  </span>
                </div>

              </div>
            </div>

            {/* Mobile Drawer Toggle Button (Visible only on HP / small screens) */}
            <button
              onClick={onToggleMobileMenu}
              className="md:hidden p-2 rounded-lg bg-[#162a4a] text-amber-300 border border-[#e5a93c]/50 font-medium text-xs flex items-center gap-1.5 shadow-xs hover:bg-[#1f375f] active:scale-95 transition-all"
              aria-label="Toggle Mobile Menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5 text-amber-400" /> : <Menu className="w-5 h-5 text-amber-400" />}
              <span className="font-bold text-[11px] text-white">Kategori</span>
            </button>
          </div>

          {/* Action Toolbar (Responsive Grid/Flex for Mobile HP Screens) */}
          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2 justify-between lg:justify-end border-t lg:border-t-0 border-[#1f375f] pt-2 lg:pt-0">
            
            {/* Top Info Strip on Right: Admin Mode + Logout + Doc Master */}
            <div className="flex items-center justify-between sm:justify-end gap-2 w-full lg:w-auto">
              {/* Role Authenticated Badge & Switch Button */}
              <div className="flex items-center gap-1.5">
                <button
                  id="btn-role-auth"
                  onClick={onOpenAuthModal}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-extrabold border transition-all active:scale-95 shadow-2xs ${
                    userRole === 'admin'
                      ? 'bg-[#e5a93c] text-[#0e1d33] border-amber-300 hover:bg-amber-400'
                      : 'bg-sky-100 text-[#0e1d33] border-sky-300 hover:bg-sky-200'
                  }`}
                  title="Klik untuk mengubah Peran / Login (Admin: Admin123 | User: User123)"
                >
                  {userRole === 'admin' ? (
                    <>
                      <ShieldCheck className="w-3.5 h-3.5 text-[#0e1d33] shrink-0" />
                      <span>Mode: <strong className="text-[#0e1d33]">Admin (Editable)</strong></span>
                    </>
                  ) : (
                    <>
                      <UserCheck className="w-3.5 h-3.5 text-[#0e1d33] shrink-0" />
                      <span>Mode: <strong className="text-[#0e1d33]">User (Read Only)</strong></span>
                    </>
                  )}
                </button>

                {onLogoutPortal && (
                  <button
                    id="btn-logout-portal"
                    onClick={onLogoutPortal}
                    className="p-1.5 px-2 rounded-md bg-rose-950/80 hover:bg-rose-900 text-rose-200 border border-rose-700 transition-colors active:scale-95 flex items-center gap-1 text-xs font-bold"
                    title="Keluar / Kunci Portal Ke Pintu Password"
                  >
                    <LogOut className="w-3.5 h-3.5 text-rose-300" />
                    <span className="hidden sm:inline">Keluar</span>
                  </button>
                )}
              </div>

              {/* Metadata document master reference */}
              <div className="text-right px-2 py-0.5 border-l border-[#1f375f] pl-3 hidden sm:block">
                <p className="text-[9px] text-sky-300/70 uppercase font-extrabold tracking-wider leading-none">No. Dok Master</p>
                <p className="text-xs font-extrabold font-mono text-amber-300 leading-tight mt-0.5">{metadata?.nomorDokumenMaster || 'FRM/SPPG-SRG/DOK-01'}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap w-full sm:w-auto justify-end">
              {userRole === 'admin' && (
                <>
                  <button
                    id="btn-print-master-list"
                    onClick={onOpenPrint}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-[#e5a93c] hover:bg-amber-400 text-[#0e1d33] text-xs font-extrabold border border-amber-300 transition-colors active:scale-95 shadow-2xs"
                    title="Cetak Format Resmi Audit HACCP"
                  >
                    <Printer className="w-3.5 h-3.5 text-[#0e1d33]" />
                    <span>Cetak / PDF</span>
                  </button>

                  <button
                    id="btn-export-import"
                    onClick={onOpenExportImport}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-[#162a4a] hover:bg-[#1f375f] text-sky-100 text-xs font-bold border border-blue-800 transition-colors active:scale-95"
                    title="Ekspor CSV / JSON Backup"
                  >
                    <Download className="w-3.5 h-3.5 text-amber-400" />
                    <span>Backup</span>
                  </button>

                  <button
                    id="btn-add-document"
                    onClick={onOpenAddDocument}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md bg-[#e5a93c] hover:bg-amber-400 text-[#0e1d33] text-xs font-black transition-colors shadow-md active:scale-95 border border-amber-300"
                    title="Tambah Dokumen / Rekaman Baru"
                  >
                    <Plus className="w-4 h-4 text-[#0e1d33]" />
                    <span>Tambah Dokumen</span>
                  </button>
                </>
              )}
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};

