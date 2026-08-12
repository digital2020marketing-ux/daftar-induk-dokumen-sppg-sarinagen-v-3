import React, { useState } from 'react';
import { X, Download, Upload, FileSpreadsheet, Check, AlertCircle, Sparkles, FileText } from 'lucide-react';
import { DocumentItem, SppgMetadata } from '../types';
import { exportMasterListToExcel } from '../utils/excelExport';

interface ExportImportModalProps {
  documents: DocumentItem[];
  sppgMetadata: SppgMetadata;
  isOpen: boolean;
  onClose: () => void;
  onImportData: (importedDocs: DocumentItem[]) => void;
  onBatchUpdateLinks: (updates: { code: string; link: string }[]) => void;
}

export const ExportImportModal: React.FC<ExportImportModalProps> = ({
  documents,
  sppgMetadata,
  isOpen,
  onClose,
  onImportData,
  onBatchUpdateLinks
}) => {
  const [activeTab, setActiveTab] = useState<'export' | 'import' | 'batch'>('export');
  const [batchText, setBatchText] = useState('');
  const [batchMessage, setBatchMessage] = useState('');
  const [importMessage, setImportMessage] = useState('');

  if (!isOpen) return null;

  // Export Excel (.xlsx)
  const handleExportExcel = () => {
    exportMasterListToExcel(documents, sppgMetadata);
  };

  // Export to CSV
  const handleExportCSV = () => {
    const headers = ['Kode', 'Judul Dokumen', 'Kategori', 'Sub-Kategori', 'Status', 'Revisi', 'Tgl Berlaku', 'Link Drive', 'Catatan'];
    const rows = documents.map(d => [
      `"${d.code}"`,
      `"${d.title.replace(/"/g, '""')}"`,
      `"${d.categoryName.replace(/"/g, '""')}"`,
      `"${(d.subCategory || '').replace(/"/g, '""')}"`,
      `"${d.status}"`,
      `"${d.revision}"`,
      `"${d.effectiveDate || ''}"`,
      `"${d.link}"`,
      `"${(d.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Daftar_Induk_Dokumen_HACCP_SPPG_Bandung_Barat_Cipongkor_Sarinagen_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export JSON Backup
  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(documents, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `HACCP_SPPG_Bandung_Barat_Cipongkor_Sarinagen_Backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import JSON File
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].code) {
            onImportData(parsed);
            setImportMessage(`Berhasil mengimpor ${parsed.length} dokumen!`);
            setTimeout(() => {
              setImportMessage('');
              onClose();
            }, 1500);
          } else {
            setImportMessage('Format file JSON tidak valid. Pastikan data berasal dari hasil ekspor portal ini.');
          }
        } catch {
          setImportMessage('Gagal membaca file JSON. Format rusak atau tidak valid.');
        }
      };
    }
  };

  // Batch update links
  const handleProcessBatchLinks = () => {
    if (!batchText.trim()) return;

    // Parse lines like "2.7 https://drive.google.com/..." or "2.7: https://..." or "2.7, https://..."
    const lines = batchText.split('\n');
    const updates: { code: string; link: string }[] = [];

    lines.forEach(line => {
      const trimmed = line.trim();
      if (!trimmed) return;

      // regex matching code at start like 1.1 or 2.15 or 4.33
      const match = trimmed.match(/^([0-9]+\.[0-9]+)[\s,:=]+(https?:\/\/[^\s]+)/i);
      if (match) {
        updates.push({
          code: match[1],
          link: match[2]
        });
      }
    });

    if (updates.length > 0) {
      onBatchUpdateLinks(updates);
      setBatchMessage(`Berhasil memperbarui ${updates.length} link dokumen secara sekaligus!`);
      setBatchText('');
      setTimeout(() => {
        setBatchMessage('');
        onClose();
      }, 1500);
    } else {
      setBatchMessage('Tidak ada pola "Kode Link_URL" yang terdeteksi. Contoh format: 2.7 https://drive.google.com/file/...');
    }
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
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Ekspor, Impor & Update Massal Data</h3>
              <p className="text-xs text-sky-200">Kelola cadangan data Daftar Induk HACCP SPPG Bandung Barat Cipongkor Sarinagen</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-blue-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="border-b border-slate-200 bg-slate-50 px-6 pt-3 flex gap-4 text-sm font-semibold">
          <button
            onClick={() => setActiveTab('export')}
            className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
              activeTab === 'export' 
                ? 'border-blue-700 text-blue-800 font-bold' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>Ekspor Data (CSV/JSON)</span>
          </button>

          <button
            onClick={() => setActiveTab('batch')}
            className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
              activeTab === 'batch' 
                ? 'border-blue-700 text-blue-800 font-bold' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Update Massal Link</span>
          </button>

          <button
            onClick={() => setActiveTab('import')}
            className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
              activeTab === 'import' 
                ? 'border-blue-700 text-blue-800 font-bold' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>Impor Backup JSON</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6">
          
          {/* TAB 1: EXPORT */}
          {activeTab === 'export' && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">
                Unduh seluruh Daftar Induk Dokumen ({documents.length} item) dalam format Spreadsheet Excel (.xlsx) resmi 3 Sheet, CSV, atau file cadangan JSON.
              </p>

              {/* Featured XLSX Card */}
              <div className="p-4 rounded-xl border-2 border-emerald-500 bg-emerald-50/40 hover:bg-emerald-50 transition-all space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-emerald-700 text-white rounded-lg shadow-sm">
                      <FileSpreadsheet className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded font-mono">
                        Format Resmi Recommended
                      </span>
                      <h4 className="font-black text-slate-900 text-base mt-0.5">File Excel Master (.xlsx) - 3 Sheet</h4>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Menghasilkan workbook Excel lengkap dengan 3 Lembar Kerja: <strong className="text-emerald-900">1. Daftar Induk Dokumen</strong>, <strong className="text-emerald-900">2. Matriks Distribusi Dokumen</strong>, dan <strong className="text-emerald-900">3. Info Unit & Kontak SPPG</strong>. Siap dicetak atau diaudit!
                </p>
                <button
                  onClick={handleExportExcel}
                  className="w-full py-2.5 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs transition-colors shadow-md flex items-center justify-center gap-2 active:scale-95"
                >
                  <Download className="w-4 h-4 text-emerald-200" />
                  Unduh File Excel Dokumen (.xlsx)
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                
                {/* Export CSV */}
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-sky-50/50 hover:border-sky-300 transition-all space-y-3 flex flex-col justify-between">
                  <div>
                    <div className="p-2 bg-blue-100 text-blue-900 rounded-lg w-fit mb-2">
                      <FileText className="w-5 h-5" />
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm">Format Tabel CSV</h4>
                    <p className="text-xs text-slate-500 mt-1">
                      Format tabel ringkas CSV sederhana untuk diimpor ke aplikasi spreadsheet pihak ketiga.
                    </p>
                  </div>
                  <button
                    onClick={handleExportCSV}
                    className="w-full py-2 px-3 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs transition-colors shadow-xs flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Unduh CSV
                  </button>
                </div>

                {/* Export JSON */}
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-sky-50/50 hover:border-sky-300 transition-all space-y-3 flex flex-col justify-between">
                  <div>
                    <div className="p-2 bg-sky-100 text-sky-800 rounded-lg w-fit mb-2">
                      <Download className="w-5 h-5" />
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm">Backup Sistem Full (JSON)</h4>
                    <p className="text-xs text-slate-500 mt-1">
                      Menyimpan seluruh tautan, status, dan riwayat revisi untuk dipulihkan di komputer lain.
                    </p>
                  </div>
                  <button
                    onClick={handleExportJSON}
                    className="w-full py-2 px-3 rounded-lg bg-blue-950 hover:bg-blue-900 text-white font-semibold text-xs transition-colors shadow-xs flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4 text-amber-300" />
                    Unduh Backup JSON
                  </button>
                </div>

              </div>
            </div>
          )}

          {/* TAB 2: BATCH LINK UPDATE */}
          {activeTab === 'batch' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-600">
                Punya banyak link Google Drive yang ingin dimasukkan sekaligus? Tempelkan baris teks dengan format <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-blue-800 font-bold">KODE [spasi / titik dua] LINK_DRIVE</code> di bawah ini.
              </p>

              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs font-mono text-slate-700 space-y-1">
                <div className="font-bold text-slate-900">Contoh input:</div>
                <div>2.7 https://drive.google.com/file/d/abc.../view</div>
                <div>2.8: https://drive.google.com/file/d/def.../view</div>
                <div>3.1 https://drive.google.com/file/d/ghi.../view</div>
              </div>

              <textarea
                rows={6}
                value={batchText}
                onChange={(e) => setBatchText(e.target.value)}
                className="w-full p-3 rounded-lg border border-slate-300 font-mono text-xs focus:ring-2 focus:ring-blue-700 focus:border-blue-700 text-slate-900"
                placeholder="Tempelkan daftar link di sini..."
              />

              {batchMessage && (
                <div className={`p-3 rounded-lg text-xs font-medium flex items-center gap-2 ${
                  batchMessage.includes('Berhasil') ? 'bg-sky-100 text-blue-900' : 'bg-rose-100 text-rose-800'
                }`}>
                  {batchMessage.includes('Berhasil') ? <Check className="w-4 h-4 text-blue-700" /> : <AlertCircle className="w-4 h-4" />}
                  <span>{batchMessage}</span>
                </div>
              )}

              <button
                onClick={handleProcessBatchLinks}
                className="w-full py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm transition-colors shadow-md flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                Proses & Update Link Sekaligus
              </button>
            </div>
          )}

          {/* TAB 3: IMPORT */}
          {activeTab === 'import' && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">
                Pulihkan data Daftar Induk Dokumen dari file cadangan JSON yang telah diunduh sebelumnya.
              </p>

              <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center bg-slate-50 hover:bg-slate-100/80 transition-colors">
                <Upload className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                <label className="block text-sm font-bold text-slate-800 mb-1 cursor-pointer">
                  Pilih File Cadangan JSON
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
                <p className="text-xs text-slate-500">
                  Klik di sini untuk menjelajah file dari perangkat Anda.
                </p>
              </div>

              {importMessage && (
                <div className={`p-3 rounded-lg text-xs font-medium flex items-center gap-2 ${
                  importMessage.includes('Berhasil') ? 'bg-sky-100 text-blue-900' : 'bg-rose-100 text-rose-800'
                }`}>
                  {importMessage.includes('Berhasil') ? <Check className="w-4 h-4 text-blue-700" /> : <AlertCircle className="w-4 h-4" />}
                  <span>{importMessage}</span>
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
