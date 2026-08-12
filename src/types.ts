export type DocumentStatus = 'Aktif' | 'Draf' | 'Dalam Review' | 'Arsip' | 'Kadaluwarsa';
export type UserRole = 'admin' | 'user';

export interface RevisionRecord {
  id: string;
  revisionNumber: string;
  revisionDate: string;
  sectionOrPage?: string;
  changeDescription: string;
  reason?: string;
  approvedBy?: string;
}

export interface DocumentItem {
  id: string;
  code: string;
  docNumber?: string;
  title: string;
  categoryId: number;
  categoryName: string;
  subCategory?: string;
  link: string;
  status: DocumentStatus;
  revision: string;
  effectiveDate?: string;
  notes?: string;
  lastUpdated?: string;
  obsoleteReason?: string;
  replacedByCode?: string;
  adminOnly?: boolean;
  pageCount?: number;
  revisionHistory?: RevisionRecord[];
  retentionPeriod?: string;
  disposalMethod?: string;
}

export interface CategoryInfo {
  id: number;
  codePrefix: string;
  title: string;
  description: string;
  badgeColor: string;
}

export interface FilterState {
  searchQuery: string;
  categoryId: number | 'all';
  subCategory: string | 'all';
  linkFilter: 'all' | 'has_link' | 'no_link';
  statusFilter: DocumentStatus | 'all';
}

export interface ContactItem {
  id: string;
  role: string;
  ext: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  author: string;
  time: string;
  type?: 'primary' | 'amber' | 'emerald';
}

export interface SppgMetadata {
  namaSppg: string;
  mitra: string;
  kepalaSppg: string;
  ketuaHaccp?: string;
  pengendaliDokumen: string;
  tanggalPenetapan: string;
  nomorDokumenMaster: string;
  versi: string;
  contacts?: ContactItem[];
  recentActivities?: ActivityItem[];
}
