import React, { useState } from 'react';
import { ShieldCheck, UserCheck, Lock, Eye, EyeOff, AlertCircle, CheckCircle2, ArrowRight, ShieldAlert, Award, FileText } from 'lucide-react';
import { UserRole, SppgMetadata } from '../types';

interface LoginGateProps {
  metadata: SppgMetadata;
  onLoginSuccess: (role: UserRole) => void;
}

export const LoginGate: React.FC<LoginGateProps> = ({ metadata, onLoginSuccess }) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>('user');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanPassword = password.trim();

    if (selectedRole === 'admin') {
      if (cleanPassword === 'Admin123') {
        setSuccessMsg('Autentikasi Admin berhasil! Membuka Portal Editable...');
        setTimeout(() => {
          onLoginSuccess('admin');
        }, 800);
      } else {
        setErrorMsg('Password Admin salah! Silakan periksa kembali password Anda.');
      }
    } else {
      if (cleanPassword === 'User123') {
        setSuccessMsg('Autentikasi User berhasil! Membuka Portal Read Only...');
        setTimeout(() => {
          onLoginSuccess('user');
        }, 800);
      } else {
        setErrorMsg('Password User salah! Silakan periksa kembali password Anda.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between relative overflow-hidden font-sans">
      
      {/* Background Decorative Gradient Blurs */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header Branding Bar */}
      <header className="border-b-4 border-[#e5a93c] bg-[#0e1d33] px-4 sm:px-8 py-3.5 flex items-center justify-between z-10">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center p-1 shadow-md border-2 border-[#e5a93c] shrink-0">
            <img 
              src="https://i.ibb.co.com/Nn6JMkDK/logo-BGN.png" 
              alt="Logo BGN" 
              className="w-full h-full object-contain" 
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-black text-white leading-tight">
              SPPG BANDUNG BARAT CIPONGKOR SARINAGEN HACCP PORTAL
            </h1>
            <p className="text-xs text-amber-300 font-mono font-semibold">
              Satuan Pelayanan Pemenuhan Gizi (SPPG)
            </p>
          </div>
        </div>

        <div className="hidden md:flex items-center space-x-2">
          <span className="text-[11px] bg-[#162a4a] text-amber-300 font-mono font-bold px-3 py-1 rounded-full border border-blue-800 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-amber-400" />
            Standar CXC 1:1969
          </span>
        </div>
      </header>

      {/* Main Login Gate Form Center Card */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 z-10 my-6">
        <div className="w-full max-w-xl bg-white text-slate-900 rounded-3xl shadow-2xl border-2 border-sky-300 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          
          {/* Card Top Title Banner */}
          <div className="bg-[#0e1d33] text-white p-6 sm:p-8 text-center relative border-b-4 border-[#e5a93c]">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#162a4a] border border-blue-800 text-amber-300 text-xs font-mono font-bold mb-3 shadow-inner">
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              PINTU GERBANG AUTENTIKASI MASUK
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              Sistem Daftar Induk Dokumen & Rekaman Sistem Keamanan Pangan HACCP
            </h2>
            <p className="text-xs sm:text-sm text-sky-200 mt-1 max-w-md mx-auto">
              Silakan pilih mode peran akses dan masukkan password resmi untuk masuk ke portal.
            </p>
          </div>

          {/* Form Body */}
          <form onSubmit={handleLogin} className="p-6 sm:p-8 space-y-6">
            
            {/* Step 1: Select Role (2 Large Cards) */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2.5">
                1. Pilih Peran Akses Pengguna
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Admin Option Card */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole('admin');
                    setErrorMsg('');
                  }}
                  className={`p-4 rounded-2xl text-left border-2 transition-all flex flex-col justify-between relative cursor-pointer ${
                    selectedRole === 'admin'
                      ? 'border-amber-500 bg-amber-50/80 shadow-md ring-2 ring-amber-500/20'
                      : 'border-slate-200 hover:border-slate-300 bg-slate-50/50 hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        selectedRole === 'admin' ? 'bg-amber-200 text-amber-950' : 'bg-slate-200 text-slate-700'
                      }`}>
                        Akses Penuh
                      </span>
                      <ShieldCheck className={`w-5 h-5 ${selectedRole === 'admin' ? 'text-amber-600' : 'text-slate-400'}`} />
                    </div>
                    <h3 className="font-extrabold text-sm text-slate-900">Admin (Editable)</h3>
                    <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                      Kelola master data: Tambah, Edit, Hapus dokumen, update link Drive & Backup JSON.
                    </p>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-200/80 flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-amber-900 bg-amber-100 px-2 py-0.5 rounded border border-amber-300/60">
                      Terproteksi Password Admin
                    </span>
                    <span className={`text-xs font-bold ${selectedRole === 'admin' ? 'text-amber-700' : 'text-slate-400'}`}>
                      {selectedRole === 'admin' ? 'Dipilih ✓' : 'Pilih'}
                    </span>
                  </div>
                </button>

                {/* User Option Card */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole('user');
                    setErrorMsg('');
                  }}
                  className={`p-4 rounded-2xl text-left border-2 transition-all flex flex-col justify-between relative cursor-pointer ${
                    selectedRole === 'user'
                      ? 'border-blue-600 bg-sky-50/80 shadow-md ring-2 ring-blue-600/20'
                      : 'border-slate-200 hover:border-slate-300 bg-slate-50/50 hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        selectedRole === 'user' ? 'bg-sky-200 text-blue-950' : 'bg-slate-200 text-slate-700'
                      }`}>
                        Akses Lihat
                      </span>
                      <UserCheck className={`w-5 h-5 ${selectedRole === 'user' ? 'text-blue-600' : 'text-slate-400'}`} />
                    </div>
                    <h3 className="font-extrabold text-sm text-slate-900">User (Read Only)</h3>
                    <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                      Pratinjau dokumen, cari, salin link Drive, cetak laporan audit HACCP & matriks distribusi.
                    </p>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-200/80 flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-blue-950 bg-sky-100 px-2 py-0.5 rounded border border-sky-300/60">
                      Terproteksi Password User
                    </span>
                    <span className={`text-xs font-bold ${selectedRole === 'user' ? 'text-blue-700' : 'text-slate-400'}`}>
                      {selectedRole === 'user' ? 'Dipilih ✓' : 'Pilih'}
                    </span>
                  </div>
                </button>
              </div>
            </div>

            {/* Step 2: Password Input */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  2. Masukkan Password {selectedRole === 'admin' ? 'Admin' : 'User'} <span className="text-rose-600">*</span>
                </label>
                <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                  Rahasia Pengguna
                </span>
              </div>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoFocus
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={`Masukkan password ${selectedRole === 'admin' ? 'Admin' : 'User'}...`}
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-blue-700 focus:border-blue-700 bg-white shadow-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Alert Messages */}
            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-bold flex items-center gap-2.5 animate-in fade-in duration-150">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-bold flex items-center gap-2.5 animate-in fade-in duration-150">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className={`w-full py-3.5 px-6 rounded-xl text-white font-black text-sm tracking-wide transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 active:scale-98 cursor-pointer ${
                selectedRole === 'admin'
                  ? 'bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800'
                  : 'bg-gradient-to-r from-blue-700 to-indigo-800 hover:from-blue-800 hover:to-indigo-900'
              }`}
            >
              {selectedRole === 'admin' ? (
                <>
                  <ShieldCheck className="w-5 h-5 text-amber-300" />
                  <span>MASUK SEBAGAI ADMIN (EDITABLE)</span>
                </>
              ) : (
                <>
                  <UserCheck className="w-5 h-5 text-sky-300" />
                  <span>MASUK SEBAGAI USER (READ ONLY)</span>
                </>
              )}
              <ArrowRight className="w-5 h-5" />
            </button>

          </form>

          {/* Quick Notice Footer */}
          <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 text-center text-xs text-slate-500">
            <p className="font-semibold text-slate-700">
              Satuan Pelayanan Pemenuhan Gizi (SPPG)
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Portal Terproteksi Autentikasi Pengguna & Sesi Terenkripsi
            </p>
          </div>

        </div>
      </main>

      {/* Footer Branding */}
      <footer className="border-t border-blue-900/40 bg-blue-950/60 py-3 text-center text-[11px] text-sky-200/70 z-10">
        Daftar Induk Dokumen HACCP SPPG &copy; {new Date().getFullYear()} — Hak Cipta Dilindungi
      </footer>

    </div>
  );
};
