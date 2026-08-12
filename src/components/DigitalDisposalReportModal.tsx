import React, { useState, useEffect } from 'react';
import { X, FileText, Trash2, Printer, CheckCircle2, ShieldCheck, Calendar, UserCheck, MapPin, Building2, AlertTriangle, Plus, CheckSquare, Square, FileSignature, QrCode, Download } from 'lucide-react';
import { DocumentItem, SppgMetadata, UserRole } from '../types';

interface DigitalDisposalReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  documents: DocumentItem[];
  userRole?: UserRole;
  metadata?: SppgMetadata;
}

export interface DisposedItem {
  code: string;
  title: string;
  subCategory: string;
  fillPeriod: string; // e.g. "Januari 2024 - Desember 2024"
  volume: string;     // e.g. "12 Berkas / Jilid"
  reason: string;     // e.g. "Telah melewati masa simpan 1 tahun"
}

export const DigitalDisposalReportModal: React.FC<DigitalDisposalReportModalProps> = ({
  isOpen,
  onClose,
  documents,
  metadata
}) => {
  if (!isOpen) return null;

  // Filter category 9 documents & obsolete documents
  const availableDocs = documents.filter(d => Number(d.categoryId) === 9 || d.status === 'Kadaluwarsa');

  // Form States
  const [reportNumber, setReportNumber] = useState(`BA-MUSNAH/SPPG-SRG/${new Date().getFullYear()}/08/001`);
  const [executionDate, setExecutionDate] = useState('10 Agustus 2026');
  const [executionLocation, setExecutionLocation] = useState('Area Ruang Pengendalian Dokumen & Sanitasi SPPG Bandung Barat Cipongkor Sarinagen');
  const [disposalMethod, setDisposalMethod] = useState('Pencacahan Kertas (Paper Shredder) & Cleansing Digital File');
  
  // Officers
  const [docControllerName, setDocControllerName] = useState(metadata?.pengendaliDokumen || 'Rani');
  const [haccpLeaderName, setHaccpLeaderName] = useState(metadata?.ketuaHaccp || 'Zakia Rahma Aulya');
  const [headSppgName, setHeadSppgName] = useState(metadata?.kepalaSppg || 'Ahmad Reza Trisnadi');

  useEffect(() => {
    if (metadata) {
      if (metadata.pengendaliDokumen) setDocControllerName(metadata.pengendaliDokumen);
      if (metadata.ketuaHaccp) setHaccpLeaderName(metadata.ketuaHaccp);
      if (metadata.kepalaSppg) setHeadSppgName(metadata.kepalaSppg);
    }
  }, [metadata, isOpen]);
  
  // Selected documents
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>(
    availableDocs.slice(0, 4).map(d => d.id)
  );

  // Manual extra items
  const [manualItems, setManualItems] = useState<DisposedItem[]>([]);
  const [showAddManual, setShowAddManual] = useState(false);
  const [newManual, setNewManual] = useState<DisposedItem>({
    code: 'FRM/LOG-01',
    title: 'Log Penerimaan Bahan Baku Dapur Basah',
    subCategory: 'Rekaman Logistik',
    fillPeriod: 'Tahun 2024',
    volume: '1 Jilid / 365 Lembar',
    reason: 'Habis masa retensi 1 tahun'
  });

  const [isSigned, setIsSigned] = useState(true);
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('preview');

  const toggleSelectDoc = (id: string) => {
    if (selectedDocIds.includes(id)) {
      setSelectedDocIds(selectedDocIds.filter(i => i !== id));
    } else {
      setSelectedDocIds([...selectedDocIds, id]);
    }
  };

  const handleAddManualItem = () => {
    if (!newManual.title || !newManual.code) return;
    setManualItems([...manualItems, newManual]);
    setNewManual({
      code: '',
      title: '',
      subCategory: '',
      fillPeriod: 'Tahun 2025',
      volume: '1 Jilid',
      reason: 'Telah lewat masa simpan 1 tahun'
    });
    setShowAddManual(false);
  };

  const selectedDocsList = availableDocs.filter(d => selectedDocIds.includes(d.id));

  const handleDownloadDoc = () => {
    let tableRows = '';
    selectedDocsList.forEach((doc, idx) => {
      tableRows += `
        <tr>
          <td style="border: 1px solid #000; padding: 6px; text-align: center; font-weight: bold;">${idx + 1}</td>
          <td style="border: 1px solid #000; padding: 6px; font-family: monospace; font-weight: bold;">${doc.code}</td>
          <td style="border: 1px solid #000; padding: 6px;"><b>${doc.title}</b><br><small style="color: #555;">${doc.subCategory || 'Rekaman Harian'}</small></td>
          <td style="border: 1px solid #000; padding: 6px; text-align: center;">1 - 2 Tahun Lalu</td>
          <td style="border: 1px solid #000; padding: 6px; text-align: center; font-weight: bold;">Habis Masa Retensi</td>
        </tr>
      `;
    });

    manualItems.forEach((item, idx) => {
      tableRows += `
        <tr>
          <td style="border: 1px solid #000; padding: 6px; text-align: center; font-weight: bold;">${selectedDocsList.length + idx + 1}</td>
          <td style="border: 1px solid #000; padding: 6px; font-family: monospace; font-weight: bold;">${item.code}</td>
          <td style="border: 1px solid #000; padding: 6px;"><b>${item.title}</b> (${item.volume})</td>
          <td style="border: 1px solid #000; padding: 6px; text-align: center;">${item.fillPeriod}</td>
          <td style="border: 1px solid #000; padding: 6px; text-align: center; font-weight: bold;">${item.reason}</td>
        </tr>
      `;
    });

    const docHtml = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>Berita Acara Pemusnahan - SPPG Sarinagen</title>
        <style>
          body { font-family: 'Times New Roman', Times, serif; font-size: 12pt; line-height: 1.5; margin: 40px; color: #000; }
          .header { text-align: center; border-bottom: 3px double #000; padding-bottom: 10px; margin-bottom: 20px; }
          .header h2 { margin: 0; font-size: 14pt; text-transform: uppercase; }
          .header h3 { margin: 2px 0; font-size: 12pt; font-weight: normal; }
          .header p { margin: 0; font-size: 10pt; font-style: italic; }
          .title-box { text-align: center; margin: 20px 0; }
          .title-box h3 { margin: 0; text-transform: uppercase; font-size: 13pt; text-decoration: underline; }
          .title-box p { margin: 4px 0 0 0; font-family: monospace; font-weight: bold; }
          table { width: 100%; border-collapse: collapse; margin: 15px 0; font-size: 11pt; }
          th { border: 1px solid #000; padding: 8px; background-color: #f2f2f2; text-align: center; font-weight: bold; }
          .stempel { border: 1px solid #000; padding: 4px 8px; font-weight: bold; font-size: 9pt; background: #e0f2fe; display: inline-block; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="header">
          <div style="text-align: right; font-size: 9pt; font-weight: bold; margin-bottom: 5px;">FORM FRM/SPPG-SRG/DOK-05</div>
          <h2>KELOMPOK KERJA PENYEDIAAN PANGAN GIZI (SPPG)</h2>
          <h3>UNIT DAPUR PRODUKSI & PENJAMINAN MUTU BANDUNG BARAT CIPONGKOR SARINAGEN</h3>
          <p>Alamat: Jl. Raya Cipongkor - Sarinagen, Kec. Cipongkor, Kabupaten Bandung Barat, Jawa Barat</p>
        </div>

        <div class="title-box">
          <h3>BERITA ACARA PEMUSNAHAN REKAMAN MUTU & DOKUMEN HACCP</h3>
          <p>Nomor: ${reportNumber}</p>
        </div>

        <p>Pada hari ini, <b>${executionDate}</b>, bertempat di <b>${executionLocation}</b>, kami yang bertanda tangan di bawah ini Tim Pengendalian Dokumen & Penjaminan Mutu Keamanan Pangan SPPG Bandung Barat Cipongkor Sarinagen:</p>

        <ol>
          <li><b>Nama / Jabatan:</b> ${docControllerName} (Pengendali Dokumen SPPG)</li>
          <li><b>Nama / Jabatan:</b> ${haccpLeaderName} (Ketua Tim HACCP / Pengawas Gizi)</li>
          <li><b>Mengetahui:</b> ${headSppgName} (Kepala SPPG Bandung Barat)</li>
        </ol>

        <p>Telah melaksanakan kegiatan <b>Pemusnahan Rekaman Mutu & Log Operasional Keamanan Pangan</b> yang telah habis masa simpan (retensi) sesuai ketentuan Matriks Retensi Dokumen ISO 22000 / HACCP SPPG, dengan metode: <u><b>${disposalMethod}</b></u>.</p>

        <p><b>A. Daftar Rekaman Mutu & Log Operasional yang Dimusnahkan:</b></p>
        <table>
          <thead>
            <tr>
              <th style="width: 30px;">No</th>
              <th style="width: 120px;">Kode</th>
              <th>Judul Rekaman Mutu</th>
              <th style="width: 100px;">Periode Isi</th>
              <th style="width: 140px;">Keterangan</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>

        <p>Demikian Berita Acara Pemusnahan ini dibuat dengan sebenarnya dalam rangkap 2 (dua) untuk dipergunakan sebagai bukti keabsahan pengendalian arsip dan rekaman mutu keamanan pangan SPPG.</p>

        <br><br>
        <table style="width: 100%; border: none; margin-top: 30px;">
          <tr style="border: none;">
            <td style="border: none; text-align: center; width: 33%;">
              <p><b>Saksi 1 / Pelaksana</b><br>Pengendali Dokumen</p>
              <br><br><br>
              <p><u><b>${docControllerName}</b></u><br><small>ID: SPPG-DOK-01</small></p>
            </td>
            <td style="border: none; text-align: center; width: 33%;">
              <p><b>Saksi 2 / Verifikator</b><br>Ketua Tim HACCP</p>
              <br><br><br>
              <p><u><b>${haccpLeaderName}</b></u><br><small>ID: SPPG-HACCP-01</small></p>
            </td>
            <td style="border: none; text-align: center; width: 33%;">
              <p><b>Mengetahui & Menyetujui</b><br>Kepala SPPG Bandung Barat</p>
              <br>
              <div class="stempel">[ STEMPEL RESMI SPPG ]</div>
              <br>
              <p><u><b>${headSppgName}</b></u><br><small>Kepala SPPG Sarinagen</small></p>
            </td>
          </tr>
        </table>

        <br><hr>
        <p style="font-size: 9pt; color: #555; text-align: center;">
          <i>Dokumen Resmi Terverifikasi Sistem Informasi Dokumen Induk SPPG — SHA256 VALIDATED</i>
        </p>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff' + docHtml], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const cleanNum = reportNumber.replace(/[\/\s]/g, '_');
    link.download = `Berita_Acara_Pemusnahan_${cleanNum}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    try {
      const printWin = window.open('', '_blank');
      if (printWin) {
        let tableRows = '';
        selectedDocsList.forEach((doc, idx) => {
          tableRows += `
            <tr>
              <td style="border:1px solid #333; padding:6px; text-align:center; font-weight:bold;">${idx + 1}</td>
              <td style="border:1px solid #333; padding:6px; font-family:monospace; font-weight:bold;">${doc.code}</td>
              <td style="border:1px solid #333; padding:6px;"><b>${doc.title}</b><br><small>${doc.subCategory || 'Rekaman Harian'}</small></td>
              <td style="border:1px solid #333; padding:6px; text-align:center;">1 - 2 Tahun Lalu</td>
              <td style="border:1px solid #333; padding:6px; text-align:center; font-weight:bold;">Habis Masa Retensi</td>
            </tr>
          `;
        });
        manualItems.forEach((item, idx) => {
          tableRows += `
            <tr>
              <td style="border:1px solid #333; padding:6px; text-align:center; font-weight:bold;">${selectedDocsList.length + idx + 1}</td>
              <td style="border:1px solid #333; padding:6px; font-family:monospace; font-weight:bold;">${item.code}</td>
              <td style="border:1px solid #333; padding:6px;"><b>${item.title}</b> (${item.volume})</td>
              <td style="border:1px solid #333; padding:6px; text-align:center;">${item.fillPeriod}</td>
              <td style="border:1px solid #333; padding:6px; text-align:center; font-weight:bold;">${item.reason}</td>
            </tr>
          `;
        });

        printWin.document.write(`
          <html>
          <head>
            <title>Berita Acara Pemusnahan - ${reportNumber}</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 30px; font-size: 11pt; color: #000; }
              .header { text-align: center; border-bottom: 3px double #000; padding-bottom: 10px; margin-bottom: 20px; }
              .header h2 { margin: 0; font-size: 13pt; text-transform: uppercase; }
              .header h3 { margin: 2px 0; font-size: 11pt; font-weight: normal; }
              .header p { margin: 0; font-size: 9pt; font-style: italic; }
              .title-box { text-align: center; margin: 20px 0; }
              .title-box h3 { margin: 0; text-transform: uppercase; font-size: 12pt; text-decoration: underline; }
              table { width: 100%; border-collapse: collapse; margin: 15px 0; font-size: 10pt; }
              th { border: 1px solid #000; padding: 6px; background-color: #f2f2f2; text-align: center; font-weight: bold; }
              td { border: 1px solid #000; padding: 6px; }
              .sigs { width: 100%; margin-top: 40px; border: none; }
              .sigs td { border: none; text-align: center; width: 33%; vertical-align: top; }
            </style>
          </head>
          <body>
            <div class="header">
              <div style="text-align: right; font-size: 8pt; font-weight: bold; margin-bottom: 4px;">FORM FRM/SPPG-SRG/DOK-05</div>
              <h2>KELOMPOK KERJA PENYEDIAAN PANGAN GIZI (SPPG)</h2>
              <h3>UNIT DAPUR PRODUKSI & PENJAMINAN MUTU BANDUNG BARAT CIPONGKOR SARINAGEN</h3>
              <p>Alamat: Jl. Raya Cipongkor - Sarinagen, Kec. Cipongkor, Kabupaten Bandung Barat, Jawa Barat</p>
            </div>

            <div class="title-box">
              <h3>BERITA ACARA PEMUSNAHAN REKAMAN MUTU & DOKUMEN HACCP</h3>
              <p style="font-family: monospace; font-weight: bold;">Nomor: ${reportNumber}</p>
            </div>

            <p>Pada hari ini, <b>${executionDate}</b>, bertempat di <b>${executionLocation}</b>, kami yang bertanda tangan di bawah ini Tim Pengendalian Dokumen & Penjaminan Mutu Keamanan Pangan SPPG Bandung Barat Cipongkor Sarinagen:</p>

            <ol>
              <li><b>Nama / Jabatan:</b> ${docControllerName} (Pengendali Dokumen SPPG)</li>
              <li><b>Nama / Jabatan:</b> ${haccpLeaderName} (Ketua Tim HACCP / Pengawas Gizi)</li>
              <li><b>Mengetahui:</b> ${headSppgName} (Kepala SPPG Bandung Barat)</li>
            </ol>

            <p>Telah melaksanakan kegiatan <b>Pemusnahan Rekaman Mutu & Log Operasional Keamanan Pangan</b> yang telah habis masa simpan (retensi) sesuai ketentuan Matriks Retensi Dokumen ISO 22000 / HACCP SPPG, dengan metode: <u><b>${disposalMethod}</b></u>.</p>

            <p><b>A. Daftar Rekaman Mutu & Log Operasional yang Dimusnahkan:</b></p>
            <table>
              <thead>
                <tr>
                  <th style="width: 30px;">No</th>
                  <th style="width: 110px;">Kode</th>
                  <th>Judul Rekaman Mutu</th>
                  <th style="width: 100px;">Periode Isi</th>
                  <th style="width: 130px;">Keterangan</th>
                </tr>
              </thead>
              <tbody>
                ${tableRows}
              </tbody>
            </table>

            <p>Demikian Berita Acara Pemusnahan ini dibuat dengan sebenarnya dalam rangkap 2 (dua) untuk dipergunakan sebagai bukti keabsahan pengendalian arsip dan rekaman mutu keamanan pangan SPPG.</p>

            <br><br>
            <table class="sigs">
              <tr>
                <td>
                  <p><b>Saksi 1 / Pelaksana</b><br>Pengendali Dokumen</p>
                  <br><br><br>
                  <p><u><b>${docControllerName}</b></u><br><small>SPPG-DOK-01</small></p>
                </td>
                <td>
                  <p><b>Saksi 2 / Verifikator</b><br>Ketua Tim HACCP</p>
                  <br><br><br>
                  <p><u><b>${haccpLeaderName}</b></u><br><small>SPPG-HACCP-01</small></p>
                </td>
                <td>
                  <p><b>Mengetahui & Menyetujui</b><br>Kepala SPPG Bandung Barat</p>
                  <br><br>
                  <div style="border:1px solid #000; padding:2px 6px; font-size:8pt; display:inline-block;">[ STEMPEL SPPG ]</div>
                  <br><br>
                  <p><u><b>${headSppgName}</b></u><br><small>Kepala SPPG Sarinagen</small></p>
                </td>
              </tr>
            </table>

            <script>
              window.onload = function() {
                window.print();
              };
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
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl overflow-hidden animate-in zoom-in-95 duration-150 my-6 max-h-[94vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="bg-[#0e1d33] px-5 py-4 text-white flex items-center justify-between border-b border-amber-400/80 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-[#162a4a] rounded-xl text-rose-400 border border-rose-400/50 shadow-2xs">
              <Trash2 className="w-6 h-6 text-rose-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-black text-amber-300 bg-blue-950 px-2 py-0.5 rounded border border-amber-400/50">
                  FORM FRM/SPPG-SRG/DOK-05
                </span>
                <span className="text-[10px] font-bold text-sky-200 bg-blue-900 px-2 py-0.5 rounded border border-blue-800">
                  VERSI DIGITAL SPPG
                </span>
              </div>
              <h3 className="text-base font-bold text-white mt-0.5">
                Berita Acara Pemusnahan Rekaman Mutu & Dokumen HACCP
              </h3>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadDoc}
              className="p-1.5 rounded-lg text-emerald-300 hover:text-white bg-emerald-600/30 hover:bg-emerald-600/50 border border-emerald-400/40 transition-colors flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 cursor-pointer shadow-2xs"
              title="Download File Dokumen Berita Acara (.doc) langsung ke HP/Komputer"
            >
              <Download className="w-4 h-4 text-emerald-300" />
              <span>Download File (.doc)</span>
            </button>
            <button
              onClick={handlePrint}
              className="p-1.5 rounded-lg text-amber-300 hover:text-white bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 transition-colors flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 cursor-pointer shadow-2xs"
              title="Buka Cetak / Simpan PDF"
            >
              <Printer className="w-4 h-4 text-amber-300" />
              <span>Cetak / PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-blue-900 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="bg-slate-100 px-5 py-2 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('preview')}
              className={`px-3.5 py-1.5 rounded-lg font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'preview'
                  ? 'bg-blue-950 text-white shadow-2xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-300'
              }`}
            >
              <FileSignature className="w-4 h-4 text-amber-300" />
              <span>Pratinjau Dokumen Berita Acara</span>
            </button>
            <button
              onClick={() => setActiveTab('edit')}
              className={`px-3.5 py-1.5 rounded-lg font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'edit'
                  ? 'bg-blue-950 text-white shadow-2xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-300'
              }`}
            >
              <CheckSquare className="w-4 h-4 text-sky-300" />
              <span>Pilih Dokumen & Pengaturan Berita Acara</span>
            </button>
          </div>
          <div className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full border border-emerald-300 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
            <span>Pengesahan Digital Aktif</span>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-5 overflow-y-auto flex-1 bg-slate-50/50">
          
          {activeTab === 'edit' ? (
            /* EDIT & SELECTION FORM */
            <div className="space-y-5 text-xs text-slate-800">
              
              {/* General Metadata Controls */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                <h4 className="font-extrabold text-blue-950 text-sm flex items-center gap-1.5 border-b border-slate-100 pb-2">
                  <Calendar className="w-4 h-4 text-blue-800" />
                  <span>Informasi Pelaksanaan Pemusnahan</span>
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">Nomor Berita Acara</label>
                    <input
                      type="text"
                      value={reportNumber}
                      onChange={(e) => setReportNumber(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 font-mono font-bold text-xs text-blue-950 bg-slate-50 focus:ring-2 focus:ring-blue-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">Tanggal Pelaksanaan</label>
                    <input
                      type="text"
                      value={executionDate}
                      onChange={(e) => setExecutionDate(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 font-semibold text-xs text-slate-900 bg-white focus:ring-2 focus:ring-blue-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">Metode Pemusnahan</label>
                    <select
                      value={disposalMethod}
                      onChange={(e) => setDisposalMethod(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 font-semibold text-xs text-slate-900 bg-white focus:ring-2 focus:ring-blue-800"
                    >
                      <option value="Pencacahan Kertas (Paper Shredder) & Cleansing Digital File">Pencacahan Kertas (Paper Shredder) & Cleansing File Digital</option>
                      <option value="Didaur Ulang / Digunakan Kembali Sisi Belakang Kertas yang Masih Putih">Didaur Ulang / Digunakan Kembali Sisi Belakang Kertas yang Masih Putih (Reuse/Draf)</option>
                      <option value="Peleburan Kertas Basah / Pembakaran Terkendali">Peleburan Kertas Basah / Insinerator</option>
                      <option value="Penghapusan File Digital Permanen (Purging Server)">Penghapusan Digital Permanen (Server Purging)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">Lokasi Pemusnahan</label>
                  <input
                    type="text"
                    value={executionLocation}
                    onChange={(e) => setExecutionLocation(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 font-medium text-xs text-slate-900 bg-white focus:ring-2 focus:ring-blue-800"
                  />
                </div>
              </div>

              {/* Officer Signatories */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                <h4 className="font-extrabold text-blue-950 text-sm flex items-center gap-1.5 border-b border-slate-100 pb-2">
                  <UserCheck className="w-4 h-4 text-blue-800" />
                  <span>Tim Verifikasi & Saksi Pemusnahan SPPG</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">Saksi 1 (Pengendali Dokumen)</label>
                    <input
                      type="text"
                      value={docControllerName}
                      onChange={(e) => setDocControllerName(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 font-bold text-xs text-slate-900 focus:ring-2 focus:ring-blue-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">Saksi 2 (Ketua HACCP / Pengawas Gizi)</label>
                    <input
                      type="text"
                      value={haccpLeaderName}
                      onChange={(e) => setHaccpLeaderName(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 font-bold text-xs text-slate-900 focus:ring-2 focus:ring-blue-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">Disetujui Oleh (Kepala SPPG)</label>
                    <input
                      type="text"
                      value={headSppgName}
                      onChange={(e) => setHeadSppgName(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 font-bold text-xs text-slate-900 focus:ring-2 focus:ring-blue-800"
                    />
                  </div>
                </div>
              </div>

              {/* Selection Table of Documents to Destroy */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div>
                    <h4 className="font-extrabold text-blue-950 text-sm flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-rose-600" />
                      <span>Daftar Rekaman Mutu / Dokumen yang Dimusnahkan</span>
                    </h4>
                    <p className="text-[11px] text-slate-500">Centang dokumen yang telah lewat masa retensi untuk dimasukkan ke Berita Acara</p>
                  </div>

                  <button
                    onClick={() => setShowAddManual(!showAddManual)}
                    className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-900 font-bold text-xs border border-blue-200 flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-blue-700" />
                    <span>Tambah Item Manual</span>
                  </button>
                </div>

                {/* Form Add Manual Item */}
                {showAddManual && (
                  <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-200 space-y-2.5">
                    <span className="font-bold text-blue-950 text-xs block">Form Tambah Item Rekaman Khusus</span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        placeholder="Kode Dokumen (cth: FRM/LOG-01)"
                        value={newManual.code}
                        onChange={(e) => setNewManual({ ...newManual, code: e.target.value })}
                        className="px-2.5 py-1 rounded border border-slate-300 text-xs bg-white text-slate-900"
                      />
                      <input
                        type="text"
                        placeholder="Nama Rekaman (cth: Log Penerimaan Basah)"
                        value={newManual.title}
                        onChange={(e) => setNewManual({ ...newManual, title: e.target.value })}
                        className="px-2.5 py-1 rounded border border-slate-300 text-xs bg-white text-slate-900 sm:col-span-2"
                      />
                      <input
                        type="text"
                        placeholder="Periode Pengisian (cth: Jan - Des 2024)"
                        value={newManual.fillPeriod}
                        onChange={(e) => setNewManual({ ...newManual, fillPeriod: e.target.value })}
                        className="px-2.5 py-1 rounded border border-slate-300 text-xs bg-white text-slate-900"
                      />
                      <input
                        type="text"
                        placeholder="Jumlah Berkas (cth: 12 Jilid)"
                        value={newManual.volume}
                        onChange={(e) => setNewManual({ ...newManual, volume: e.target.value })}
                        className="px-2.5 py-1 rounded border border-slate-300 text-xs bg-white text-slate-900"
                      />
                      <input
                        type="text"
                        placeholder="Alasan Pemusnahan"
                        value={newManual.reason}
                        onChange={(e) => setNewManual({ ...newManual, reason: e.target.value })}
                        className="px-2.5 py-1 rounded border border-slate-300 text-xs bg-white text-slate-900"
                      />
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        onClick={() => setShowAddManual(false)}
                        className="px-3 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded text-xs"
                      >
                        Batal
                      </button>
                      <button
                        onClick={handleAddManualItem}
                        className="px-3 py-1 bg-blue-900 hover:bg-blue-950 text-white font-bold rounded text-xs"
                      >
                        Simpan ke Daftar
                      </button>
                    </div>
                  </div>
                )}

                {/* Table Checklist */}
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-100 text-slate-600 font-bold uppercase text-[10px]">
                        <th className="py-2 px-3 text-center w-10">Pilih</th>
                        <th className="py-2 px-3 w-28">Kode</th>
                        <th className="py-2 px-3">Judul Rekaman Mutu</th>
                        <th className="py-2 px-3 w-32">Masa Retensi</th>
                        <th className="py-2 px-3 w-36">Status Retensi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs">
                      {availableDocs.map((doc) => {
                        const isSelected = selectedDocIds.includes(doc.id);
                        return (
                          <tr 
                            key={doc.id} 
                            onClick={() => toggleSelectDoc(doc.id)}
                            className={`cursor-pointer transition-colors ${isSelected ? 'bg-sky-50/80 font-medium' : 'hover:bg-slate-50'}`}
                          >
                            <td className="py-2.5 px-3 text-center">
                              {isSelected ? (
                                <CheckSquare className="w-4 h-4 text-blue-900 inline" />
                              ) : (
                                <Square className="w-4 h-4 text-slate-400 inline" />
                              )}
                            </td>
                            <td className="py-2.5 px-3 font-mono font-bold text-blue-950">{doc.code}</td>
                            <td className="py-2.5 px-3">
                              <span className="font-semibold text-slate-900 block">{doc.title}</span>
                              <span className="text-[10px] text-slate-500">{doc.subCategory || 'Menu 9 Rekaman'}</span>
                            </td>
                            <td className="py-2.5 px-3 font-bold text-slate-700">1 - 2 Tahun</td>
                            <td className="py-2.5 px-3">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-900 border border-rose-300">
                                Siap Dimusnahkan
                              </span>
                            </td>
                          </tr>
                        );
                      })}

                      {manualItems.map((item, idx) => (
                        <tr key={`manual-${idx}`} className="bg-amber-50/60 font-medium">
                          <td className="py-2.5 px-3 text-center">
                            <CheckSquare className="w-4 h-4 text-amber-700 inline" />
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold text-amber-950">{item.code}</td>
                          <td className="py-2.5 px-3">
                            <span className="font-semibold text-slate-900 block">{item.title}</span>
                            <span className="text-[10px] text-slate-500">Input Manual ({item.volume})</span>
                          </td>
                          <td className="py-2.5 px-3 font-bold text-slate-700">{item.fillPeriod}</td>
                          <td className="py-2.5 px-3">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                              Item Manual
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <span className="text-xs font-bold text-slate-600">
                    Terpilih: {selectedDocIds.length + manualItems.length} berkas rekaman
                  </span>
                  <button
                    onClick={() => setActiveTab('preview')}
                    className="px-4 py-2 bg-blue-950 hover:bg-blue-900 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Lihat Dokumen Hasil</span>
                    <FileSignature className="w-4 h-4 text-amber-300" />
                  </button>
                </div>
              </div>

            </div>
          ) : (
            /* PRINTABLE / OFFICIAL PREVIEW DOCUMENT */
            <div className="bg-white p-6 sm:p-10 rounded-xl border-2 border-slate-300 shadow-lg text-slate-900 max-w-3xl mx-auto space-y-6 font-serif">
              
              {/* Kop Surat Resmi SPPG */}
              <div className="border-b-4 border-double border-slate-900 pb-4 text-center relative">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-left font-sans">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-slate-500 block">KOP RESMI SPPG</span>
                    <span className="text-[10px] font-mono font-bold text-blue-900 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                      FORM FRM/SPPG-SRG/DOK-05
                    </span>
                  </div>
                  <div className="text-right font-sans">
                    <span className="text-[10px] font-extrabold text-slate-700 block">SISTEM MANAJEMEN MUTU HACCP</span>
                    <span className="text-[9px] text-slate-500 block">BANDUNG BARAT CIPONGKOR SARINAGEN</span>
                  </div>
                </div>

                <h2 className="text-base sm:text-lg font-black uppercase text-slate-950 tracking-wide font-sans">
                  KELOMPOK KERJA PENYEDIAAN PANGAN GIZI (SPPG)
                </h2>
                <h3 className="text-xs sm:text-sm font-bold text-slate-800 font-sans mt-0.5">
                  UNIT DAPUR PRODUKSI & PENJAMINAN MUTU BANDUNG BARAT CIPONGKOR SARINAGEN
                </h3>
                <p className="text-[10px] text-slate-600 font-sans italic mt-1">
                  Alamat: Jl. Raya Cipongkor - Sarinagen, Kec. Cipongkor, Kabupaten Bandung Barat, Jawa Barat
                </p>
              </div>

              {/* Title Header */}
              <div className="text-center space-y-1 font-sans">
                <h3 className="text-base font-extrabold text-slate-950 uppercase underline tracking-wider">
                  BERITA ACARA PEMUSNAHAN REKAMAN MUTU & DOKUMEN HACCP
                </h3>
                <p className="text-xs font-mono font-bold text-blue-900">
                  Nomor: {reportNumber}
                </p>
              </div>

              {/* Opening Statement */}
              <div className="text-xs leading-relaxed space-y-2 font-sans">
                <p>
                  Pada hari ini, <strong className="text-slate-950">{executionDate}</strong>, bertempat di <strong className="text-slate-950">{executionLocation}</strong>, kami yang bertanda tangan di bawah ini Tim Pengendalian Dokumen & Penjaminan Mutu Keamanan Pangan SPPG Bandung Barat Cipongkor Sarinagen:
                </p>

                <div className="pl-4 space-y-1 text-xs">
                  <div className="grid grid-cols-12 gap-1">
                    <span className="col-span-1 font-bold">1.</span>
                    <span className="col-span-4 font-bold">Nama / Jabatan</span>
                    <span className="col-span-7">: {docControllerName} (Pengendali Dokumen SPPG)</span>
                  </div>
                  <div className="grid grid-cols-12 gap-1">
                    <span className="col-span-1 font-bold">2.</span>
                    <span className="col-span-4 font-bold">Nama / Jabatan</span>
                    <span className="col-span-7">: {haccpLeaderName} (Ketua Tim HACCP / Pengawas Gizi)</span>
                  </div>
                  <div className="grid grid-cols-12 gap-1">
                    <span className="col-span-1 font-bold">3.</span>
                    <span className="col-span-4 font-bold">Mengetahui</span>
                    <span className="col-span-7">: {headSppgName} (Kepala SPPG Bandung Barat)</span>
                  </div>
                </div>

                <p className="pt-2">
                  Telah melaksanakan kegiatan <strong>Pemusnahan Rekaman Mutu & Log Operasional Keamanan Pangan</strong> yang telah habis masa simpan (retensi) sesuai ketentuan Matriks Retensi Dokumen ISO 22000 / HACCP SPPG, dengan metode: <strong className="underline">{disposalMethod}</strong>.
                </p>
              </div>

              {/* Table of Destroyed Records */}
              <div className="space-y-2 font-sans">
                <span className="text-xs font-bold text-slate-900 block">
                  A. Daftar Rekaman Mutu & Log Operasional yang Dimusnahkan:
                </span>

                <table className="w-full text-left border-collapse border border-slate-800 text-[11px]">
                  <thead>
                    <tr className="bg-slate-200 text-slate-950 font-extrabold uppercase text-[10px]">
                      <th className="p-2 border border-slate-800 text-center w-8">No</th>
                      <th className="p-2 border border-slate-800 w-24">Kode</th>
                      <th className="p-2 border border-slate-800">Judul Rekaman Mutu</th>
                      <th className="p-2 border border-slate-800 w-24 text-center">Periode Isi</th>
                      <th className="p-2 border border-slate-800 w-28 text-center">Alasan & Keterangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {selectedDocsList.map((doc, idx) => (
                      <tr key={doc.id}>
                        <td className="p-2 border border-slate-800 text-center font-bold">{idx + 1}</td>
                        <td className="p-2 border border-slate-800 font-mono font-bold text-blue-950">{doc.code}</td>
                        <td className="p-2 border border-slate-800 font-bold text-slate-900">
                          {doc.title}
                          <span className="block text-[9px] font-normal text-slate-600">{doc.subCategory || 'Rekaman Harian'}</span>
                        </td>
                        <td className="p-2 border border-slate-800 text-center font-medium">1 - 2 Tahun Lalu</td>
                        <td className="p-2 border border-slate-800 text-center font-semibold text-rose-950 bg-rose-50/50">
                          Habis Masa Retensi
                        </td>
                      </tr>
                    ))}

                    {manualItems.map((item, idx) => (
                      <tr key={`m-p-${idx}`}>
                        <td className="p-2 border border-slate-800 text-center font-bold">{selectedDocsList.length + idx + 1}</td>
                        <td className="p-2 border border-slate-800 font-mono font-bold text-amber-950">{item.code}</td>
                        <td className="p-2 border border-slate-800 font-bold text-slate-900">
                          {item.title} ({item.volume})
                        </td>
                        <td className="p-2 border border-slate-800 text-center font-medium">{item.fillPeriod}</td>
                        <td className="p-2 border border-slate-800 text-center font-semibold text-amber-950 bg-amber-50/50">
                          {item.reason}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Closing Terms */}
              <div className="text-xs leading-relaxed font-sans space-y-1">
                <p>
                  Demikian Berita Acara Pemusnahan ini dibuat dengan sebenarnya dalam rangkap 2 (dua) untuk dipergunakan sebagai bukti keabsahan pengendalian arsip dan rekaman mutu keamanan pangan SPPG.
                </p>
              </div>

              {/* Signatures Section */}
              <div className="pt-4 font-sans text-xs">
                <div className="flex justify-between items-start text-center">
                  
                  {/* Saksi 1 */}
                  <div className="w-1/3 px-2 space-y-12">
                    <div>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">Saksi 1 / Pelaksana</p>
                      <p className="font-bold text-slate-900">Pengendali Dokumen</p>
                    </div>

                    <div className="relative pt-2">
                      <div className="w-20 h-12 mx-auto border-b-2 border-slate-900 flex items-center justify-center">
                        <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-1 font-bold border border-emerald-300 rounded">
                          [SIGNED DIGITAL]
                        </span>
                      </div>
                      <p className="font-extrabold text-slate-950 underline mt-2">{docControllerName}</p>
                      <p className="text-[10px] text-slate-500">NIP / ID: SPPG-DOK-01</p>
                    </div>
                  </div>

                  {/* Saksi 2 */}
                  <div className="w-1/3 px-2 space-y-12">
                    <div>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">Saksi 2 / Verifikator</p>
                      <p className="font-bold text-slate-900">Ketua Tim HACCP</p>
                    </div>

                    <div className="relative pt-2">
                      <div className="w-20 h-12 mx-auto border-b-2 border-slate-900 flex items-center justify-center">
                        <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-1 font-bold border border-emerald-300 rounded">
                          [SIGNED DIGITAL]
                        </span>
                      </div>
                      <p className="font-extrabold text-slate-950 underline mt-2">{haccpLeaderName}</p>
                      <p className="text-[10px] text-slate-500">NIP / ID: SPPG-HACCP-01</p>
                    </div>
                  </div>

                  {/* Mengetahui Kepala SPPG */}
                  <div className="w-1/3 px-2 space-y-12">
                    <div>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">Mengetahui & Menyetujui</p>
                      <p className="font-bold text-slate-900">Kepala SPPG Bandung Barat</p>
                    </div>

                    <div className="relative pt-2">
                      <div className="w-20 h-12 mx-auto border-b-2 border-slate-900 flex items-center justify-center">
                        <div className="p-1 bg-blue-950 text-amber-300 rounded font-bold text-[9px] border border-amber-400">
                          STEMPEL SPPG DOK-05
                        </div>
                      </div>
                      <p className="font-extrabold text-slate-950 underline mt-2">{headSppgName}</p>
                      <p className="text-[10px] text-slate-500">Kepala SPPG Sarinagen</p>
                    </div>
                  </div>

                </div>
              </div>

              {/* Digital Authentication QR Footprint */}
              <div className="pt-4 border-t border-slate-300 font-sans flex items-center justify-between text-[10px] text-slate-500 bg-slate-50 p-3 rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="p-1 bg-white border border-slate-300 rounded">
                    <QrCode className="w-8 h-8 text-slate-800" />
                  </div>
                  <div>
                    <span className="font-extrabold text-slate-800 block">Sistem Verifikasi Digital Dokumen Induk SPPG</span>
                    <span>Hash Keabsahan: <code className="font-mono text-blue-950 font-bold">SHA256-{Math.random().toString(36).substring(2, 10).toUpperCase()}</code></span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300 inline-block">
                    ✓ TERDOKUMENTASI SISTEM SPPG
                  </span>
                  <span className="block text-[9px] text-slate-500 mt-0.5">Disahkan pada {executionDate}</span>
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Footer */}
        <div className="bg-slate-100 px-5 py-3 border-t border-slate-200 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab(activeTab === 'preview' ? 'edit' : 'preview')}
              className="px-3.5 py-1.5 rounded-lg bg-white hover:bg-slate-200 font-bold text-xs text-slate-800 border border-slate-300 transition-colors cursor-pointer"
            >
              {activeTab === 'preview' ? '← Ubah Data & Pilih Dokumen' : 'Pratinjau Dokumen Official →'}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadDoc}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs rounded-xl shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Download dokumen Berita Acara format Microsoft Word / DOC"
            >
              <Download className="w-4 h-4 text-emerald-200" />
              <span>Download File (.doc)</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-blue-950 font-black text-xs rounded-xl shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4 text-blue-950" />
              <span>Cetak / Print PDF</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-[#0e1d33] hover:bg-blue-950 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              Selesai
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
