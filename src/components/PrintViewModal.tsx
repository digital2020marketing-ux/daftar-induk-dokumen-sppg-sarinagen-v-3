import React, { useState } from 'react';
import { X, Printer, ShieldCheck, CheckCircle, FileX, Download, FileSpreadsheet, Globe } from 'lucide-react';
import { DocumentItem, SppgMetadata } from '../types';
import { getDocDisplayDetails } from './DocumentTable';

interface PrintViewModalProps {
  documents: DocumentItem[];
  metadata: SppgMetadata;
  isOpen: boolean;
  onClose: () => void;
}

export const PrintViewModal: React.FC<PrintViewModalProps> = ({
  documents,
  metadata,
  isOpen,
  onClose
}) => {
  const [downloadMsg, setDownloadMsg] = useState('');

  if (!isOpen) return null;

  const activeCount = documents.filter(d => d.status === 'Aktif').length;
  const linkedCount = documents.filter(d => d.link && d.link.trim() !== '').length;

  // Generate full standalone printable HTML string
  const generatePrintHTML = () => {
    const tableRows = documents.map((doc, idx) => {
      const hasLink = !!(doc.link && doc.link.trim() !== '' && doc.link !== '#');
      const pageCountText = hasLink ? `${doc.pageCount || 1} Hal.` : '0 Hal.';

      return `
      <tr style="background-color: ${idx % 2 === 0 ? '#ffffff' : '#f8fafc'}; font-size: 11px;">
        <td style="border: 1px solid #64748b; padding: 6px; font-family: monospace; font-weight: bold; text-align: center;">${doc.code}</td>
        <td style="border: 1px solid #64748b; padding: 6px;">
          <div style="font-weight: bold; color: #0f172a;">
            ${doc.title}
            ${Number(doc.categoryId) < 6 ? `<span style="font-size: 10px; font-weight: bold; background-color: ${hasLink ? '#e2e8f0' : '#f1f5f9'}; color: ${hasLink ? '#0f172a' : '#64748b'}; padding: 1px 6px; border-radius: 4px; border: 1px solid ${hasLink ? '#94a3b8' : '#cbd5e1'}; margin-left: 6px; font-family: sans-serif;">${pageCountText}</span>` : ''}
          </div>
          ${doc.obsoleteReason ? `
            <div style="font-size: 10px; background-color: #fffbeb; color: #78350f; padding: 4px; border: 1px solid #fde68a; border-radius: 4px; margin-top: 4px;">
              <strong>⚠️ Alasan Kadaluwarsa / Revisi:</strong> ${doc.obsoleteReason}
              ${doc.replacedByCode ? `<br/><strong>Pengganti:</strong> <span style="background-color: #e0f2fe; color: #0369a1; padding: 2px 4px; border-radius: 3px;">${doc.replacedByCode}</span>` : ''}
            </div>
          ` : ''}
          ${doc.notes ? `<div style="font-size: 10px; color: #64748b; font-style: italic; margin-top: 2px;">Catatan: ${doc.notes}</div>` : ''}
        </td>
        <td style="border: 1px solid #64748b; padding: 6px;">
          <strong style="color: #0f172a;">${doc.categoryName}</strong>
          ${doc.subCategory ? `<div style="font-size: 10px; color: #64748b;">${doc.subCategory}</div>` : ''}
        </td>
        <td style="border: 1px solid #64748b; padding: 6px; text-align: center; font-weight: bold; font-family: monospace;">${Number(doc.categoryId) < 6 ? pageCountText : '-'}</td>
        <td style="border: 1px solid #64748b; padding: 6px; text-align: center; font-family: monospace;">${doc.revision}</td>
        <td style="border: 1px solid #64748b; padding: 6px; text-align: center;">
          <span style="display: inline-block; padding: 2px 6px; font-size: 10px; font-weight: bold; border-radius: 4px; ${
            doc.status === 'Aktif' ? 'background-color: #d1fae5; color: #065f46;' :
            doc.status === 'Kadaluwarsa' ? 'background-color: #fef3c7; color: #78350f; font-weight: 900;' :
            'background-color: #e2e8f0; color: #334155;'
          }">
            ${doc.status}
          </span>
        </td>
        <td style="border: 1px solid #64748b; padding: 6px; text-align: center; font-family: monospace;">${doc.effectiveDate || '-'}</td>
        <td style="border: 1px solid #64748b; padding: 6px; text-align: center; font-size: 10px;">
          ${hasLink ? `<a href="${doc.link}" target="_blank" style="color: #0284c7; text-decoration: underline; font-weight: bold;">Google Drive ↗</a>` : '<span style="color: #94a3b8;">Belum</span>'}
        </td>
      </tr>
      `;
    }).join('');

    return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Daftar Induk Dokumen HACCP - ${metadata.namaSppg}</title>
  <style>
    @page { size: A4 landscape; margin: 10mm; }
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #0f172a; margin: 0; padding: 20px; background: #fff; }
    .header-box { border: 2px solid #0f172a; margin-bottom: 20px; }
    .header-table { width: 100%; border-collapse: collapse; }
    .header-table td { padding: 10px; border: 1px solid #0f172a; }
    table.master-table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    table.master-table th { background-color: #0f172a; color: #ffffff; padding: 8px; font-size: 11px; text-transform: uppercase; border: 1px solid #0f172a; }
    .signatures { margin-top: 40px; page-break-inside: avoid; }
    .sig-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; text-align: center; }
    .sig-card { border: 1px solid #64748b; padding: 15px; border-radius: 8px; background-color: #f8fafc; height: 160px; display: flex; flex-direction: column; justify-content: space-between; }
    @media print {
      body { padding: 0; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="no-print" style="margin-bottom: 15px; padding: 12px; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; text-align: center;">
    <strong style="color: #1e3a8a;">📄 Panduan Cetak PDF:</strong> Tekan <kbd style="background:#fff; border:1px solid #cbd5e1; padding:2px 6px; border-radius:4px;">Ctrl + P</kbd> atau <kbd style="background:#fff; border:1px solid #cbd5e1; padding:2px 6px; border-radius:4px;">Cmd + P</kbd> lalu pilih <strong>"Simpan sebagai PDF" / "Save as PDF"</strong> dengan orientasi <strong>Landscape</strong>.
    <button onclick="window.print()" style="margin-left: 15px; padding: 6px 16px; background: #1d4ed8; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer;">Cetak Sekarang</button>
  </div>

  <div class="header-box">
    <table class="header-table">
      <tr>
        <td style="width: 25%; text-align: center; background: #f8fafc;">
          <img src="https://i.ibb.co.com/Nn6JMkDK/logo-BGN.png" style="height: 70px; object-fit: contain;" alt="Logo BGN" />
          <div style="font-weight: bold; font-size: 12px; margin-top: 4px;">SPPG Bandung Barat Cipongkor Sarinagen</div>
          <div style="font-size: 10px; color: #475569;">Sistem Keamanan Pangan</div>
        </td>
        <td style="width: 50%; text-align: center;">
          <h2 style="margin: 0; font-size: 14px; text-transform: uppercase;">DAFTAR INDUK DOKUMEN DAN REKAMAN</h2>
          <h3 style="margin: 4px 0; font-size: 12px; color: #1e3a8a;">SISTEM HACCP - SATUAN PELAYANAN PEMENUHAN GIZI (MBG)</h3>
          <div style="font-size: 11px; font-family: monospace;">${metadata.namaSppg}</div>
        </td>
        <td style="width: 25%; font-size: 11px; font-family: monospace; background: #f8fafc;">
          <div><strong>No. Dok:</strong> ${metadata.nomorDokumenMaster}</div>
          <div><strong>Revisi:</strong> ${metadata.versi}</div>
          <div><strong>Tgl Berlaku:</strong> ${metadata.tanggalPenetapan}</div>
          <div><strong>Total:</strong> ${documents.length} Dokumen</div>
        </td>
      </tr>
      <tr>
        <td colspan="3" style="background: #f1f5f9; font-size: 11px; font-weight: 600;">
          Mitra: ${metadata.mitra} | Kepala SPPG: ${metadata.kepalaSppg} | Ketua Tim HACCP: ${metadata.ketuaHaccp || 'Zakia Rahma Aulya'} | Pengendali Dokumen: ${metadata.pengendaliDokumen} | Terlink Drive: ${linkedCount}
        </td>
      </tr>
    </table>
  </div>

  <table class="master-table">
    <thead>
      <tr>
        <th style="width: 8%;">Kode</th>
        <th style="width: 32%;">Judul Dokumen & Rekaman HACCP</th>
        <th style="width: 18%;">Sub-Kategori / Seksi</th>
        <th style="width: 6%;">Hal.</th>
        <th style="width: 8%;">Revisi</th>
        <th style="width: 10%;">Status</th>
        <th style="width: 8%;">Tgl Berlaku</th>
        <th style="width: 10%;">Link Drive</th>
      </tr>
    </thead>
    <tbody>
      ${tableRows}
    </tbody>
  </table>

  <div class="signatures">
    <h4 style="text-align: center; text-transform: uppercase; font-size: 12px; margin-bottom: 15px;">
      LEMBAR PENGESAHAN DAFTAR INDUK DOKUMEN DAN REKAMAN HACCP
    </h4>
    <div class="sig-grid">
      <div class="sig-card">
        <div>
          <div style="font-size: 11px; color: #475569;">Disiapkan Oleh,</div>
          <div style="font-weight: bold; font-size: 12px;">Pengendali Dokumen & Data</div>
        </div>
        <div>
          <div style="border-bottom: 1px dashed #94a3b8; width: 80%; margin: 0 auto 5px;"></div>
          <div style="font-weight: bold; font-size: 11px;">${metadata.pengendaliDokumen}</div>
          <div style="font-size: 10px; color: #64748b;">Tanggal: ${metadata.tanggalPenetapan}</div>
        </div>
      </div>
      <div class="sig-card">
        <div>
          <div style="font-size: 11px; color: #475569;">Diperiksa Oleh,</div>
          <div style="font-weight: bold; font-size: 12px;">Pengawas Gizi / Ketua Tim HACCP</div>
        </div>
        <div>
          <div style="border-bottom: 1px dashed #94a3b8; width: 80%; margin: 0 auto 5px;"></div>
          <div style="font-weight: bold; font-size: 11px;">${metadata.ketuaHaccp || 'Zakia Rahma Aulya'}</div>
          <div style="font-size: 10px; color: #64748b;">Tanggal: ${metadata.tanggalPenetapan}</div>
        </div>
      </div>
      <div class="sig-card">
        <div>
          <div style="font-size: 11px; color: #475569;">Disetujui Oleh,</div>
          <div style="font-weight: bold; font-size: 12px;">Kepala SPPG & Mitra</div>
        </div>
        <div>
          <div style="border-bottom: 1px dashed #94a3b8; width: 80%; margin: 0 auto 5px;"></div>
          <div style="font-weight: bold; font-size: 11px;">${metadata.kepalaSppg}</div>
          <div style="font-size: 10px; color: #64748b;">Tanggal: ${metadata.tanggalPenetapan}</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
  };

  // Direct Download HTML File
  const handleDownloadHTML = () => {
    const htmlContent = generatePrintHTML();
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Daftar_Induk_Dokumen_HACCP_SPPG_Bandung_Barat_Cipongkor_Sarinagen_${new Date().toISOString().split('T')[0]}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadMsg('✅ File Laporan Dokumen (HTML) berhasil diunduh! Buka file ini lalu tekan Ctrl+P untuk cetak ke PDF.');
    setTimeout(() => setDownloadMsg(''), 6000);
  };

  // Direct Download Excel CSV File
  const handleDownloadCSV = () => {
    const headers = ['Kode', 'Judul Dokumen', 'Jumlah Halaman', 'Kategori', 'Sub-Kategori', 'Status', 'Revisi', 'Tgl Berlaku', 'Link Drive', 'Alasan Kadaluwarsa', 'Catatan'];
    const rows = documents.map(d => [
      `"${d.code}"`,
      `"${d.title.replace(/"/g, '""')}"`,
      `"${d.pageCount || ''}"`,
      `"${d.categoryName.replace(/"/g, '""')}"`,
      `"${(d.subCategory || '').replace(/"/g, '""')}"`,
      `"${d.status}"`,
      `"${d.revision}"`,
      `"${d.effectiveDate || ''}"`,
      `"${d.link || ''}"`,
      `"${(d.obsoleteReason || '').replace(/"/g, '""')}"`,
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

    setDownloadMsg('✅ File Excel CSV berhasil diunduh!');
    setTimeout(() => setDownloadMsg(''), 5000);
  };

  // Try Window Print & Fallback Popup / Auto-download
  const handlePrint = () => {
    try {
      // 1. Try opening new popup window for clean printing
      const printWin = window.open('', '_blank');
      if (printWin) {
        printWin.document.write(generatePrintHTML());
        printWin.document.close();
        printWin.focus();
        setTimeout(() => {
          try {
            printWin.print();
          } catch (e) {
            console.error('Print win print failed:', e);
          }
        }, 500);
        return;
      }
    } catch (e) {
      console.warn('Window open blocked, trying standard window.print()', e);
    }

    // 2. Try standard window.print()
    try {
      window.print();
    } catch (err) {
      console.error('Standard window.print failed:', err);
      // 3. Fallback: Download HTML file automatically if browser blocks print dialog in iframe
      handleDownloadHTML();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-slate-900/80 backdrop-blur-xs overflow-y-auto">
      <div 
        className="bg-white rounded-2xl shadow-2xl border border-slate-300 w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden my-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Toolbar (hidden on print) */}
        <div className="print:hidden bg-blue-950 px-4 sm:px-6 py-3.5 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-blue-900 flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-900 rounded-lg text-amber-300 border border-blue-800 flex-shrink-0">
              <Printer className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white leading-tight">Cetak / Unduh Dokumen HACCP SPPG</h3>
              <p className="text-[11px] text-sky-200">Format resmi Siap Cetak PDF & Excel untuk audit sertifikasi</p>
            </div>
          </div>

          {/* Download & Print Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-colors"
              title="Membuka jendela cetak atau cetak langsung"
            >
              <Printer className="w-4 h-4 text-amber-300" />
              <span>Cetak / PDF</span>
            </button>

            <button
              onClick={handleDownloadHTML}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-md transition-colors"
              title="Unduh file dokumen HTML mandiri untuk dicetak di PC"
            >
              <Download className="w-4 h-4 text-emerald-300" />
              <span>Unduh HTML (Siap PDF)</span>
            </button>

            <button
              onClick={handleDownloadCSV}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs shadow-md border border-slate-700 transition-colors"
              title="Unduh sebagai file spreadsheet Excel / CSV"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>Unduh Excel</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-blue-900 transition-colors ml-auto md:ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Download Success Banner Message */}
        {downloadMsg && (
          <div className="bg-emerald-100 border-b border-emerald-300 px-6 py-2.5 text-xs text-emerald-950 font-bold flex items-center justify-between animate-in fade-in">
            <span>{downloadMsg}</span>
            <button onClick={() => setDownloadMsg('')} className="text-emerald-700 font-bold ml-2">✕</button>
          </div>
        )}

        {/* Printable Document Container */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 bg-white text-slate-900 print:p-0 print:overflow-visible">
          
          {/* Document Header Table */}
          <div className="border-2 border-slate-800 mb-6">
            <div className="grid grid-cols-12 border-b-2 border-slate-800 text-center">
              <div className="col-span-3 p-3 border-r-2 border-slate-800 flex flex-col items-center justify-center bg-slate-50">
                <img 
                  src="https://i.ibb.co.com/Nn6JMkDK/logo-BGN.png" 
                  alt="Logo BGN" 
                  className="w-24 h-24 sm:w-28 sm:h-28 object-contain mb-1.5" 
                  referrerPolicy="no-referrer"
                />
                <span className="text-xs font-bold text-slate-900 tracking-wider uppercase">SPPG BANDUNG BARAT CIPONGKOR SARINAGEN</span>
                <span className="text-[10px] text-slate-600">Sistem Keamanan Pangan</span>
              </div>
              <div className="col-span-6 p-3 border-r-2 border-slate-800 flex flex-col justify-center">
                <h1 className="text-sm font-bold uppercase tracking-wide text-slate-900">
                  DAFTAR INDUK DOKUMEN DAN REKAMAN
                </h1>
                <h2 className="text-xs font-semibold text-blue-900 mt-0.5">
                  SISTEM HACCP - SATUAN PELAYANAN PEMENUHAN GIZI (MBG)
                </h2>
                <p className="text-[11px] text-slate-600 font-mono mt-1">
                  {metadata.namaSppg}
                </p>
              </div>
              <div className="col-span-3 p-2 text-left text-[11px] font-mono space-y-1 bg-slate-50 flex flex-col justify-center">
                <div><strong className="text-slate-800">No. Dok:</strong> {metadata.nomorDokumenMaster}</div>
                <div><strong className="text-slate-800">Revisi:</strong> {metadata.versi}</div>
                <div><strong className="text-slate-800">Tgl Berlaku:</strong> {metadata.tanggalPenetapan}</div>
                <div><strong className="text-slate-800">Halaman:</strong> 1 dari 1</div>
              </div>
            </div>
            
            <div className="bg-slate-100 p-2 text-[11px] font-semibold text-slate-700 flex flex-wrap justify-between border-t border-slate-400">
              <span>Mitra: {metadata.mitra}</span>
              <span>Kepala SPPG: {metadata.kepalaSppg}</span>
              <span>Pengendali Dokumen: {metadata.pengendaliDokumen}</span>
              <span>Total Dokumen: {documents.length} ({linkedCount} Terlink)</span>
            </div>
          </div>

          {/* Master Document Table */}
          <table className="w-full text-left border-collapse border border-slate-800 text-[11px]">
            <thead>
              <tr className="bg-slate-800 text-white uppercase text-[10px] tracking-wider font-bold">
                <th className="border border-slate-800 p-2 text-center w-12">No.</th>
                <th className="border border-slate-800 p-2 text-left w-36">Kode Dokumen</th>
                <th className="border border-slate-800 p-2">Judul Dokumen & Rekaman HACCP</th>
                <th className="border border-slate-800 p-2">Sub-Kategori / Seksi</th>
                <th className="border border-slate-800 p-2 text-center w-14">Jml Hal.</th>
                <th className="border border-slate-800 p-2 text-center w-16">Revisi</th>
                <th className="border border-slate-800 p-2 text-center w-20">Status</th>
                <th className="border border-slate-800 p-2 text-center w-24">Tgl Berlaku</th>
                <th className="border border-slate-800 p-2 text-center w-28 print:hidden">Link Drive</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300">
              {documents.map((doc, idx) => {
                const hasLink = !!(doc.link && doc.link.trim() !== '' && doc.link !== '#');
                const pageCountText = hasLink ? `${doc.pageCount || 1} Hal.` : '0 Hal.';
                const details = getDocDisplayDetails(doc);

                return (
                  <tr 
                    key={doc.id} 
                    className={`${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'} hover:bg-slate-100/80 transition-colors`}
                  >
                    <td className="border border-slate-400 p-2 font-mono font-bold text-center text-slate-900">
                      {doc.code}
                    </td>
                    <td className="border border-slate-400 p-2 font-mono font-bold text-slate-900 text-[10px]">
                      {details.docNumber}
                    </td>
                    <td className="border border-slate-400 p-2 font-medium text-slate-900">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold">{details.title}</span>
                        {Number(doc.categoryId) < 6 ? (
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border inline-block ${
                            hasLink ? 'bg-slate-100 text-slate-800 border-slate-300' : 'bg-slate-50 text-slate-500 border-slate-200'
                          }`}>
                            {pageCountText}
                          </span>
                        ) : null}
                      </div>
                      {doc.obsoleteReason && (
                        <div className="text-[10px] text-amber-900 bg-amber-50 p-1 border border-amber-200 rounded mt-1 font-sans">
                          <strong>⚠️ Keterangan Obsolete / Revisi:</strong> {doc.obsoleteReason}
                          {doc.replacedByCode && <span> (Pengganti: {doc.replacedByCode})</span>}
                        </div>
                      )}
                      {doc.notes && (
                        <div className="text-[10px] text-slate-500 italic mt-0.5">{doc.notes}</div>
                      )}
                    </td>
                    <td className="border border-slate-400 p-2 text-slate-700 font-sans">
                      <span className="font-semibold text-slate-900">{doc.categoryName}</span>
                      {doc.subCategory && (
                        <div className="text-[10px] text-slate-500">{doc.subCategory}</div>
                      )}
                    </td>
                    <td className="border border-slate-400 p-2 font-mono text-center text-slate-900 font-bold">
                      {Number(doc.categoryId) < 6 ? pageCountText : '-'}
                    </td>
                    <td className="border border-slate-400 p-2 font-mono text-center text-slate-700">
                      {doc.revision}
                    </td>
                    <td className="border border-slate-400 p-2 text-center">
                      <span className={`inline-block px-1.5 py-0.5 text-[10px] font-bold rounded ${
                        doc.status === 'Aktif' 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : doc.status === 'Draf'
                          ? 'bg-amber-100 text-amber-800'
                          : doc.status === 'Kadaluwarsa'
                          ? 'bg-amber-200 text-amber-950 font-black'
                          : 'bg-slate-200 text-slate-800'
                      }`}>
                        {doc.status}
                      </span>
                    </td>
                    <td className="border border-slate-400 p-2 font-mono text-center text-slate-600">
                      {doc.effectiveDate || '-'}
                    </td>
                    <td className="border border-slate-400 p-2 text-center print:hidden">
                      {hasLink ? (
                        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                          <CheckCircle className="w-3 h-3 text-emerald-600" />
                          Tersedia
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 bg-slate-100 px-1 py-0.5 rounded">
                          <FileX className="w-3 h-3 text-slate-400" />
                          Belum
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Signatures & Approval Block */}
          <div className="mt-10 pt-6 border-t-2 border-slate-800 page-break-inside-avoid">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-4 text-center">
              LEMBAR PENGESAHAN DAFTAR INDUK DOKUMEN DAN REKAMAN HACCP
            </h4>

            <div className="grid grid-cols-3 gap-6 text-center text-[11px]">
              
              {/* Box 1 */}
              <div className="border border-slate-400 p-4 rounded-lg bg-slate-50 flex flex-col justify-between h-44">
                <div>
                  <p className="font-semibold text-slate-600">Disiapkan Oleh,</p>
                  <p className="font-bold text-slate-900 mt-1">Pengendali Dokumen & Data</p>
                </div>
                <div>
                  <div className="border-b border-dashed border-slate-400 w-3/4 mx-auto mb-1"></div>
                  <p className="font-bold text-slate-900">{metadata.pengendaliDokumen}</p>
                  <p className="text-[10px] text-slate-500">Tanggal: {metadata.tanggalPenetapan}</p>
                </div>
              </div>

              {/* Box 2 */}
              <div className="border border-slate-400 p-4 rounded-lg bg-slate-50 flex flex-col justify-between h-44">
                <div>
                  <p className="font-semibold text-slate-600">Diperiksa Oleh,</p>
                  <p className="font-bold text-slate-900 mt-1">Ketua Tim HACCP</p>
                </div>
                <div>
                  <div className="border-b border-dashed border-slate-400 w-3/4 mx-auto mb-1"></div>
                  <p className="font-bold text-slate-900">Ketua Tim HACCP SPPG Bandung Barat Cipongkor Sarinagen</p>
                  <p className="text-[10px] text-slate-500">Tanggal: {metadata.tanggalPenetapan}</p>
                </div>
              </div>

              {/* Box 3 */}
              <div className="border border-slate-400 p-4 rounded-lg bg-slate-50 flex flex-col justify-between h-44">
                <div>
                  <p className="font-semibold text-slate-600">Disetujui Oleh,</p>
                  <p className="font-bold text-slate-900 mt-1">Kepala SPPG & Mitra Pengelola</p>
                </div>
                <div>
                  <div className="border-b border-dashed border-slate-400 w-3/4 mx-auto mb-1"></div>
                  <p className="font-bold text-slate-900">{metadata.kepalaSppg}</p>
                  <p className="text-[10px] text-slate-500">Tanggal: {metadata.tanggalPenetapan}</p>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
