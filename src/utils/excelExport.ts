import * as XLSX from 'xlsx';
import { DocumentItem, SppgMetadata } from '../types';
import { DISTRIBUTION_ROLES, DISTRIBUTION_ITEMS, DistributionItem } from '../data/distributionData';
import { getDocDisplayDetails } from '../components/DocumentTable';

export const exportMasterListToExcel = (
  documents: DocumentItem[],
  sppgMetadata: SppgMetadata,
  distributionItems?: DistributionItem[]
) => {
  const wb = XLSX.utils.book_new();

  // -------------------------------------------------------------
  // SHEET 1: DAFTAR INDUK DOKUMEN HACCP
  // -------------------------------------------------------------
  const sheet1Data: (string | number)[][] = [
    [`DAFTAR INDUK DOKUMEN HACCP & REKAMAN MUTU - ${sppgMetadata.namaSppg.toUpperCase()}`],
    [`Mitra: ${sppgMetadata.mitra} | No. Dokumen: ${sppgMetadata.nomorDokumenMaster} | Versi: ${sppgMetadata.versi}`],
    [`Tanggal Penetapan: ${sppgMetadata.tanggalPenetapan} | Kepala SPPG: ${sppgMetadata.kepalaSppg}`],
    [], // empty row
    [
      'No. Induk',
      'Kode / No. Dokumen Master',
      'Judul Dokumen / Rekaman',
      'Kategori',
      'Sub-Kategori',
      'Jml Halaman',
      'Status',
      'Revisi',
      'Tanggal Berlaku',
      'Tautan Google Drive (URL)',
      'Catatan / Keterangan'
    ]
  ];

  documents.forEach((doc) => {
    const isGroupA = Number(doc.categoryId) >= 1 && Number(doc.categoryId) <= 5;
    const hasLink = !!(doc.link && doc.link.trim() !== '' && doc.link !== '#');
    const pageCountVal = (isGroupA && hasLink) ? (doc.pageCount || 1) : 0;
    const details = getDocDisplayDetails(doc);
    
    sheet1Data.push([
      doc.code,
      details.docNumber,
      details.title,
      doc.categoryName,
      doc.subCategory || '-',
      isGroupA ? (hasLink ? `${pageCountVal} Hal.` : '0 Hal.') : '-',
      doc.status,
      doc.revision,
      doc.effectiveDate || '-',
      doc.link || '-',
      doc.notes || (doc.obsoleteReason ? `[Obsolete] ${doc.obsoleteReason}` : '-')
    ]);
  });

  // Summary Row at the bottom
  const totalDocs = documents.length;
  const totalLinked = documents.filter(d => d.link && d.link.trim() !== '' && d.link !== '#').length;
  const totalPages = documents.reduce((acc, d) => acc + (Number(d.categoryId) >= 1 && Number(d.categoryId) <= 5 && d.link && d.link.trim() !== '' && d.link !== '#' ? (d.pageCount || 1) : 0), 0);

  sheet1Data.push([]);
  sheet1Data.push(['RINGKASAN STATISTIK DOKUMEN']);
  sheet1Data.push(['Total Dokumen', totalDocs]);
  sheet1Data.push(['Dokumen Terdaftar dengan Tautan', totalLinked]);
  sheet1Data.push(['Total Halaman Terdaftar', `${totalPages} Halaman`]);

  const ws1 = XLSX.utils.aoa_to_sheet(sheet1Data);

  // Set Column Widths for Sheet 1
  ws1['!cols'] = [
    { wch: 10 }, // No. Induk
    { wch: 32 }, // Kode / No. Dokumen Master
    { wch: 60 }, // Judul
    { wch: 30 }, // Kategori
    { wch: 25 }, // Sub-Kategori
    { wch: 14 }, // Halaman
    { wch: 14 }, // Status
    { wch: 10 }, // Revisi
    { wch: 16 }, // Tgl Berlaku
    { wch: 50 }, // Link
    { wch: 35 }  // Catatan
  ];

  XLSX.utils.book_append_sheet(wb, ws1, 'Daftar Induk Dokumen');

  // -------------------------------------------------------------
  // SHEET 2: MATRIKS DISTRIBUSI DOKUMEN
  // -------------------------------------------------------------
  const itemsToExport = distributionItems || DISTRIBUTION_ITEMS;

  const roleHeaders = DISTRIBUTION_ROLES.map(r => r.label);
  const sheet2Headers = [
    'No',
    'Kode',
    'Judul Dokumen / Prosedur',
    'Kelompok Bagian',
    'Jml Hal.',
    ...roleHeaders
  ];

  const sheet2Data: (string | number)[][] = [
    [`MATRIKS DISTRIBUSI DOKUMEN HACCP - ${sppgMetadata.namaSppg.toUpperCase()}`],
    [`Pengendali Dokumen: ${sppgMetadata.pengendaliDokumen} | Tgl Penetapan: ${sppgMetadata.tanggalPenetapan}`],
    [],
    sheet2Headers
  ];

  itemsToExport.forEach((item, index) => {
    // resolve page count from document master list if available
    const foundDoc = documents.find(d => d.code === item.code || d.title.toLowerCase() === item.title.toLowerCase());
    const hasLink = foundDoc ? !!(foundDoc.link && foundDoc.link.trim() !== '' && foundDoc.link !== '#') : false;
    const pageCountVal = hasLink ? (foundDoc?.pageCount || item.pageCount || 1) : 0;

    const row: (string | number)[] = [
      index + 1,
      item.code,
      item.title,
      item.sectionTitle,
      `${pageCountVal} Hal.`
    ];

    DISTRIBUTION_ROLES.forEach(r => {
      row.push(item.roles[r.key] ? '✓' : '-');
    });

    sheet2Data.push(row);
  });

  const ws2 = XLSX.utils.aoa_to_sheet(sheet2Data);

  // Set Column Widths for Sheet 2
  ws2['!cols'] = [
    { wch: 5 },  // No
    { wch: 10 }, // Kode
    { wch: 50 }, // Judul
    { wch: 35 }, // Kelompok
    { wch: 10 }, // Hal
    ...DISTRIBUTION_ROLES.map(() => ({ wch: 12 })) // Role columns
  ];

  XLSX.utils.book_append_sheet(wb, ws2, 'Matriks Distribusi');

  // -------------------------------------------------------------
  // SHEET 3: INFORMASI METADATA & KONTAK SPPG
  // -------------------------------------------------------------
  const sheet3Data: (string | number)[][] = [
    ['INFORMASI & IDENTITAS SPPG / DAPUR GIZI'],
    [],
    ['Parameter Unit', 'Nilai / Identitas Master'],
    ['Nama SPPG', sppgMetadata.namaSppg],
    ['Mitra Pelaksana', sppgMetadata.mitra],
    ['Kepala SPPG', sppgMetadata.kepalaSppg],
    ['Pengendali Dokumen', sppgMetadata.pengendaliDokumen],
    ['Nomor Dokumen Master', sppgMetadata.nomorDokumenMaster],
    ['Versi Dokumentasi', sppgMetadata.versi],
    ['Tanggal Penetapan', sppgMetadata.tanggalPenetapan],
    [],
    ['DAFTAR KONTAK MANAJEMEN'],
    ['No', 'Jabatan / Tim', 'Ekstensi / Kontak']
  ];

  (sppgMetadata.contacts || []).forEach((c, idx) => {
    sheet3Data.push([idx + 1, c.role, c.ext]);
  });

  const ws3 = XLSX.utils.aoa_to_sheet(sheet3Data);
  ws3['!cols'] = [
    { wch: 25 },
    { wch: 40 },
    { wch: 25 }
  ];

  XLSX.utils.book_append_sheet(wb, ws3, 'Info & Kontak SPPG');

  // -------------------------------------------------------------
  // TRIGGER DOWNLOAD .XLSX FILE
  // -------------------------------------------------------------
  const sanitizedSppgName = sppgMetadata.namaSppg.replace(/[^a-zA-Z0-9]/g, '_');
  const dateStr = new Date().toISOString().split('T')[0];
  const fileName = `Daftar_Induk_Dokumen_HACCP_${sanitisedName(sanitizedSppgName)}_${dateStr}.xlsx`;

  XLSX.writeFile(wb, fileName);
};

const sanitisedName = (str: string) => str.length > 25 ? str.substring(0, 25) : str;
