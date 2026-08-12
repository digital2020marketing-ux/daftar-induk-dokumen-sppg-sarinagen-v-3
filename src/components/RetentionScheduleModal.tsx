import React, { useState } from 'react';
import { X, Clock, Trash2, ShieldAlert, FileText, CheckCircle2, Search, Printer, Calendar, Info, Building2, FileSignature, Download } from 'lucide-react';
import { DocumentItem, SppgMetadata, UserRole } from '../types';
import { DigitalDisposalReportModal } from './DigitalDisposalReportModal';

export interface RetentionRule {
  id: string;
  categoryCode: string;
  subCategoryName: string;
  retentionPeriod: string;
  disposalMethod: string;
  scheduleTime: string;
  responsibleParty: string;
  description: string;
  badgeBg: string;
}

export const SPPG_RETENTION_RULES: RetentionRule[] = [
  {
    id: 'ret-1',
    categoryCode: '9.1 - 9.4',
    subCategoryName: 'A. Rekaman Penerimaan, Storage & Distribusi',
    retentionPeriod: '1 Tahun',
    disposalMethod: 'Pencacahan Kertas (Shredder) / Didaur Ulang Sisi Belakang Kosong',
    scheduleTime: 'Akhir Tahun Anggaran (Bulan Desember)',
    responsibleParty: 'Tim Logistik & Pengendali Dokumen SPPG',
    description: 'Log harian penerimaan bahan baku, checklist kondisi ruang simpan, serta log pengiriman. Kertas fisik yang telah dicoret/di-stamp batal dapat dimanfaatkan kembali sisi belakangnya (kertas buram draf).',
    badgeBg: 'bg-emerald-100 text-emerald-950 border-emerald-300'
  },
  {
    id: 'ret-2',
    categoryCode: '9.5 - 9.10',
    subCategoryName: 'B. Pemantauan Suhu, Pemasakan & CCP',
    retentionPeriod: '2 Tahun',
    disposalMethod: 'Pencacahan Kertas / Didaur Ulang Bagian Belakang Putih dengan Berita Acara',
    scheduleTime: 'Setiap 2 Tahun (Pasca Audit Verifikasi Tahun Berjalan)',
    responsibleParty: 'Pengawas Gizi / Ketua Tim HACCP & QC',
    description: 'Log pemantauan Titik Kendali Kritis (CCP 1 & CCP 2), suhu pengolahan/pemasakan, holding temperature, dan tindakan koreksi harian.',
    badgeBg: 'bg-blue-100 text-blue-950 border-blue-300'
  },
  {
    id: 'ret-3',
    categoryCode: '9.11 - 9.13',
    subCategoryName: 'C. Higiene, Sanitasi & Pest Control',
    retentionPeriod: '1 Tahun',
    disposalMethod: 'Paper Shredder / Reuse Sisi Belakang Putih & Purging Digital Log',
    scheduleTime: 'Akhir Tahun Anggaran (Bulan Desember)',
    responsibleParty: 'Tim Sanitasi & Quality Control SPPG',
    description: 'Checklist kebersihan area dapur, pencucian alat, penggunaan bahan kimia sanitasi, serta laporan inspeksi hama (pest control).',
    badgeBg: 'bg-amber-100 text-amber-950 border-amber-300'
  },
  {
    id: 'ret-4',
    categoryCode: '9.14 - 9.18',
    subCategoryName: 'D. Hasil Uji Lab, Kalibrasi & Audit Internal',
    retentionPeriod: '3 Tahun',
    disposalMethod: 'Pemusnahan Berita Acara Resmi disaksikan Kepala SPPG',
    scheduleTime: 'Setiap 3 Tahun (Pasca Resertifikasi / Audit Eksternal)',
    responsibleParty: 'Ketua Tim HACCP & Kepala SPPG',
    description: 'Sertifikat Analisis (CoA) air & makanan, sertifikat kalibrasi alat ukur/termometer, laporan audit internal, serta lembar CAPA.',
    badgeBg: 'bg-indigo-100 text-indigo-950 border-indigo-300'
  },
  {
    id: 'ret-5',
    categoryCode: '9.19',
    subCategoryName: 'D. Penarikan Produk (Recall) & Pemusnahan Pangan',
    retentionPeriod: '5 Tahun',
    disposalMethod: 'Pemusnahan Berita Acara Khusus disaksikan Tim HACCP & Dinkes',
    scheduleTime: 'Setelah 5 Tahun sejak Kasus Penarikan Selesai Ditolak/Ditutup',
    responsibleParty: 'Kepala SPPG & Tim Legal/Keamanan Pangan',
    description: 'Rekaman khusus insiden ketidaksesuaian kritis, keluhan konsumen, prosedur recall, serta bukti fisik pemusnahan pangan yang terkontaminasi.',
    badgeBg: 'bg-rose-100 text-rose-950 border-rose-300'
  },
  {
    id: 'ret-6',
    categoryCode: '9.20 - 9.21',
    subCategoryName: 'E. Pelatihan Personel & Kualifikasi Supplier',
    retentionPeriod: '3 Tahun',
    disposalMethod: 'Pencacahan Fisik & Deletasi Rekam Kualifikasi Supplier Non-Aktif',
    scheduleTime: 'Setiap 3 Tahun / Pasca Berakhirnya Masa Kontrak Supplier',
    responsibleParty: 'HRD & Tim Pengadaan SPPG',
    description: 'Daftar hadir & evaluasi pelatihan keamanan pangan personel dapur serta berkas kualifikasi/sertifikat halal & hygiene supplier.',
    badgeBg: 'bg-purple-100 text-purple-950 border-purple-300'
  }
];

export function getDocRetentionDetails(doc: DocumentItem) {
  if (doc.retentionPeriod && doc.disposalMethod) {
    return {
      period: doc.retentionPeriod,
      method: doc.disposalMethod,
      schedule: 'Sesuai Jadwal Retensi Mutu SPPG',
      responsible: 'Pengendali Dokumen & Tim HACCP'
    };
  }

  const code = (doc.code || '').trim();
  const sub = (doc.subCategory || '').toLowerCase();
  const title = (doc.title || '').toLowerCase();

  if (code.startsWith('9.19') || title.includes('recall') || title.includes('penarikan')) {
    return {
      period: '5 Tahun',
      method: 'Pemusnahan Berita Acara Resmi disaksikan Kepala SPPG & Dinkes',
      schedule: '5 Tahun pasca penyelesaian kasus',
      responsible: 'Kepala SPPG & Tim HACCP'
    };
  }

  if (code.startsWith('9.14') || code.startsWith('9.15') || code.startsWith('9.16') || code.startsWith('9.17') || code.startsWith('9.18') || sub.includes('verifikasi') || title.includes('lab') || title.includes('kalibrasi') || title.includes('audit')) {
    return {
      period: '3 Tahun',
      method: 'Pemusnahan Fisik (Paper Shredder) & Berita Acara Disaksikan Tim QC',
      schedule: 'Setiap 3 Tahun Pasca Audit',
      responsible: 'Ketua Tim HACCP & Kepala SPPG'
    };
  }

  if (code.startsWith('9.5') || code.startsWith('9.6') || code.startsWith('9.7') || code.startsWith('9.8') || code.startsWith('9.9') || code.startsWith('9.10') || title.includes('ccp') || title.includes('suhu') || title.includes('pemasakan')) {
    return {
      period: '2 Tahun',
      method: 'Pencacahan Kertas & Berita Acara Pemusnahan Rekaman',
      schedule: 'Setiap 2 Tahun Pasca Verifikasi Audit',
      responsible: 'Pengawas Gizi & Tim QC'
    };
  }

  if (code.startsWith('9.20') || code.startsWith('9.21') || sub.includes('kompetensi') || sub.includes('pemasok')) {
    return {
      period: '3 Tahun',
      method: 'Pencacahan Fisik & Hapus Arsip Supplier Non-Aktif',
      schedule: 'Setiap 3 Tahun / Berakhir Kontrak',
      responsible: 'HRD & Tim Pengadaan'
    };
  }

  // Default for daily logs/sanitation (9.1 - 9.4, 9.11 - 9.13)
  return {
    period: '1 Tahun',
    method: 'Pencacahan Kertas (Paper Shredder) & Cleansing File Digital',
    schedule: 'Akhir Tahun Anggaran (Bulan Desember)',
    responsible: 'Tim Logistik & Sanitasi SPPG'
  };
}

interface RetentionScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  documents: DocumentItem[];
  userRole?: UserRole;
  metadata?: SppgMetadata;
}

export const RetentionScheduleModal: React.FC<RetentionScheduleModalProps> = ({
  isOpen,
  onClose,
  documents,
  metadata
}) => {
  if (!isOpen) return null;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTab, setSelectedTab] = useState<'policy' | 'documents'>('policy');
  const [isDisposalReportOpen, setIsDisposalReportOpen] = useState(false);

  const cat9Docs = documents.filter(d => Number(d.categoryId) === 9);

  const filteredDocs = cat9Docs.filter(d => 
    d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (d.subCategory && d.subCategory.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleDownloadRetentionDoc = () => {
    let policyRows = '';
    SPPG_RETENTION_RULES.forEach((rule) => {
      policyRows += `
        <tr>
          <td style="border:1px solid #000; padding:6px; font-weight:bold;">${rule.categoryCode}</td>
          <td style="border:1px solid #000; padding:6px;"><b>${rule.subCategoryName}</b><br><small style="color:#555;">${rule.description}</small></td>
          <td style="border:1px solid #000; padding:6px; text-align:center; font-weight:bold;">${rule.retentionPeriod}</td>
          <td style="border:1px solid #000; padding:6px;">${rule.disposalMethod}</td>
          <td style="border:1px solid #000; padding:6px; font-size:9pt;">${rule.responsibleParty}</td>
        </tr>
      `;
    });

    const docHtml = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>Matriks Retensi Rekaman Mutu SPPG Sarinagen</title>
        <style>
          body { font-family: 'Times New Roman', Times, serif; font-size: 11pt; margin: 30px; }
          .header { text-align: center; border-bottom: 3px double #000; padding-bottom: 10px; margin-bottom: 20px; }
          .header h2 { margin: 0; font-size: 14pt; }
          .header h3 { margin: 2px 0; font-size: 12pt; font-weight: normal; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 10pt; }
          th { border: 1px solid #000; padding: 6px; background-color: #f2f2f2; text-align: center; }
          td { border: 1px solid #000; padding: 6px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>KELOMPOK KERJA PENYEDIAAN PANGAN GIZI (SPPG)</h2>
          <h3>MATRIKS MASA SIMPAN (RETENSI) & JADWAL PEMUSNAHAN REKAMAN MUTU HACCP</h3>
          <p style="margin:0; font-size:9pt; font-style:italic;">SPPG Bandung Barat Cipongkor Sarinagen</p>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 80px;">Kode Sub</th>
              <th>Kategori Rekaman Mutu</th>
              <th style="width: 90px;">Masa Simpan</th>
              <th style="width: 180px;">Metode Pemusnahan</th>
              <th style="width: 140px;">Penanggung Jawab</th>
            </tr>
          </thead>
          <tbody>
            ${policyRows}
          </tbody>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff' + docHtml], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Matriks_Retensi_Dokumen_SPPG_Sarinagen.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    try {
      const printWin = window.open('', '_blank');
      if (printWin) {
        let policyRows = '';
        SPPG_RETENTION_RULES.forEach((rule) => {
          policyRows += `
            <tr>
              <td style="border:1px solid #000; padding:6px; font-weight:bold;">${rule.categoryCode}</td>
              <td style="border:1px solid #000; padding:6px;"><b>${rule.subCategoryName}</b><br><small style="color:#555;">${rule.description}</small></td>
              <td style="border:1px solid #000; padding:6px; text-align:center; font-weight:bold;">${rule.retentionPeriod}</td>
              <td style="border:1px solid #000; padding:6px;">${rule.disposalMethod}</td>
              <td style="border:1px solid #000; padding:6px; font-size:9pt;">${rule.responsibleParty}</td>
            </tr>
          `;
        });

        printWin.document.write(`
          <html>
          <head>
            <title>Matriks Retensi Dokumen SPPG Sarinagen</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 30px; font-size: 10pt; color: #000; }
              .header { text-align: center; border-bottom: 3px double #000; padding-bottom: 10px; margin-bottom: 20px; }
              .header h2 { margin: 0; font-size: 13pt; }
              table { width: 100%; border-collapse: collapse; margin-top: 15px; }
              th { border: 1px solid #000; padding: 6px; background-color: #f2f2f2; text-align: center; }
              td { border: 1px solid #000; padding: 6px; }
            </style>
          </head>
          <body>
            <div class="header">
              <h2>KELOMPOK KERJA PENYEDIAAN PANGAN GIZI (SPPG)</h2>
              <h3 style="margin:4px 0;">MATRIKS MASA SIMPAN (RETENSI) & JADWAL PEMUSNAHAN REKAMAN MUTU HACCP</h3>
              <p style="margin:0; font-size:9pt;">Bandung Barat Cipongkor Sarinagen</p>
            </div>
            <table>
              <thead>
                <tr>
                  <th style="width: 80px;">Kode Sub</th>
                  <th>Kategori Rekaman Mutu</th>
                  <th style="width: 90px;">Masa Simpan</th>
                  <th style="width: 180px;">Metode Pemusnahan</th>
                  <th style="width: 140px;">Penanggung Jawab</th>
                </tr>
              </thead>
              <tbody>
                ${policyRows}
              </tbody>
            </table>
            <script>
              window.onload = function() { window.print(); };
            </script>
          </body>
          </html>
        `);
        printWin.document.close();
      } else {
        window.print();
      }
    } catch {
      window.print();
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/65 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl overflow-hidden animate-in zoom-in-95 duration-150 my-6 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-[#0e1d33] px-5 py-4 text-white flex items-center justify-between border-b border-amber-400/80 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-[#162a4a] rounded-xl text-amber-300 border border-amber-400/60 shadow-2xs">
              <Clock className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-black text-amber-300 bg-blue-950 px-2 py-0.5 rounded border border-amber-400/50">
                  MENU 9 & REKAMAN MUTU
                </span>
                <span className="text-[10px] font-bold text-sky-200 bg-blue-900 px-2 py-0.5 rounded border border-blue-800">
                  SPPG BANDUNG BARAT
                </span>
              </div>
              <h3 className="text-base font-bold text-white mt-0.5">
                Daftar Masa Simpan (Retensi) & Jadwal Pemusnahan Rekaman Mutu
              </h3>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadRetentionDoc}
              className="p-1.5 rounded-lg text-emerald-300 hover:text-white bg-emerald-600/30 hover:bg-emerald-600/50 border border-emerald-400/40 transition-colors flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 cursor-pointer shadow-2xs"
              title="Download Matriks Retensi (.doc) langsung ke perangkat"
            >
              <Download className="w-4 h-4 text-emerald-300" />
              <span className="hidden sm:inline">Download File (.doc)</span>
            </button>
            <button
              onClick={handlePrint}
              className="p-1.5 rounded-lg text-sky-200 hover:text-white hover:bg-blue-900 transition-colors flex items-center gap-1 text-xs font-bold px-2.5 py-1 bg-blue-900/60 border border-blue-800 cursor-pointer"
              title="Cetak / PDF Jadwal Retensi"
            >
              <Printer className="w-4 h-4 text-amber-300" />
              <span className="hidden sm:inline">Cetak</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-blue-900 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Sub-Header Tabs */}
        <div className="bg-slate-100 px-5 py-2.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedTab('policy')}
              className={`px-3.5 py-1.5 rounded-lg font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
                selectedTab === 'policy'
                  ? 'bg-blue-950 text-white shadow-2xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-300'
              }`}
            >
              <Info className="w-3.5 h-3.5 text-amber-300" />
              <span>Kebijakan Matriks Retensi Mutu</span>
            </button>
            <button
              onClick={() => setSelectedTab('documents')}
              className={`px-3.5 py-1.5 rounded-lg font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
                selectedTab === 'documents'
                  ? 'bg-blue-950 text-white shadow-2xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-300'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-sky-300" />
              <span>Daftar Masa Simpan Per-Dokumen ({cat9Docs.length})</span>
            </button>
          </div>

          <button
            onClick={() => setIsDisposalReportOpen(true)}
            className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
            title="Klik untuk membuat / mencetak Berita Acara Pemusnahan Rekaman Mutu Digital (Form FRM/SPPG-SRG/DOK-05)"
          >
            <FileSignature className="w-4 h-4 text-amber-300" />
            <span>Buat Berita Acara Pemusnahan Digital</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs text-slate-800 flex-1">
          
          {selectedTab === 'policy' ? (
            /* TAB 1: Kebijakan Matriks Retensi */
            <div className="space-y-4">
              
              {/* Banner Penjelasan Keputusan Retensi */}
              <div className="p-4 bg-sky-50 rounded-xl border border-sky-200 space-y-2">
                <div className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-blue-900 shrink-0" />
                  <h4 className="font-extrabold text-blue-950 text-sm">
                    Keputusan Masa Simpan (Retensi) & Pemusnahan Rekaman Mutu SPPG
                  </h4>
                </div>
                <p className="text-slate-700 text-xs leading-relaxed">
                  Sesuai ketentuan keamanan pangan dan audit Sistem HACCP, setiap rekaman harian yang telah diisi oleh personel dapur SPPG Bandung Barat Cipongkor Sarinagen <strong>wajib disimpan dalam rentang waktu terukur</strong> sebelum dilakukan pemusnahan secara resmi.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-sky-200/80 text-[11px]">
                  <div className="bg-white p-2 rounded-lg border border-sky-100">
                    <span className="font-extrabold text-slate-900 block">1. Masa Simpan Terhitung</span>
                    <span className="text-slate-600">Sejak tanggal dokumen diisi / diterbitkan secara resmi.</span>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-sky-100">
                    <span className="font-extrabold text-slate-900 block">2. Metode Pemusnahan</span>
                    <span className="text-slate-600">Pencacahan kertas (paper shredder) & penghapusan arsip digital.</span>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-sky-100">
                    <span className="font-extrabold text-slate-900 block">3. Legalisasi Pemusnahan</span>
                    <span className="text-slate-600">Wajib disertai Berita Acara Pemusnahan Rekaman Mutu.</span>
                  </div>
                </div>
              </div>

              {/* Grid Rules */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {SPPG_RETENTION_RULES.map((rule) => (
                  <div 
                    key={rule.id} 
                    className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs hover:border-blue-300 transition-colors space-y-2.5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className={`px-2 py-0.5 rounded font-mono font-extrabold text-[10px] border ${rule.badgeBg}`}>
                          KODE {rule.categoryCode}
                        </span>
                        <span className="px-2.5 py-1 rounded-full font-extrabold text-xs bg-blue-950 text-amber-300 border border-blue-900 flex items-center gap-1 shadow-2xs">
                          <Clock className="w-3 h-3 text-amber-300" />
                          Simpan: {rule.retentionPeriod}
                        </span>
                      </div>
                      
                      <h5 className="font-bold text-slate-900 text-xs sm:text-sm">
                        {rule.subCategoryName}
                      </h5>
                      <p className="text-[11px] text-slate-600 leading-relaxed mt-1">
                        {rule.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 space-y-1.5 text-[11px] bg-slate-50/80 p-2.5 rounded-lg">
                      <div className="flex items-start gap-1.5">
                        <Trash2 className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-extrabold text-slate-800">Metode Pemusnahan: </span>
                          <span className="text-slate-700 font-medium">{rule.disposalMethod}</span>
                        </div>
                      </div>

                      <div className="flex items-start gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-blue-700 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-extrabold text-slate-800">Jadwal Pemusnahan: </span>
                          <span className="text-slate-700 font-medium">{rule.scheduleTime}</span>
                        </div>
                      </div>

                      <div className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-extrabold text-slate-800">Penanggung Jawab: </span>
                          <span className="text-slate-700 font-semibold">{rule.responsibleParty}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          ) : (
            /* TAB 2: Daftar Per-Dokumen Menu 9 */
            <div className="space-y-3">
              {/* Filter Bar */}
              <div className="flex items-center justify-between gap-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari kode atau nama rekaman mutu Menu 9..."
                    className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white text-slate-900 focus:ring-2 focus:ring-blue-800"
                  />
                </div>
                <span className="text-xs font-bold text-slate-600 whitespace-nowrap hidden sm:inline">
                  Menampilkan {filteredDocs.length} dari {cat9Docs.length} Rekaman
                </span>
              </div>

              {/* Table List of Menu 9 Documents */}
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-100 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                        <th className="py-2.5 px-3 text-center w-14">Kode</th>
                        <th className="py-2.5 px-4 min-w-[220px]">Nama Rekaman / Log Terisi</th>
                        <th className="py-2.5 px-3 w-40">Sub-Kategori</th>
                        <th className="py-2.5 px-3 text-center w-28">Masa Simpan</th>
                        <th className="py-2.5 px-4 min-w-[200px]">Metode & Cara Pemusnahan</th>
                        <th className="py-2.5 px-3 w-36">Jadwal / Penanggung Jawab</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs">
                      {filteredDocs.map((doc) => {
                        const details = getDocRetentionDetails(doc);
                        return (
                          <tr key={doc.id} className="hover:bg-sky-50/50 transition-colors">
                            {/* Kode */}
                            <td className="py-3 px-3 text-center font-mono font-extrabold align-top">
                              <span className="px-2 py-0.5 rounded text-[11px] bg-blue-50 text-blue-950 border border-blue-200 inline-block font-extrabold">
                                {doc.code}
                              </span>
                            </td>

                            {/* Nama Dokumen */}
                            <td className="py-3 px-4 align-top">
                              <div className="font-bold text-slate-900 text-xs leading-snug">
                                {doc.title}
                              </div>
                              <div className="text-[10px] text-slate-500 font-medium mt-0.5">
                                Tanggal Berlaku: <span className="font-semibold text-slate-700">{doc.effectiveDate || '13 Juli 2026'}</span>
                              </div>
                            </td>

                            {/* Sub-Kategori */}
                            <td className="py-3 px-3 align-top text-slate-700 font-medium text-[11px]">
                              {doc.subCategory || '-'}
                            </td>

                            {/* Masa Simpan */}
                            <td className="py-3 px-3 text-center align-top">
                              <span className={`inline-block px-2.5 py-1 rounded-full font-extrabold text-[11px] border whitespace-nowrap shadow-2xs ${
                                details.period === '5 Tahun'
                                  ? 'bg-rose-100 text-rose-950 border-rose-300'
                                  : details.period === '3 Tahun'
                                  ? 'bg-indigo-100 text-indigo-950 border-indigo-300'
                                  : details.period === '2 Tahun'
                                  ? 'bg-blue-100 text-blue-950 border-blue-300'
                                  : 'bg-emerald-100 text-emerald-950 border-emerald-300'
                              }`}>
                                {details.period}
                              </span>
                            </td>

                            {/* Metode Pemusnahan */}
                            <td className="py-3 px-4 align-top text-slate-800 font-medium leading-relaxed">
                              {details.method}
                            </td>

                            {/* Jadwal & PJ */}
                            <td className="py-3 px-3 align-top text-[11px]">
                              <span className="font-bold text-slate-800 block">{details.schedule}</span>
                              <span className="text-slate-500 block text-[10px] mt-0.5">PJ: {details.responsible}</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* Warning Banner / Catatan Prosedur */}
          <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-300 text-amber-950 text-xs space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-extrabold text-amber-900">
                <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
                <span>SOP Pemusnahan Dokumen Rekaman Mutu SPPG:</span>
              </div>
              <button
                onClick={() => setIsDisposalReportOpen(true)}
                className="px-3 py-1 bg-amber-400 hover:bg-amber-500 text-blue-950 font-black text-[11px] rounded-lg border border-amber-500 shadow-2xs flex items-center gap-1 cursor-pointer"
              >
                <FileSignature className="w-3.5 h-3.5 text-blue-950" />
                <span>Buka Form Berita Acara (FRM-05)</span>
              </button>
            </div>
            <p className="leading-relaxed text-[11px] text-amber-900/90">
              Setiap pelaksanaan pemusnahan rekaman mutu yang telah habis masa simpan wajib dibuatkan <strong>Berita Acara Pemusnahan Rekaman Mutu (Form FRM/SPPG-SRG/DOK-05)</strong> yang ditandatangani oleh Pengendali Dokumen, Ketua Tim HACCP, dan disetujui oleh Kepala SPPG Bandung Barat Cipongkor Sarinagen.
            </p>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 flex justify-between items-center shrink-0">
          <span className="text-[10px] text-slate-500 font-medium hidden sm:inline">
            Sistem Dokumen Induk SPPG — Ketetapan Masa Simpan & Pemusnahan Rekaman Mutu
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsDisposalReportOpen(true)}
              className="px-3.5 py-2 bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <FileSignature className="w-4 h-4 text-amber-300" />
              <span>Berita Acara Digital</span>
            </button>
            <button
              onClick={onClose}
              className="px-5 py-2 bg-[#0e1d33] hover:bg-blue-950 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              Tutup Matriks Retensi
            </button>
          </div>
        </div>

      </div>

      {/* Render Digital Disposal Report Modal */}
      <DigitalDisposalReportModal
        isOpen={isDisposalReportOpen}
        onClose={() => setIsDisposalReportOpen(false)}
        documents={documents}
        metadata={metadata}
      />
    </div>
  );
};
