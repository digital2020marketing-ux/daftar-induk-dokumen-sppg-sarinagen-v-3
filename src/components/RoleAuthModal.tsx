import React, { useState } from 'react';
import { X, ShieldCheck, Eye, EyeOff, Lock, CheckCircle2, AlertCircle, KeyRound, UserCheck, ArrowRight, LogOut } from 'lucide-react';
import { UserRole } from '../types';

interface RoleAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentRole: UserRole | null;
  onRoleChange: (newRole: UserRole) => void;
}

export const RoleAuthModal: React.FC<RoleAuthModalProps> = ({
  isOpen,
  onClose,
  currentRole,
  onRoleChange
}) => {
  const [activeTab, setActiveTab] = useState<UserRole>('admin');
  const [adminPassword, setAdminPassword] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (adminPassword.trim() === 'Admin123') {
      onRoleChange('admin');
      setSuccessMsg('Berhasil masuk sebagai Admin (Editable)!');
      setTimeout(() => {
        setSuccessMsg('');
        setAdminPassword('');
        onClose();
      }, 1000);
    } else {
      setErrorMsg('Password Admin salah! Silakan periksa kembali password Anda.');
    }
  };

  const handleUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (userPassword.trim() === 'User123') {
      onRoleChange('user');
      setSuccessMsg('Berhasil masuk sebagai User (Read Only)!');
      setTimeout(() => {
        setSuccessMsg('');
        setUserPassword('');
        onClose();
      }, 1000);
    } else {
      setErrorMsg('Password User salah! Silakan periksa kembali password Anda.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div 
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-blue-950 px-6 py-4 text-white flex items-center justify-between border-b border-blue-900">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center p-1 shadow-xs shrink-0">
              <img 
                src="https://i.ibb.co.com/Nn6JMkDK/logo-BGN.png" 
                alt="Logo BGN" 
                className="w-full h-full object-contain" 
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Portal Akses & Autentikasi Sistem HACCP</h3>
              <p className="text-xs text-sky-200 font-medium">Pilih tipe pengguna untuk melanjutkan ke Daftar Induk</p>
            </div>
          </div>
          {currentRole && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-blue-900 transition-colors"
              title="Tutup Modal"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Current Active Status Banner */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-2.5 flex items-center justify-between text-xs">
          <span className="text-slate-500 font-medium">Status Sesi Pengguna:</span>
          {currentRole === 'admin' ? (
            <span className="px-2.5 py-0.5 rounded-full font-bold bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
              Aktif: Admin (Editable)
            </span>
          ) : currentRole === 'user' ? (
            <span className="px-2.5 py-0.5 rounded-full font-bold bg-sky-100 text-blue-950 border border-sky-300 flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5 text-blue-700" />
              Aktif: User (Read Only)
            </span>
          ) : (
            <span className="px-2.5 py-0.5 rounded-full font-bold bg-slate-200 text-slate-700">
              Belum Login
            </span>
          )}
        </div>

        {/* Main Content Area - 2 Login Options */}
        <div className="p-6 space-y-6">
          
          <div className="text-center">
            <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-wide">
              Pilih Login: Admin atau User
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Masukkan password sesuai dengan tingkat hak akses yang Anda butuhkan
            </p>
          </div>

          {/* Tab Selector Buttons */}
          <div className="grid grid-cols-2 gap-3">
            {/* Card 1 Option: ADMIN */}
            <button
              type="button"
              onClick={() => {
                setActiveTab('admin');
                setErrorMsg('');
              }}
              className={`p-4 rounded-xl text-left border-2 transition-all flex flex-col justify-between relative ${
                activeTab === 'admin'
                  ? 'border-amber-500 bg-amber-50/50 shadow-xs ring-2 ring-amber-500/20'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                    activeTab === 'admin' ? 'bg-amber-200 text-amber-900' : 'bg-slate-100 text-slate-600'
                  }`}>
                    Akses Penuh
                  </span>
                  <ShieldCheck className={`w-5 h-5 ${activeTab === 'admin' ? 'text-amber-600' : 'text-slate-400'}`} />
                </div>
                <h5 className="font-extrabold text-sm text-slate-900">1. Admin (Editable)</h5>
                <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                  Dapat menambah, mengubah, menghapus dokumen, serta mengelola metadata & backup.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between">
                <span className="text-[10px] font-semibold text-amber-900 bg-amber-100 px-1.5 py-0.5 rounded">
                  Terproteksi Admin
                </span>
                <span className={`text-xs font-bold ${activeTab === 'admin' ? 'text-amber-700' : 'text-slate-400'}`}>
                  Pilih &rarr;
                </span>
              </div>
            </button>

            {/* Card 2 Option: USER */}
            <button
              type="button"
              onClick={() => {
                setActiveTab('user');
                setErrorMsg('');
              }}
              className={`p-4 rounded-xl text-left border-2 transition-all flex flex-col justify-between relative ${
                activeTab === 'user'
                  ? 'border-blue-600 bg-blue-50/50 shadow-xs ring-2 ring-blue-600/20'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                    activeTab === 'user' ? 'bg-blue-200 text-blue-900' : 'bg-slate-100 text-slate-600'
                  }`}>
                    Akses Lihat
                  </span>
                  <UserCheck className={`w-5 h-5 ${activeTab === 'user' ? 'text-blue-600' : 'text-slate-400'}`} />
                </div>
                <h5 className="font-extrabold text-sm text-slate-900">2. User (Read Only)</h5>
                <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                  Dapat melihat, pencarian, pratinjau Drive, cetak dokumen, dan matriks distribusi.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between">
                <span className="text-[10px] font-semibold text-blue-900 bg-sky-100 px-1.5 py-0.5 rounded">
                  Terproteksi User
                </span>
                <span className={`text-xs font-bold ${activeTab === 'user' ? 'text-blue-700' : 'text-slate-400'}`}>
                  Pilih &rarr;
                </span>
              </div>
            </button>
          </div>

          {/* Form Password for Selected Role */}
          {activeTab === 'admin' ? (
            <form onSubmit={handleAdminSubmit} className="p-4 rounded-xl bg-amber-500/10 border border-amber-200 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase text-amber-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-700" />
                  Password Login Admin (Editable)
                </label>
                <span className="text-[11px] font-medium text-amber-900 bg-amber-200/60 px-2 py-0.5 rounded">
                  Kerahasiaan Terjaga
                </span>
              </div>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoFocus
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Masukkan password Admin..."
                  className="w-full pl-9 pr-10 py-2.5 rounded-lg border border-amber-300 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-amber-500 bg-white shadow-2xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs transition-colors shadow-xs flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Masuk Sebagai Admin (Editable)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleUserSubmit} className="p-4 rounded-xl bg-blue-500/10 border border-blue-200 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase text-blue-950 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-blue-700" />
                  Password Login User (Read Only)
                </label>
                <span className="text-[11px] font-medium text-blue-950 bg-sky-200/60 px-2 py-0.5 rounded">
                  Kerahasiaan Terjaga
                </span>
              </div>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoFocus
                  value={userPassword}
                  onChange={(e) => setUserPassword(e.target.value)}
                  placeholder="Masukkan password User..."
                  className="w-full pl-9 pr-10 py-2.5 rounded-lg border border-blue-300 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-blue-600 bg-white shadow-2xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-extrabold text-xs transition-colors shadow-xs flex items-center justify-center gap-2"
              >
                <UserCheck className="w-4 h-4" />
                <span>Masuk Sebagai User (Read Only)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Feedback Messages */}
          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 font-bold flex items-center gap-2 animate-in fade-in duration-150">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-bold flex items-center gap-2 animate-in fade-in duration-150">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-3.5 flex items-center justify-between text-xs">
          <div className="text-slate-500 font-medium text-[11px]">
            Sistem Keamanan HACCP SPPG
          </div>
          {currentRole && (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg border border-slate-300 text-slate-700 font-bold hover:bg-slate-200/60 transition-colors"
            >
              Batal
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
