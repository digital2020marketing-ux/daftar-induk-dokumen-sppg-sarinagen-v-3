import React, { useState, useMemo, useEffect } from 'react';
import { 
  X, 
  Printer, 
  Search, 
  Filter, 
  Users, 
  Download, 
  Check, 
  FileText, 
  Layers, 
  FileSpreadsheet,
  CheckCircle2,
  RotateCcw,
  Plus,
  Minus
} from 'lucide-react';
import { 
  DISTRIBUTION_ROLES, 
  DISTRIBUTION_SECTIONS, 
  DISTRIBUTION_ITEMS, 
  DistributionItem 
} from '../data/distributionData';
import { DocumentItem, SppgMetadata, UserRole } from '../types';

const STORAGE_KEY_DISTRIBUTION = 'sppg_haccp_distribution_v2';

interface DocumentDistributionModalProps {
  isOpen: boolean;
  onClose: () => void;
  metadata: SppgMetadata;
  documents?: DocumentItem[];
  userRole?: UserRole;
}

export const DocumentDistributionModal: React.FC<DocumentDistributionModalProps> = ({
  isOpen,
  onClose,
  metadata,
  documents,
  userRole = 'user'
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSection, setSelectedSection] = useState<string>('all');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>('all');
  const [downloadMsg, setDownloadMsg] = useState('');

  // Local storage state for editable matrix
  const [distributionItems, setDistributionItems] = useState<DistributionItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DISTRIBUTION);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const savedMap = new Map(parsed.map((item: DistributionItem) => [item.code, item]));
          return DISTRIBUTION_ITEMS.map(defItem => {
            const savedItem = savedMap.get(defItem.code);
            if (!savedItem) return defItem;
            const mergedRoles = { ...defItem.roles, ...savedItem.roles };
            if (mergedRoles['pgwGiziHaccp'] === undefined) {
              mergedRoles['pgwGiziHaccp'] = !!(savedItem.roles['pgwGizi'] || savedItem.roles['ketuaHaccp'] || defItem.roles['pgwGiziHaccp']);
            }
            return { ...defItem, roles: mergedRoles };
          });
        }
      }
    } catch (e) {
      console.error('Failed to load distribution items state:', e);
    }
    return DISTRIBUTION_ITEMS;
  });

  // Save changes to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_DISTRIBUTION, JSON.stringify(distributionItems));
    } catch (e) {
      console.error('Failed to save distribution items state:', e);
    }
  }, [distributionItems]);

  // Resolve page count for an item (returns 0 if the document has no link uploaded yet)
  const getDocPageCount = (item: DistributionItem): number => {
    const found = (documents || []).find(
      d => d.code === item.code || d.title.toLowerCase() === item.title.toLowerCase()
    );
    if (found) {
      const hasLink = !!(found.link && found.link.trim() !== '' && found.link !== '#');
      if (!hasLink) {
        return 0; // If document does not have a link yet, page count is 0
      }
      if (found.pageCount && found.pageCount > 0) return found.pageCount;
      if (item.pageCount && item.pageCount > 0) return item.pageCount;
      return 1;
    }
    if (item.pageCount && item.pageCount > 0) return item.pageCount;
    return 0;
  };

  // Toggle role assignment for a document
  const handleToggleRole = (itemCode: string, roleKey: string) => {
    if (userRole !== 'admin') return;
    setDistributionItems(prevItems => 
      prevItems.map(item => {
        if (item.code !== itemCode) return item;
        const updatedRoles = { ...item.roles };
        if (updatedRoles[roleKey]) {
          delete updatedRoles[roleKey];
        } else {
          updatedRoles[roleKey] = true;
        }
        return { ...item, roles: updatedRoles };
      })
    );
  };

  // Reset distribution matrix back to default
  const handleResetMatrix = () => {
    if (window.confirm('Apakah Anda yakin ingin mengembalikan Matriks Distribusi Dokumen ke setelan awal pabrik?')) {
      setDistributionItems(DISTRIBUTION_ITEMS);
      localStorage.removeItem(STORAGE_KEY_DISTRIBUTION);
      setDownloadMsg('🔄 Matriks Distribusi Dokumen berhasil dikembalikan ke standar awal!');
      setTimeout(() => setDownloadMsg(''), 4000);
    }
  };

  // Filter items based on search term, section, and role
  const filteredItems = useMemo(() => {
    return distributionItems.filter(item => {
      // Search term filter
      const matchesSearch = 
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.sectionTitle.toLowerCase().includes(searchTerm.toLowerCase());

      // Section filter
      const matchesSection = selectedSection === 'all' || item.sectionCode === selectedSection;

      // Role filter
      const matchesRole = selectedRoleFilter === 'all' || !!item.roles[selectedRoleFilter];

      return matchesSearch && matchesSection && matchesRole;
    });
  }, [distributionItems, searchTerm, selectedSection, selectedRoleFilter]);

  // Group filtered items by section
  const groupedSections = useMemo(() => {
    const groups: { [key: string]: { title: string; items: DistributionItem[] } } = {};
    
    DISTRIBUTION_SECTIONS.forEach(sec => {
      groups[sec.code] = { title: sec.title, items: [] };
    });

    filteredItems.forEach(item => {
      if (groups[item.sectionCode]) {
        groups[item.sectionCode].items.push(item);
      }
    });

    return Object.entries(groups).filter(([_, group]) => group.items.length > 0);
  }, [filteredItems]);

  // Calculate totals per role and grand totals across filtered items
  const roleTotals = useMemo(() => {
    const docCounts: { [roleKey: string]: number } = {};
    const pageCounts: { [roleKey: string]: number } = {};

    DISTRIBUTION_ROLES.forEach(r => {
      docCounts[r.key] = 0;
      pageCounts[r.key] = 0;
    });

    filteredItems.forEach(item => {
      const pages = getDocPageCount(item);
      DISTRIBUTION_ROLES.forEach(r => {
        if (item.roles[r.key]) {
          docCounts[r.key] += 1;
          pageCounts[r.key] += pages;
        }
      });
    });

    return { docCounts, pageCounts };
  }, [filteredItems, documents]);

  const grandTotalMasterPages = useMemo(() => {
    return filteredItems.reduce((acc, item) => acc + getDocPageCount(item), 0);
  }, [filteredItems, documents]);

  const grandTotalDistributedPages = useMemo(() => {
    return filteredItems.reduce((acc, item) => {
      const roleCount = DISTRIBUTION_ROLES.filter(r => !!item.roles[r.key]).length;
      const pages = getDocPageCount(item);
      return acc + (roleCount * pages);
    }, 0);
  }, [filteredItems, documents]);

  if (!isOpen) return null;

  // Export CSV matrix
  const handleExportCSV = () => {
    const headers = ['Kode', 'Nama Dokumen', 'Kategori Dokumen', 'Jumlah Halaman', ...DISTRIBUTION_ROLES.map(r => `"${r.label}"`), 'Total Penerima', 'Total Hal. Terdistribusi'];
    
    const rows = filteredItems.map(item => {
      const pages = getDocPageCount(item);
      const roleValues = DISTRIBUTION_ROLES.map(r => item.roles[r.key] ? 'YA' : '-');
      const totalRoles = Object.keys(item.roles).length;
      const totalDistPages = totalRoles * pages;
      return [
        `"${item.code}"`,
        `"${item.title.replace(/"/g, '""')}"`,
        `"${item.sectionTitle.replace(/"/g, '""')}"`,
        `"${pages}"`,
        ...roleValues.map(v => `"${v}"`),
        `"${totalRoles}"`,
        `"${totalDistPages}"`
      ];
    });

    // Add summary rows at the bottom
    const totalDocsRow = ['"TOTAL DOKUMEN"', '""', '""', '""', ...DISTRIBUTION_ROLES.map(r => `"${roleTotals.docCounts[r.key]} Dok"`), `"${filteredItems.reduce((acc, item) => acc + Object.keys(item.roles).length, 0)}"`, '""'];
    const totalPagesRow = ['"TOTAL HALAMAN TERDISTRIBUSI PER JABATAN"', '""', '""', `"${grandTotalMasterPages}"`, ...DISTRIBUTION_ROLES.map(r => `"${roleTotals.pageCounts[r.key]} Hal"`), '""', `"${grandTotalDistributedPages}"`];

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(r => r.join(',')), totalDocsRow.join(','), totalPagesRow.join(',')].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Formulir_Distribusi_Dokumen_HACCP_SPPG_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadMsg('✅ Matriks Distribusi Dokumen berhasil diunduh dalam format Excel CSV!');
    setTimeout(() => setDownloadMsg(''), 5000);
  };

  // Printable HTML for Window Print / Save PDF
  const handlePrint = () => {
    const roleHeadersHTML = DISTRIBUTION_ROLES.map(r => 
      `<th style="border: 1px solid #0f172a; padding: 4px; font-size: 8.5px; text-align: center; background-color: #0f172a; color: white;">${r.label}</th>`
    ).join('');

    const renderPrintTableRows = () => {
      return groupedSections.map(([secCode, secGroup]) => {
        const secHeader = `
          <tr style="background-color: #cbd5e1; font-weight: bold;">
            <td colspan="${DISTRIBUTION_ROLES.length + 4}" style="border: 1px solid #0f172a; padding: 6px; font-size: 10px;">
              SEKSI ${secCode}: ${secGroup.title}
            </td>
          </tr>
        `;

        const itemRows = secGroup.items.map(item => {
          const pages = getDocPageCount(item);
          const totalRoles = Object.keys(item.roles).length;
          const distPages = totalRoles * pages;

          return `
            <tr style="font-size: 9.5px;">
              <td style="border: 1px solid #64748b; padding: 4px; font-family: monospace; font-weight: bold; text-align: center;">${item.code}</td>
              <td style="border: 1px solid #64748b; padding: 4px; font-weight: 600;">${item.title}</td>
              <td style="border: 1px solid #64748b; padding: 4px; font-family: monospace; font-weight: bold; text-align: center; background-color: #f8fafc;">${pages} Hal.</td>
              ${DISTRIBUTION_ROLES.map(r => `
                <td style="border: 1px solid #64748b; padding: 4px; text-align: center; font-weight: bold; ${item.roles[r.key] ? 'background-color: #f0fdf4; color: #166534;' : 'color: #cbd5e1;'}">
                  ${item.roles[r.key] ? '✓' : ''}
                </td>
              `).join('')}
              <td style="border: 1px solid #64748b; padding: 4px; font-family: monospace; font-weight: bold; text-align: center; background-color: #f1f5f9;">
                <div>${totalRoles} Peran</div>
                <div style="font-size: 8.5px; color: #1e3a8a;">${distPages} Hal.</div>
              </td>
            </tr>
          `;
        }).join('');

        return secHeader + itemRows;
      }).join('');
    };

    const printHTML = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Formulir Distribusi Dokumen HACCP - ${metadata.namaSppg}</title>
  <style>
    @page { size: A4 landscape; margin: 8mm; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 12px; font-size: 9.5px; }
    .header-box { border: 2px solid #0f172a; margin-bottom: 10px; }
    .header-table { width: 100%; border-collapse: collapse; }
    .header-table td { padding: 6px; border: 1px solid #0f172a; }
    table.matrix-table { width: 100%; border-collapse: collapse; margin-top: 6px; }
    @media print {
      .no-print { display: none !important; }
      body { padding: 0; }
    }
  </style>
</head>
<body>
  <div class="no-print" style="margin-bottom: 12px; padding: 10px; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; text-align: center;">
    <strong>📄 Cetak Matriks Distribusi Dokumen:</strong> Gunakan opsi <strong>Landscape</strong> untuk hasil terbaik.
    <button onclick="window.print()" style="margin-left: 12px; padding: 6px 16px; background: #1d4ed8; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer;">Cetak Sekarang</button>
  </div>

  <div class="header-box">
    <table class="header-table">
      <tr>
        <td style="width: 20%; text-align: center; background: #f8fafc;">
          <img src="https://i.ibb.co.com/Nn6JMkDK/logo-BGN.png" style="height: 50px; object-fit: contain;" alt="Logo BGN" />
          <div style="font-weight: bold; font-size: 9px; margin-top: 2px;">SPPG BANDUNG BARAT CIPONGKOR SARINAGEN</div>
        </td>
        <td style="width: 60%; text-align: center;">
          <h2 style="margin: 0; font-size: 12px; text-transform: uppercase;">FORMULIR DISTRIBUSI DOKUMEN DAN REKAMAN</h2>
          <h3 style="margin: 2px 0; font-size: 10px; color: #1e3a8a;">SISTEM MANAJEMEN KEAMANAN PANGAN (HACCP) - MBG</h3>
          <div style="font-size: 9px; font-family: monospace;">${metadata.namaSppg}</div>
        </td>
        <td style="width: 20%; font-size: 8.5px; font-family: monospace; background: #f8fafc;">
          <div><strong>No. Dok:</strong> F-DIST-HACCP-2025</div>
          <div><strong>Revisi:</strong> Rev. 00</div>
          <div><strong>Tgl Berlaku:</strong> ${metadata.tanggalPenetapan}</div>
        </td>
      </tr>
    </table>
  </div>

  <table class="matrix-table">
    <thead>
      <tr>
        <th style="width: 5%; border: 1px solid #0f172a; padding: 4px; background: #0f172a; color: white;">No</th>
        <th style="width: 26%; border: 1px solid #0f172a; padding: 4px; background: #0f172a; color: white;">Nama Dokumen</th>
        <th style="width: 6%; border: 1px solid #0f172a; padding: 4px; background: #0f172a; color: white; text-align: center;">Jml Hal.</th>
        ${roleHeadersHTML}
        <th style="width: 7%; border: 1px solid #0f172a; padding: 4px; background: #0f172a; color: white; text-align: center;">Total Dist.</th>
      </tr>
    </thead>
    <tbody>
      ${renderPrintTableRows()}
    </tbody>
    <tfoot>
      <tr style="background: #e2e8f0; font-weight: bold; font-size: 9px;">
        <td colspan="3" style="border: 1px solid #0f172a; padding: 5px; text-align: right; text-transform: uppercase;">Total Dokumen / Peran:</td>
        ${DISTRIBUTION_ROLES.map(r => `
          <td style="border: 1px solid #0f172a; padding: 4px; text-align: center; font-family: monospace;">${roleTotals.docCounts[r.key]} Dok</td>
        `).join('')}
        <td style="border: 1px solid #0f172a; padding: 4px; text-align: center; font-family: monospace; background: #cbd5e1;">
          ${filteredItems.reduce((acc, item) => acc + Object.keys(item.roles).length, 0)} Dok
        </td>
      </tr>
      <tr style="background: #0f172a; color: #fde047; font-weight: bold; font-size: 9px;">
        <td colspan="3" style="border: 1px solid #0f172a; padding: 6px; text-align: right; text-transform: uppercase;">TOTAL HALAMAN TERDISTRIBUSI PER PERAN:</td>
        ${DISTRIBUTION_ROLES.map(r => `
          <td style="border: 1px solid #0f172a; padding: 4px; text-align: center; font-family: monospace; color: #fde047;">${roleTotals.pageCounts[r.key]} Hal</td>
        `).join('')}
        <td style="border: 1px solid #0f172a; padding: 4px; text-align: center; font-family: monospace; background: #1e3a8a; color: #86efac; font-size: 10px;">
          ${grandTotalDistributedPages} Hal.
        </td>
      </tr>
    </tfoot>
  </table>

  <div style="margin-top: 10px; padding: 8px; border: 1px solid #cbd5e1; background: #f8fafc; border-radius: 4px; font-size: 8.5px; line-height: 1.4;">
    <strong>KETERANGAN MATRIKS DISTRIBUSI DOKUMEN HARDCOPY:</strong><br/>
    1. Tanda (<strong>✓</strong>) menunjukkan salinan fisik (hardcopy) terkendali yang wajib didistribusikan dan disimpan oleh unit kerja/jabatan yang bersangkutan.<br/>
    2. Setiap dokumen hardcopy terdistribusi wajib dibubuhi stempel basah <strong>"SALINAN TERKENDALI"</strong> berwarna merah oleh Pengendali Dokumen.<br/>
    3. Tanda (<strong>-</strong>) menandakan dokumen tidak didistribusikan dalam bentuk hardcopy ke unit tersebut.<br/>
    4. <strong>Total Halaman Terdistribusi:</strong> Menghitung jumlah halaman dokumen fisik yang wajib dicetak dan diserahkan ke masing-masing jabatan/unit kerja.
  </div>

  <div style="margin-top: 15px; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 15px; text-align: center; page-break-inside: avoid;">
    <div style="border: 1px solid #94a3b8; padding: 8px; border-radius: 6px; background: #f8fafc;">
      <div style="font-size: 8.5px; color: #64748b;">Dibuat Oleh,</div>
      <div style="font-weight: bold; font-size: 9.5px; margin-top: 2px;">Pengendali Dokumen</div>
      <div style="margin-top: 35px; border-bottom: 1px dashed #64748b;"></div>
      <div style="font-weight: bold; font-size: 9.5px; margin-top: 4px;">${metadata.pengendaliDokumen}</div>
    </div>
    <div style="border: 1px solid #94a3b8; padding: 8px; border-radius: 6px; background: #f8fafc;">
      <div style="font-size: 8.5px; color: #64748b;">Diperiksa Oleh,</div>
      <div style="font-weight: bold; font-size: 9.5px; margin-top: 2px;">Ketua Tim HACCP</div>
      <div style="margin-top: 35px; border-bottom: 1px dashed #64748b;"></div>
      <div style="font-weight: bold; font-size: 9.5px; margin-top: 4px;">Ketua Tim HACCP SPPG</div>
    </div>
    <div style="border: 1px solid #94a3b8; padding: 8px; border-radius: 6px; background: #f8fafc;">
      <div style="font-size: 8.5px; color: #64748b;">Disetujui Oleh,</div>
      <div style="font-weight: bold; font-size: 9.5px; margin-top: 2px;">Kepala SPPG</div>
      <div style="margin-top: 35px; border-bottom: 1px dashed #64748b;"></div>
      <div style="font-weight: bold; font-size: 9.5px; margin-top: 4px;">${metadata.kepalaSppg}</div>
    </div>
  </div>
</body>
</html>`;

    try {
      const printWin = window.open('', '_blank');
      if (printWin) {
        printWin.document.write(printHTML);
        printWin.document.close();
        printWin.focus();
        setTimeout(() => {
          try { printWin.print(); } catch (e) { console.error(e); }
        }, 500);
        return;
      }
    } catch (e) {
      console.warn('Popup print blocked:', e);
    }

    try {
      window.print();
    } catch (e) {
      handleExportCSV();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/80 backdrop-blur-xs overflow-hidden">
      <div 
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-[98%] xl:max-w-[96%] h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Toolbar */}
        <div className="bg-blue-950 px-4 sm:px-6 py-3.5 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-3 flex-shrink-0 border-b border-blue-900">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-blue-900 rounded-xl text-amber-300 border border-blue-800 flex-shrink-0 shadow-xs">
              <Users className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="bg-amber-400 text-blue-950 font-black text-[10px] px-2 py-0.5 rounded uppercase tracking-wider">
                  Matriks Distribusi SPPG
                </span>
                <span className="text-xs text-sky-200 font-mono">14 Peran / Jabatan Target</span>
                <span className="text-xs bg-blue-900 text-emerald-300 px-2 py-0.5 rounded font-mono font-bold flex items-center gap-1 border border-blue-800">
                  <FileText className="w-3 h-3 text-emerald-400" />
                  Total {grandTotalDistributedPages} Hal. Terdistribusi
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-white leading-tight mt-0.5">
                Matriks Distribusi Dokumen & Rekaman HACCP
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {userRole === 'admin' && (
              <>
                <button
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-colors active:scale-95"
                >
                  <Printer className="w-4 h-4 text-amber-300" />
                  <span>Cetak / PDF</span>
                </button>

                <button
                  onClick={handleExportCSV}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-md transition-colors active:scale-95"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-300" />
                  <span>Unduh Excel CSV</span>
                </button>

                <button
                  onClick={handleResetMatrix}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-bold text-xs border border-slate-700 shadow-md transition-colors active:scale-95"
                  title="Kembalikan Matriks Distribusi ke standar awal"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                  <span>Reset Matriks</span>
                </button>
              </>
            )}

            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-blue-900 transition-colors ml-auto"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="bg-slate-50 p-3 sm:p-4 border-b border-slate-200 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 flex-shrink-0">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari kode atau judul dokumen (misal: 4.2, SOP, Cuci Tangan)..."
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 font-medium"
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600">
                ✕
              </button>
            )}
          </div>

          {/* Section Filter Dropdown */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-slate-600 font-bold text-xs whitespace-nowrap">
              <Filter className="w-3.5 h-3.5 text-blue-700" />
              <span>Seksi:</span>
            </div>
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-800 focus:ring-2 focus:ring-blue-600"
            >
              <option value="all">Semua Seksi Dokumen (Seksi A - E)</option>
              {DISTRIBUTION_SECTIONS.map(s => (
                <option key={s.code} value={s.code}>
                  Seksi {s.code}: {s.title}
                </option>
              ))}
            </select>
          </div>

          {/* Role Filter Dropdown */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-slate-600 font-bold text-xs whitespace-nowrap">
              <Users className="w-3.5 h-3.5 text-emerald-700" />
              <span>Filter Penerima:</span>
            </div>
            <select
              value={selectedRoleFilter}
              onChange={(e) => setSelectedRoleFilter(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-800 focus:ring-2 focus:ring-emerald-600"
            >
              <option value="all">Semua Jabatan ({DISTRIBUTION_ROLES.length} Peran)</option>
              {DISTRIBUTION_ROLES.map(r => (
                <option key={r.key} value={r.key}>
                  {r.label} ({roleTotals.pageCounts[r.key]} Hal)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Hardcopy Distribution Legend & Page Count Explanation Banner */}
        <div className="bg-amber-50/90 border-b border-amber-200 px-4 py-2.5 text-xs text-amber-950 flex flex-col md:flex-row md:items-center justify-between gap-2 flex-shrink-0">
          <div className="flex items-start md:items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-amber-200 text-amber-900 font-extrabold text-[11px] uppercase tracking-wider shrink-0 mt-0.5 md:mt-0">
              Distribusi Halaman
            </span>
            <p className="font-medium text-slate-800 leading-snug">
              Matriks ini menghitung <strong>jumlah halaman dokumen fisik (hardcopy)</strong> yang wajib didistribusikan ke {DISTRIBUTION_ROLES.length} peran/jabatan. Total halaman fisik terdistribusi saat ini: <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 px-1.5 py-0.2 rounded font-extrabold font-mono">{grandTotalDistributedPages} Hal.</span> (dari {grandTotalMasterPages} Hal. master).
            </p>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-bold text-amber-900 shrink-0">
            <span className="inline-flex items-center gap-1 bg-white px-2 py-0.5 rounded border border-amber-300">
              <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
              <span>✓ = Hardcopy Diterima</span>
            </span>
            <span className="inline-flex items-center gap-1 bg-white px-2 py-0.5 rounded border border-amber-300">
              <span className="w-2 h-2 rounded-full bg-slate-300"></span>
              <span>- = Portal Digital</span>
            </span>
          </div>
        </div>

        {/* Download Notice Banner */}
        {downloadMsg && (
          <div className="bg-emerald-100 border-b border-emerald-300 px-4 py-2 text-xs text-emerald-950 font-bold flex items-center justify-between">
            <span>{downloadMsg}</span>
            <button onClick={() => setDownloadMsg('')} className="text-emerald-700">✕</button>
          </div>
        )}

        {/* Matrix Table Container */}
        <div className="flex-1 overflow-auto relative p-2 sm:p-4 bg-slate-100 min-h-0">
          <div className="bg-white rounded-xl border border-slate-300 shadow-sm relative min-w-full">
            <table className="w-full text-left border-separate border-spacing-0 min-w-[1300px]">
              <thead className="sticky top-0 z-30">
                <tr className="bg-blue-950 text-white text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-3 px-3 w-16 min-w-16 text-center border-r border-b border-blue-900 bg-blue-950 sticky top-0 left-0 z-40 shadow-[1px_0_0_0_#1e3a8a]">
                    No
                  </th>
                  <th className="py-3 px-4 min-w-[260px] border-r border-b border-blue-900 bg-blue-950 sticky top-0 left-16 z-40 shadow-[3px_0_6px_-2px_rgba(0,0,0,0.3)]">
                    Nama Dokumen
                  </th>
                  <th className="py-3 px-2 w-20 text-center border-r border-b border-blue-900 bg-blue-950 sticky top-0 left-[324px] z-40 shadow-[3px_0_6px_-2px_rgba(0,0,0,0.3)] whitespace-nowrap">
                    Jml Hal.
                  </th>
                  {DISTRIBUTION_ROLES.map(role => (
                    <th 
                      key={role.key} 
                      className={`py-2.5 px-1.5 text-center w-16 border-r border-b border-blue-900 text-[10px] leading-tight font-extrabold sticky top-0 z-30 ${
                        selectedRoleFilter === role.key ? 'bg-amber-400 text-blue-950' : 'bg-blue-950 text-white'
                      }`}
                    >
                      <div className="flex flex-col items-center justify-center py-0.5">
                        <span>{role.shortLabel}</span>
                      </div>
                    </th>
                  ))}
                  <th className="py-3 px-2 text-center w-20 bg-blue-900 text-amber-300 border-b border-blue-900 sticky top-0 z-30">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {groupedSections.length === 0 ? (
                  <tr>
                    <td colSpan={DISTRIBUTION_ROLES.length + 4} className="py-12 text-center text-slate-500 font-medium bg-white">
                      Tidak ditemukan dokumen yang sesuai kriteria pencarian/filter.
                    </td>
                  </tr>
                ) : (
                  groupedSections.map(([secCode, secGroup]) => (
                    <React.Fragment key={secCode}>
                      {/* Section Header Row */}
                      <tr className="bg-slate-200/95 text-slate-900 font-extrabold text-xs uppercase tracking-wider">
                        <td colSpan={DISTRIBUTION_ROLES.length + 4} className="py-2.5 px-4 bg-slate-200/95 border-b border-slate-300 sticky left-0 z-20">
                          <span className="bg-blue-950 text-white px-2 py-0.5 rounded font-mono mr-2">
                            Seksi {secCode}
                          </span>
                          <span>{secGroup.title}</span>
                          <span className="text-[10px] text-slate-600 font-bold ml-2">
                            ({secGroup.items.length} Dokumen • {secGroup.items.reduce((acc, it) => acc + getDocPageCount(it), 0)} Hal. Master)
                          </span>
                        </td>
                      </tr>

                      {/* Items Row */}
                      {secGroup.items.map((item) => {
                        const pageCount = getDocPageCount(item);
                        const totalRolesForDoc = Object.keys(item.roles).length;
                        const totalDistPagesForDoc = totalRolesForDoc * pageCount;

                        return (
                          <tr key={item.code} className="hover:bg-sky-50/80 transition-colors group">
                            {/* Code */}
                            <td className="py-2.5 px-2 text-center font-mono font-extrabold text-blue-900 border-r border-b border-slate-200 bg-white group-hover:bg-sky-50/90 sticky left-0 z-10 w-16 min-w-16">
                              {item.code}
                            </td>

                            {/* Title */}
                            <td className="py-2.5 px-4 font-bold text-slate-900 border-r border-b border-slate-200 bg-white group-hover:bg-sky-50/90 sticky left-16 z-10 min-w-[260px] shadow-[3px_0_6px_-2px_rgba(0,0,0,0.08)]">
                              {item.title}
                            </td>

                            {/* Page Count */}
                            <td className="py-2.5 px-2 text-center font-mono border-r border-b border-slate-200 bg-white group-hover:bg-sky-50/90 sticky left-[324px] z-10 w-20 shadow-[3px_0_6px_-2px_rgba(0,0,0,0.08)]">
                              <span className="inline-flex items-center gap-1 bg-sky-50 text-blue-950 border border-sky-200 px-1.5 py-0.5 rounded text-xs font-black">
                                <FileText className="w-3 h-3 text-blue-600" />
                                {pageCount} Hal.
                              </span>
                            </td>

                            {/* Role Checkmarks Matrix */}
                            {DISTRIBUTION_ROLES.map(role => {
                              const isChecked = !!item.roles[role.key];

                              return (
                                <td 
                                  key={role.key} 
                                  onClick={() => handleToggleRole(item.code, role.key)}
                                  title={`Klik untuk ${isChecked ? 'membatalkan' : 'menambahkan'} distribusi ke ${role.label} (${item.code}: ${pageCount} Hal)`}
                                  className={`py-2 px-1 text-center border-r border-b border-slate-200 transition-all cursor-pointer select-none group/cell ${
                                    isChecked 
                                      ? 'bg-emerald-50/90 hover:bg-emerald-100 text-emerald-800' 
                                      : 'hover:bg-sky-100/70 text-slate-300 bg-white'
                                  } ${selectedRoleFilter === role.key ? 'ring-2 ring-amber-400 bg-amber-50' : ''}`}
                                >
                                  {isChecked ? (
                                    <div className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs mx-auto transition-transform group-hover/cell:scale-110 active:scale-90">
                                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                                    </div>
                                  ) : (
                                    <div className="inline-flex items-center justify-center w-6 h-6 rounded-full text-slate-300 group-hover/cell:bg-emerald-200 group-hover/cell:text-emerald-800 mx-auto transition-all">
                                      <span className="group-hover/cell:hidden font-mono text-[10px]">-</span>
                                      <Plus className="w-3.5 h-3.5 hidden group-hover/cell:block stroke-[3]" />
                                    </div>
                                  )}
                                </td>
                              );
                            })}

                            {/* Total Recipients & Total Distributed Pages */}
                            <td className="py-2 px-2 text-center font-extrabold font-mono text-xs text-blue-950 bg-slate-50 border-b border-slate-200">
                              <div className="flex flex-col items-center justify-center gap-0.5">
                                <span className="px-1.5 py-0.2 rounded bg-blue-100 text-blue-950 border border-blue-200 text-[10px]">
                                  {totalRolesForDoc} Peran
                                </span>
                                <span className="text-[10px] font-black text-blue-900">
                                  {totalDistPagesForDoc} Hal.
                                </span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </React.Fragment>
                  ))
                )}
              </tbody>

              {/* Table Footer Summary Totals */}
              <tfoot className="font-bold bg-slate-900 text-white text-xs border-t-2 border-blue-900 divide-y divide-slate-800 shadow-md">
                {/* Total Documents Row */}
                <tr className="bg-blue-950 text-sky-200 text-[11px]">
                  <td colSpan={3} className="py-2.5 px-4 text-right uppercase tracking-wider font-extrabold sticky left-0 bg-blue-950 z-20 border-r border-blue-900 shadow-[3px_0_6px_-2px_rgba(0,0,0,0.3)]">
                    Total Dokumen Terdistribusi:
                  </td>
                  {DISTRIBUTION_ROLES.map(role => (
                    <td key={role.key} className="py-2 px-1 text-center font-mono font-bold border-r border-blue-900">
                      {roleTotals.docCounts[role.key]} Dok
                    </td>
                  ))}
                  <td className="py-2 px-2 text-center font-mono font-black text-amber-300 bg-blue-900">
                    {filteredItems.reduce((acc, item) => acc + Object.keys(item.roles).length, 0)} Dok
                  </td>
                </tr>

                {/* Total Pages Distributed Row */}
                <tr className="bg-slate-950 text-amber-300 text-xs">
                  <td colSpan={3} className="py-3 px-4 text-right uppercase tracking-wider font-black sticky left-0 bg-slate-950 z-20 border-r border-slate-800 shadow-[3px_0_6px_-2px_rgba(0,0,0,0.3)]">
                    <span className="flex items-center justify-end gap-1 text-amber-300">
                      <FileText className="w-4 h-4 text-amber-400" />
                      TOTAL HALAMAN HARDCOPY PER JABATAN:
                    </span>
                  </td>
                  {DISTRIBUTION_ROLES.map(role => (
                    <td key={role.key} className="py-2.5 px-1 text-center font-mono font-black text-amber-300 border-r border-slate-800 bg-slate-900/90">
                      {roleTotals.pageCounts[role.key]} Hal
                    </td>
                  ))}
                  <td className="py-2.5 px-2 text-center font-mono font-black text-emerald-300 bg-blue-950 border-l border-amber-500/50">
                    <div className="text-xs leading-tight text-emerald-300">{grandTotalDistributedPages} Hal</div>
                    <div className="text-[9px] text-sky-300 font-normal">Fisik Total</div>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Footer Summary Bar */}
        <div className="bg-white border-t border-slate-200 px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 flex-shrink-0">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-bold text-slate-900">
              Menampilkan <span className="text-blue-700 font-extrabold">{filteredItems.length}</span> dari {DISTRIBUTION_ITEMS.length} Dokumen
            </span>
            <span className="text-slate-300">|</span>
            <span className="flex items-center gap-1 font-bold text-slate-800">
              <FileText className="w-3.5 h-3.5 text-blue-600" />
              <span>{grandTotalMasterPages} Hal. Master</span>
            </span>
            <span className="text-slate-300">|</span>
            <span className="flex items-center gap-1 font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <strong>{grandTotalDistributedPages} Halaman Fisik Terdistribusi (14 Peran)</strong>
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              {userRole === 'admin' 
                ? '💡 Klik sel centang (✓) atau (-) untuk mengubah hak distribusi'
                : '🔒 Mode Baca (Read Only) - Matriks Distribusi Dokumen HACCP SPPG'}
            </span>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white font-bold transition-colors text-xs active:scale-95"
          >
            Tutup Matriks
          </button>
        </div>
      </div>
    </div>
  );
};

