export interface DistributionRole {
  key: string;
  label: string;
  shortLabel: string;
}

export const DISTRIBUTION_ROLES: DistributionRole[] = [
  { key: 'mitra', label: 'Mitra', shortLabel: 'Mitra' },
  { key: 'kaSppg', label: 'Ka. SPPG', shortLabel: 'Ka. SPPG' },
  { key: 'pgwGiziHaccp', label: 'Pgw Gizi / Ketua Tim HACCP', shortLabel: 'Pgw Gizi / Ketua HACCP' },
  { key: 'aslap', label: 'Aslap', shortLabel: 'Aslap' },
  { key: 'pgwKeuangan', label: 'Pgw Keuangan', shortLabel: 'Pgw Keuangan' },
  { key: 'juruMasak', label: 'Juru Masak', shortLabel: 'Juru Masak' },
  { key: 'pgwDistribusi', label: 'Pgw Distribusi', shortLabel: 'Pgw Distribusi' },
  { key: 'pgwSanitasi', label: 'Pgw Sanitasi', shortLabel: 'Pgw Sanitasi' },
  { key: 'koordPersiapan', label: 'Koord. Persiapan', shortLabel: 'Koord. Persiapan' },
  { key: 'koordPengolahan', label: 'Koord. Pengolahan', shortLabel: 'Koord. Pengolahan' },
  { key: 'koordPemorsian', label: 'Koord. Pemorsian', shortLabel: 'Koord. Pemorsian' },
  { key: 'koordDistribusi', label: 'Koord. Distribusi', shortLabel: 'Koord. Distribusi' },
  { key: 'koordPencucian', label: 'Koord. Pencucian', shortLabel: 'Koord. Pencucian' },
];

export interface DistributionItem {
  code: string;
  title: string;
  sectionCode: string;
  sectionTitle: string;
  roles: { [roleKey: string]: boolean };
  pageCount?: number;
}

export const DISTRIBUTION_SECTIONS = [
  { code: 'A', title: 'KEBIJAKAN, SURAT KEPUTUSAN & KOMITMEN MANAJEMEN' },
  { code: 'B', title: 'MANUAL HACCP' },
  { code: 'C', title: 'PROGRAM HACCP & PROGRAM PERSYARATAN DASAR (PRP)' },
  { code: 'D', title: 'STANDAR OPERASIONAL PROSEDUR (SOP)' },
  { code: 'E', title: 'INSTRUKSI KERJA (IK)' },
];

const CORE_MANDATORY_ROLES = ['mitra', 'kaSppg', 'aslap', 'pgwGiziHaccp'];

// Helper to build role mapping conveniently
const r = (keys: string[]): { [key: string]: boolean } => {
  const map: { [key: string]: boolean } = {};
  CORE_MANDATORY_ROLES.forEach(k => { map[k] = true; });
  keys.forEach(k => {
    if (k === 'pgwGizi' || k === 'ketuaHaccp' || k === 'pgwGiziHaccp') {
      map['pgwGiziHaccp'] = true;
    } else {
      map[k] = true;
    }
  });
  return map;
};

const ALL_ROLES = ['mitra', 'kaSppg', 'pgwGiziHaccp', 'aslap', 'pgwKeuangan', 'juruMasak', 'pgwDistribusi', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordDistribusi', 'koordPencucian'];
const OPERATIONAL_ROLES = ['kaSppg', 'pgwGiziHaccp', 'aslap', 'juruMasak', 'pgwDistribusi', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordDistribusi', 'koordPencucian'];
const MANAGEMENT_ROLES = ['mitra', 'kaSppg', 'pgwGiziHaccp', 'aslap', 'pgwKeuangan'];

export const DISTRIBUTION_ITEMS: DistributionItem[] = [
  // A. KEBIJAKAN, SURAT KEPUTUSAN & KOMITMEN MANAJEMEN
  { code: '1.1', title: '01/SKB-SPPG/HACCP/VII/2026 — SK Bersama Kebijakan antara Mitra dan Kepala SPPG', sectionCode: 'A', sectionTitle: 'KEBIJAKAN, SURAT KEPUTUSAN & KOMITMEN MANAJEMEN', roles: r(['mitra', 'kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'pgwKeuangan']), pageCount: 4 },
  { code: '1.2', title: '02/SKB-SPPG/HACCP/VII/2026 — SK Bersama Komitmen Manajemen Mitra dan Kepala SPPG', sectionCode: 'A', sectionTitle: 'KEBIJAKAN, SURAT KEPUTUSAN & KOMITMEN MANAJEMEN', roles: r(['mitra', 'kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'pgwKeuangan']), pageCount: 7 },
  { code: '1.3', title: 'SK/SPPG-SRG/HACCP-01 — Surat Keputusan Pembentukan Tim HACCP', sectionCode: 'A', sectionTitle: 'KEBIJAKAN, SURAT KEPUTUSAN & KOMITMEN MANAJEMEN', roles: r(['mitra', 'kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi']), pageCount: 7 },
  { code: '1.4', title: 'SK/SPPG-SRG/HACCP-02 — Surat Keputusan Penunjukan Ketua Tim HACCP', sectionCode: 'A', sectionTitle: 'KEBIJAKAN, SURAT KEPUTUSAN & KOMITMEN MANAJEMEN', roles: r(['mitra', 'kaSppg', 'ketuaHaccp', 'aslap']), pageCount: 3 },
  { code: '1.5', title: 'SK/SPPG-SRG/AUD-01 — Surat Keputusan Penetapan Auditor Internal', sectionCode: 'A', sectionTitle: 'KEBIJAKAN, SURAT KEPUTUSAN & KOMITMEN MANAJEMEN', roles: r(['kaSppg', 'ketuaHaccp', 'aslap']), pageCount: 5 },
  { code: '1.6', title: 'SK/SPPG-SRG/DOK-01 — Surat Keputusan Penetapan Pengendali Dokumen dan Data', sectionCode: 'A', sectionTitle: 'KEBIJAKAN, SURAT KEPUTUSAN & KOMITMEN MANAJEMEN', roles: r(['kaSppg', 'ketuaHaccp', 'aslap']), pageCount: 4 },

  // B. MANUAL HACCP
  { code: '2.1', title: 'Kata Pengantar', sectionCode: 'B', sectionTitle: 'MANUAL HACCP', roles: r(['mitra', 'kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi']), pageCount: 2 },
  { code: '2.2', title: 'BAB I Pendahuluan', sectionCode: 'B', sectionTitle: 'MANUAL HACCP', roles: r(['mitra', 'kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi']), pageCount: 12 },
  { code: '2.3', title: 'BAB II Kebijakan dan Komitmen Manajemen', sectionCode: 'B', sectionTitle: 'MANUAL HACCP', roles: r(['mitra', 'kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'pgwKeuangan']), pageCount: 13 },
  { code: '2.4', title: 'BAB III Organisasi dan Tim HACCP', sectionCode: 'B', sectionTitle: 'MANUAL HACCP', roles: r(['mitra', 'kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi']), pageCount: 22 },
  { code: '2.5', title: 'BAB IV Deskripsi Produk dan Tujuan Penggunaan', sectionCode: 'B', sectionTitle: 'MANUAL HACCP', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'koordPengolahan', 'koordPemorsian']), pageCount: 11 },
  { code: '2.6', title: 'BAB V Diagram Alir Proses dan Verifikasi Diagram Alir', sectionCode: 'B', sectionTitle: 'MANUAL HACCP', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordDistribusi', 'koordPencucian']), pageCount: 12 },
  { code: '2.7', title: 'BAB VI Program Persyaratan Dasar (PPD/PRP)', sectionCode: 'B', sectionTitle: 'MANUAL HACCP', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'pgwDistribusi', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordDistribusi', 'koordPencucian']), pageCount: 15 },
  { code: '2.8', title: 'BAB VII Analisis Bahaya (Hazard Analysis)', sectionCode: 'B', sectionTitle: 'MANUAL HACCP', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'koordPersiapan', 'koordPengolahan']), pageCount: 15 },
  { code: '2.9', title: 'BAB VIII Penetapan Titik Kendali Kritis (CCP)', sectionCode: 'B', sectionTitle: 'MANUAL HACCP', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordDistribusi']), pageCount: 11 },
  { code: '2.10', title: 'BAB IX Rencana HACCP (HACCP Plan)', sectionCode: 'B', sectionTitle: 'MANUAL HACCP', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordDistribusi']), pageCount: 10 },
  { code: '2.11', title: 'BAB X Verifikasi, Validasi, dan Kaji Ulang HACCP', sectionCode: 'B', sectionTitle: 'MANUAL HACCP', roles: r(['mitra', 'kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi']), pageCount: 14 },
  { code: '2.12', title: 'BAB XI Penelusuran Produk (Traceability) dan Recall', sectionCode: 'B', sectionTitle: 'MANUAL HACCP', roles: r(['mitra', 'kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'pgwDistribusi', 'koordDistribusi']), pageCount: 12 },
  { code: '2.13', title: 'BAB XII Penanganan Keluhan & Insiden Keamanan Pangan', sectionCode: 'B', sectionTitle: 'MANUAL HACCP', roles: r(['mitra', 'kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'pgwDistribusi']), pageCount: 15 },
  { code: '2.14', title: 'BAB XIII Audit Internal HACCP', sectionCode: 'B', sectionTitle: 'MANUAL HACCP', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi']), pageCount: 5 },
  { code: '2.15', title: 'BAB XIV Kaji Ulang Sistem HACCP', sectionCode: 'B', sectionTitle: 'MANUAL HACCP', roles: r(['mitra', 'kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi']), pageCount: 5 },
  { code: '2.16', title: 'BAB XV Pengendalian Dokumen dan Rekaman HACCP', sectionCode: 'B', sectionTitle: 'MANUAL HACCP', roles: r(['kaSppg', 'ketuaHaccp', 'aslap']), pageCount: 5 },
  { code: '2.17', title: 'BAB XVI Pemeliharaan dan Peningkatan Sistem HACCP', sectionCode: 'B', sectionTitle: 'MANUAL HACCP', roles: r(['mitra', 'kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi']), pageCount: 5 },

  // C. PROGRAM HACCP & PROGRAM PERSYARATAN DASAR (PRP)
  { code: '3.1', title: 'Program Kerja Tim HACCP', sectionCode: 'C', sectionTitle: 'PROGRAM HACCP & PROGRAM PERSYARATAN DASAR (PRP)', roles: r(['mitra', 'kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi']), pageCount: 8 },
  { code: '3.2', title: 'Program Persyaratan Dasar HACCP', sectionCode: 'C', sectionTitle: 'PROGRAM HACCP & PROGRAM PERSYARATAN DASAR (PRP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordPencucian']), pageCount: 20 },
  { code: '3.3', title: 'Program Pembersihan dan Sanitasi Fasilitas serta Peralatan', sectionCode: 'C', sectionTitle: 'PROGRAM HACCP & PROGRAM PERSYARATAN DASAR (PRP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'juruMasak', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordPencucian']), pageCount: 11 },
  { code: '3.4', title: 'Program Pengendalian Hama', sectionCode: 'C', sectionTitle: 'PROGRAM HACCP & PROGRAM PERSYARATAN DASAR (PRP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordDistribusi']), pageCount: 17 },
  { code: '3.5', title: 'Program Pengelolaan Limbah', sectionCode: 'C', sectionTitle: 'PROGRAM HACCP & PROGRAM PERSYARATAN DASAR (PRP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwSanitasi', 'pgwDistribusi', 'koordPencucian']), pageCount: 17 },
  { code: '3.6', title: 'Program Pengendalian Mutu Air', sectionCode: 'C', sectionTitle: 'PROGRAM HACCP & PROGRAM PERSYARATAN DASAR (PRP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'pgwSanitasi']), pageCount: 22 },
  { code: '3.7', title: 'Program Pemeliharaan Fasilitas dan Peralatan', sectionCode: 'C', sectionTitle: 'PROGRAM HACCP & PROGRAM PERSYARATAN DASAR (PRP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'juruMasak', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordDistribusi']), pageCount: 19 },
  { code: '3.8', title: 'Program Kalibrasi dan Verifikasi Alat Ukur', sectionCode: 'C', sectionTitle: 'PROGRAM HACCP & PROGRAM PERSYARATAN DASAR (PRP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak']), pageCount: 17 },
  { code: '3.9', title: 'Program Pengendalian Alergen', sectionCode: 'C', sectionTitle: 'PROGRAM HACCP & PROGRAM PERSYARATAN DASAR (PRP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian']), pageCount: 18 },
  { code: '3.10', title: 'Program Penerimaan dan Pengendalian Bahan Baku', sectionCode: 'C', sectionTitle: 'PROGRAM HACCP & PROGRAM PERSYARATAN DASAR (PRP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'koordPersiapan']) },
  { code: '3.11', title: 'Program Pengendalian Pemasok Bahan Pangan', sectionCode: 'C', sectionTitle: 'PROGRAM HACCP & PROGRAM PERSYARATAN DASAR (PRP)', roles: r(['mitra', 'kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'pgwKeuangan']), pageCount: 20 },
  { code: '3.12', title: 'Program Pelatihan Tim HACCP dan Penjamah Makanan', sectionCode: 'C', sectionTitle: 'PROGRAM HACCP & PROGRAM PERSYARATAN DASAR (PRP)', roles: r(ALL_ROLES), pageCount: 19 },
  { code: '3.13', title: 'Program Pemantauan Titik Kendali Kritis (CCP)', sectionCode: 'C', sectionTitle: 'PROGRAM HACCP & PROGRAM PERSYARATAN DASAR (PRP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordDistribusi']) },
  { code: '3.14', title: 'Program Tindakan Koreksi Penyimpangan CCP', sectionCode: 'C', sectionTitle: 'PROGRAM HACCP & PROGRAM PERSYARATAN DASAR (PRP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordDistribusi']) },
  { code: '3.15', title: 'Program Verifikasi HACCP', sectionCode: 'C', sectionTitle: 'PROGRAM HACCP & PROGRAM PERSYARATAN DASAR (PRP)', roles: r(['mitra', 'kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi']), pageCount: 17 },
  { code: '3.16', title: 'Program Validasi Batas Kritis dan Tindakan Pengendalian', sectionCode: 'C', sectionTitle: 'PROGRAM HACCP & PROGRAM PERSYARATAN DASAR (PRP)', roles: r(['mitra', 'kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi']), pageCount: 17 },
  { code: '3.17', title: 'Program Ketertelusuran Produk', sectionCode: 'C', sectionTitle: 'PROGRAM HACCP & PROGRAM PERSYARATAN DASAR (PRP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'pgwDistribusi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordDistribusi']), pageCount: 17 },
  { code: '3.18', title: 'Program Simulasi Penarikan Produk', sectionCode: 'C', sectionTitle: 'PROGRAM HACCP & PROGRAM PERSYARATAN DASAR (PRP)', roles: r(['mitra', 'kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'pgwDistribusi', 'koordDistribusi']), pageCount: 16 },
  { code: '3.19', title: 'Program Pengelolaan Bank Sampel Makanan', sectionCode: 'C', sectionTitle: 'PROGRAM HACCP & PROGRAM PERSYARATAN DASAR (PRP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'koordPengolahan']), pageCount: 17 },
  { code: '3.20', title: 'Program Pengkajian Ulang Rencana HACCP', sectionCode: 'C', sectionTitle: 'PROGRAM HACCP & PROGRAM PERSYARATAN DASAR (PRP)', roles: r(['mitra', 'kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi']) },
  { code: '3.21', title: 'Program Pengendalian Dokumen dan Rekaman HACCP', sectionCode: 'C', sectionTitle: 'PROGRAM HACCP & PROGRAM PERSYARATAN DASAR (PRP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap']) },

  // D. STANDAR OPERASIONAL PROSEDUR (SOP)
  { code: '4.1', title: 'SOP Pengendalian Dokumen dan Rekaman', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp']), pageCount: 14 },
  { code: '4.2', title: 'SOP Pengelolaan Dokumen Elektronik dan Backup Data', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp']) },
  { code: '4.3', title: 'SOP Komunikasi Keamanan Pangan', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'pgwKeuangan', 'juruMasak', 'pgwDistribusi', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordDistribusi', 'koordPencucian']), pageCount: 19 },
  { code: '4.4', title: 'SOP Higiene Personel', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordPencucian']), pageCount: 10 },
  { code: '4.5', title: 'SOP Cuci Tangan', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordPencucian']), pageCount: 8 },
  { code: '4.6', title: 'SOP Penggunaan APD', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordPencucian']), pageCount: 10 },
  { code: '4.7', title: 'SOP Pemeriksaan Kesehatan Personel', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi']), pageCount: 9 },
  { code: '4.8', title: 'SOP Perilaku Higiene Penjamah Pangan', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordPencucian']), pageCount: 11 },
  { code: '4.9', title: 'SOP Pengendalian Tamu dan Pengunjung', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap']), pageCount: 10 },
  { code: '4.10', title: 'SOP Pengelolaan Loker dan Ruang Ganti', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'juruMasak', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordPencucian']), pageCount: 9 },
  { code: '4.11', title: 'SOP Kebersihan Area Loker dan Ruang Ganti', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'juruMasak', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordDistribusi']), pageCount: 11 },
  { code: '4.12', title: 'SOP Jadwal Dan Penggunaan Pakaian Kerja', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordPencucian']), pageCount: 9 },
  { code: '4.13', title: 'SOP Pelatihan dan Kompetensi Personel', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'pgwKeuangan', 'juruMasak', 'pgwDistribusi', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordDistribusi', 'koordPencucian']), pageCount: 21 },
  { code: '4.14', title: 'SOP Sanitasi Fasilitas', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'juruMasak', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordDistribusi']), pageCount: 11 },
  { code: '4.15', title: 'SOP Pencucian dan Sanitasi Peralatan', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'juruMasak', 'pgwSanitasi', 'koordPengolahan', 'koordDistribusi']), pageCount: 10 },
  { code: '4.16', title: 'SOP Pengendalian Bahan Kimia Pembersih', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'juruMasak', 'pgwSanitasi', 'koordPengolahan', 'koordDistribusi']), pageCount: 10 },
  { code: '4.17', title: 'SOP Pengendalian Air', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordDistribusi']), pageCount: 11 },
  { code: '4.18', title: 'SOP Pengendalian Hama', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'juruMasak', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordDistribusi']), pageCount: 11 },
  { code: '4.19', title: 'SOP Pengelolaan Limbah', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'juruMasak', 'pgwDistribusi', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordDistribusi']), pageCount: 11 },
  { code: '4.20', title: 'SOP Pengendalian Benda Asing', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordDistribusi']) },
  { code: '4.21', title: 'SOP Pengendalian Pemasok', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['mitra', 'kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi']), pageCount: 12 },
  { code: '4.22', title: 'SOP Penerimaan Bahan Pangan', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'pgwSanitasi', 'koordPersiapan']), pageCount: 12 },
  { code: '4.23', title: 'SOP Penyimpanan Bahan Pangan', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'juruMasak', 'pgwSanitasi', 'koordPersiapan']), pageCount: 13 },
  { code: '4.24', title: 'SOP Persiapan Bahan Pangan', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'juruMasak', 'pgwSanitasi']), pageCount: 13 },
  { code: '4.25', title: 'SOP Pencegahan Kontaminasi Silang', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordPencucian']), pageCount: 15 },
  { code: '4.26', title: 'SOP Pengendalian Alergen', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordDistribusi']), pageCount: 14 },
  { code: '4.27', title: 'SOP Pengolahan dan Pemasakan', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'juruMasak', 'koordPersiapan']), pageCount: 12 },
  { code: '4.28', title: 'SOP Pengendalian CCP', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordDistribusi']), pageCount: 6 },
  { code: '4.29', title: 'SOP Monitoring CCP', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordDistribusi']), pageCount: 6 },
  { code: '4.30', title: 'SOP Pengendalian Waktu Produksi hingga Konsumsi', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(OPERATIONAL_ROLES), pageCount: 13 },
  { code: '4.31', title: 'SOP Pemorsian dan Pengemasan', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'koordPengolahan']), pageCount: 12 },
  { code: '4.32', title: 'SOP Pencucian Produk Segar Siap Konsumsi', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'pgwSanitasi']), pageCount: 12 },
  { code: '4.33', title: 'SOP Pemeriksaan Produk Kemasan Siap Konsumsi', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'pgwSanitasi']), pageCount: 14 },
  { code: '4.34', title: 'SOP Distribusi Makanan', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwDistribusi', 'koordPengolahan', 'koordDistribusi']), pageCount: 14 },
  { code: '4.35', title: 'SOP Serah Terima Makanan kepada Titik Penerima', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'pgwDistribusi', 'koordPengolahan', 'koordDistribusi']), pageCount: 13 },
  { code: '4.36', title: 'SOP Kalibrasi dan Verifikasi Alat Ukur', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordDistribusi']), pageCount: 14 },
  { code: '4.37', title: 'SOP Pengelolaan Bank Sampel', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'koordPersiapan']), pageCount: 13 },
  { code: '4.38', title: 'SOP Penelusuran Produk (Traceability)', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'juruMasak', 'pgwDistribusi', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordDistribusi']), pageCount: 15 },
  { code: '4.39', title: 'SOP Penanganan Produk Tidak Sesuai', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(OPERATIONAL_ROLES), pageCount: 17 },
  { code: '4.40', title: 'SOP Penarikan Produk (Product Recall)', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(ALL_ROLES), pageCount: 16 },
  { code: '4.41', title: 'SOP Penanganan Keluhan Keamanan Pangan', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi']), pageCount: 17 },
  { code: '4.42', title: 'SOP Penanganan Insiden Keamanan Pangan', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(OPERATIONAL_ROLES), pageCount: 21 },
  { code: '4.43', title: 'SOP Tindakan Koreksi dan Tindakan Korektif', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(OPERATIONAL_ROLES), pageCount: 15 },
  { code: '4.44', title: 'SOP Kesiapsiagaan dan Tanggap Darurat Keamanan Pangan', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(ALL_ROLES), pageCount: 9 },
  { code: '4.45', title: 'SOP Validasi HACCP', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(MANAGEMENT_ROLES), pageCount: 20 },
  { code: '4.46', title: 'SOP Verifikasi HACCP', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(MANAGEMENT_ROLES), pageCount: 18 },
  { code: '4.47', title: 'SOP Audit Internal HACCP', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(MANAGEMENT_ROLES), pageCount: 19 },
  { code: '4.48', title: 'SOP Kaji Ulang HACCP dan Sistem Keamanan Pangan', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(MANAGEMENT_ROLES), pageCount: 21 },
  { code: '4.49', title: 'SOP Evaluasi Kinerja Sistem HACCP', sectionCode: 'D', sectionTitle: 'STANDAR OPERASIONAL PROSEDUR (SOP)', roles: r(MANAGEMENT_ROLES), pageCount: 19 },

  // E. INSTRUKSI KERJA (IK)
  { code: '5.1', title: 'Instruksi Kerja Cuci Tangan yang Benar', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordPencucian']) },
  { code: '5.2', title: 'Instruksi Kerja Penggunaan Alat Pelindung Diri (APD)', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordPencucian']) },
  { code: '5.3', title: 'Instruksi Kerja Pengelolaan Loker dan Ruang Ganti', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordPencucian']) },
  { code: '5.4', title: 'Instruksi Kerja Penggunaan Pakaian Kerja Sesuai Jadwal', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordPencucian']) },
  { code: '5.5', title: 'Instruksi Kerja Pembersihan Area Produksi', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwDistribusi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordPencucian']) },
  { code: '5.6', title: 'Instruksi Kerja Pencucian dan Sanitasi Peralatan', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwDistribusi', 'koordPersiapan', 'koordPemorsian', 'koordPencucian']) },
  { code: '5.7', title: 'Instruksi Kerja Penggunaan Bahan Kimia Sanitasi', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwDistribusi', 'koordPersiapan', 'koordPemorsian', 'koordPencucian']) },
  { code: '5.8', title: 'Instruksi Kerja Pembersihan dan Sanitasi Harian', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwDistribusi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordPencucian']) },
  { code: '5.9', title: 'Instruksi Kerja Pengelolaan Limbah Produksi', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwDistribusi', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordDistribusi', 'koordPencucian']) },
  { code: '5.10', title: 'Instruksi Kerja Penerimaan Bahan Pangan', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'pgwDistribusi', 'koordPersiapan', 'koordPengolahan']) },
  { code: '5.11', title: 'Instruksi Kerja Penerimaan Bahan Kemasan', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'pgwDistribusi', 'koordPersiapan', 'koordPengolahan']) },
  { code: '5.12', title: 'Instruksi Kerja Penyimpanan Bahan Pangan', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwDistribusi', 'koordPersiapan', 'koordPengolahan']) },
  { code: '5.13', title: 'Instruksi Kerja Persiapan Bahan Pangan', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwDistribusi', 'koordPersiapan']) },
  { code: '5.14', title: 'Instruksi Kerja Pengendalian Alergen', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'pgwDistribusi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordPencucian']) },
  { code: '5.15', title: 'Instruksi Kerja Pengolahan dan Pemasakan Produk', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwDistribusi', 'koordPengolahan']) },
  { code: '5.16', title: 'Instruksi Kerja Pengukuran Suhu Produk dan Makanan', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwDistribusi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordPencucian']) },
  { code: '5.17', title: 'Instruksi Kerja Monitoring Titik Kendali Kritis (CCP)', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwDistribusi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordPencucian']) },
  { code: '5.18', title: 'Instruksi Kerja Pemorsian dan Pengemasan', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'pgwDistribusi', 'koordPemorsian']) },
  { code: '5.19', title: 'Instruksi Kerja Pencucian Produk Segar Siap Konsumsi', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'pgwDistribusi', 'koordPersiapan']) },
  { code: '5.20', title: 'Instruksi Kerja Distribusi Makanan', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwSanitasi', 'koordPemorsian', 'koordPencucian']) },
  { code: '5.21', title: 'Instruksi Kerja Serah Terima Makanan kepada Titik Penerima', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['pgwSanitasi', 'koordPemorsian', 'koordPencucian']) },
  { code: '5.22', title: 'Instruksi Kerja Kalibrasi Termometer Digital', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'pgwDistribusi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordPencucian']) },
  { code: '5.23', title: 'Instruksi Kerja Pengambilan dan Pengelolaan Bank Sampel', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'pgwDistribusi', 'koordPengolahan']) },
  { code: '5.24', title: 'Instruksi Kerja Penelusuran Produk (Traceability)', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'pgwDistribusi', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordDistribusi']) },
  { code: '5.25', title: 'Instruksi Kerja Penanganan Produk Tidak Sesuai', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(['kaSppg', 'ketuaHaccp', 'aslap', 'pgwGizi', 'pgwDistribusi', 'pgwSanitasi', 'koordPersiapan', 'koordPengolahan', 'koordPemorsian', 'koordDistribusi', 'koordPencucian']) },
  { code: '5.26', title: 'Instruksi Kerja Penarikan Produk (Product Recall)', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(ALL_ROLES) },
  { code: '5.27', title: 'Instruksi Kerja Tindakan Darurat Keamanan Pangan', sectionCode: 'E', sectionTitle: 'INSTRUKSI KERJA (IK)', roles: r(ALL_ROLES) },
];
