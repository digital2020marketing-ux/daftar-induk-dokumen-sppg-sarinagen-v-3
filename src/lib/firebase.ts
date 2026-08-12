import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, onSnapshot, setDoc, deleteDoc, writeBatch, deleteField } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { DocumentItem, SppgMetadata } from '../types';
import { INITIAL_DOCUMENTS, INITIAL_SPPG_METADATA } from '../data/haccpData';

// Initialize Firebase App
const app = initializeApp({
  apiKey: firebaseConfig.apiKey,
  authDomain: firebaseConfig.authDomain,
  projectId: firebaseConfig.projectId,
  storageBucket: firebaseConfig.storageBucket,
  messagingSenderId: firebaseConfig.messagingSenderId,
  appId: firebaseConfig.appId
});

// Initialize Firestore with specific database ID from config
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || '(default)');

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {},
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Firestore collection constants
const DOCS_COLLECTION = 'haccp_documents';
const META_COLLECTION = 'sppg_metadata';
const META_DOC_ID = 'current_metadata';

/**
 * Subscribe to real-time updates for HACCP Documents from Firestore.
 * Automatically seeds initial documents if collection is empty.
 */
export function subscribeToDocuments(callback: (docs: DocumentItem[]) => void): () => void {
  const docsCol = collection(db, DOCS_COLLECTION);

  return onSnapshot(docsCol, async (snapshot) => {
    if (snapshot.empty) {
      console.log('Firestore documents collection is empty. Seeding initial documents...');
      try {
        const batch = writeBatch(db);
        INITIAL_DOCUMENTS.forEach((docItem) => {
          const docRef = doc(db, DOCS_COLLECTION, docItem.id);
          batch.set(docRef, docItem);
        });
        await batch.commit();
      } catch (err) {
        console.warn('Failed to seed initial documents to Firestore:', err);
      }
      callback(INITIAL_DOCUMENTS);
    } else {
      const items: DocumentItem[] = snapshot.docs.map((d) => {
        const data = d.data() || {};
        return {
          id: d.id,
          code: data.code || '',
          title: data.title || '',
          categoryId: Number(data.categoryId) || 1,
          categoryName: data.categoryName || '',
          subCategory: data.subCategory || '',
          revision: data.revision || '00',
          effectiveDate: data.effectiveDate || '',
          link: data.link || '',
          status: data.status || 'Aktif',
          notes: data.notes || '',
          lastUpdated: data.lastUpdated || '',
          obsoleteReason: data.obsoleteReason || '',
          replacedByCode: data.replacedByCode || '',
          adminOnly: data.adminOnly || false,
          pageCount: data.pageCount ? Number(data.pageCount) : undefined
        } as DocumentItem;
      });

      // Filter out obsolete test items locally
      const validCat6Ids = new Set(INITIAL_DOCUMENTS.filter(d => d.categoryId === 6).map(d => d.id));
      const validCat7Ids = new Set(INITIAL_DOCUMENTS.filter(d => d.categoryId === 7).map(d => d.id));
      const validCat8Ids = new Set(INITIAL_DOCUMENTS.filter(d => d.categoryId === 8).map(d => d.id));
      const validCat9Ids = new Set(INITIAL_DOCUMENTS.filter(d => d.categoryId === 9).map(d => d.id));

      const activeItems = items.filter(d => {
        const code = (d.code || '').toUpperCase();
        const catId = Number(d.categoryId);
        const isA = code === 'A' || code === 'A1' || code === 'A2' || d.id === '1.0' || d.id === '1.01' || d.id === '1.7';
        const isOldCat6 = catId === 6 && !validCat6Ids.has(d.id);
        const isOldCat7 = catId === 7 && !validCat7Ids.has(d.id);
        const isOldCat8 = catId === 8 && !validCat8Ids.has(d.id);
        const isOldCat9 = catId === 9 && !validCat9Ids.has(d.id);
        return !isA && !isOldCat6 && !isOldCat7 && !isOldCat8 && !isOldCat9;
      });

      // Merge missing initial documents locally so client always has complete list without infinite write loops
      const existingIds = new Set(activeItems.map(d => d.id));
      const existingCodes = new Set(activeItems.map(d => d.code));
      const missingInitDocs = INITIAL_DOCUMENTS.filter(initDoc => !existingIds.has(initDoc.id) && !existingCodes.has(initDoc.code));

      // Overwrite titles, category names, subcategories, links and metadata from INITIAL_DOCUMENTS if updated in local definitions
      const mergedList = [...activeItems, ...missingInitDocs].map(item => {
        const initMatch = INITIAL_DOCUMENTS.find(init => init.id === item.id || init.code === item.code);
        if (initMatch) {
          return {
            ...item,
            title: initMatch.title,
            docNumber: item.docNumber || initMatch.docNumber,
            categoryName: initMatch.categoryName,
            subCategory: initMatch.subCategory,
            // Keep local/initial updated link if defined in INITIAL_DOCUMENTS
            link: initMatch.link || item.link,
            effectiveDate: Number(initMatch.categoryId) >= 1 && Number(initMatch.categoryId) <= 5 ? initMatch.effectiveDate : (item.effectiveDate || initMatch.effectiveDate),
            pageCount: item.pageCount ?? initMatch.pageCount,
            revisionHistory: item.revisionHistory || initMatch.revisionHistory,
            retentionPeriod: item.retentionPeriod || initMatch.retentionPeriod,
            disposalMethod: item.disposalMethod || initMatch.disposalMethod
          };
        }
        return item;
      });

      mergedList.sort((a, b) => {
        const catA = Number(a.categoryId || 0);
        const catB = Number(b.categoryId || 0);
        if (catA !== catB) return catA - catB;

        const idA = (a.id || '').toString();
        const idB = (b.id || '').toString();
        return idA.localeCompare(idB, undefined, { numeric: true });
      });
      callback(mergedList);
    }
  }, (error) => {
    console.warn('Firestore documents subscription error (falling back to local data):', error.message || error);
    callback(INITIAL_DOCUMENTS);
  });
}

/**
 * Subscribe to real-time updates for SPPG Metadata from Firestore.
 * Automatically seeds initial metadata if document does not exist.
 */
export function subscribeToMetadata(callback: (meta: SppgMetadata) => void): () => void {
  const metaRef = doc(db, META_COLLECTION, META_DOC_ID);

  return onSnapshot(metaRef, async (snapshot) => {
    if (!snapshot.exists()) {
      console.log('Firestore metadata does not exist. Seeding initial metadata...');
      try {
        await setDoc(metaRef, INITIAL_SPPG_METADATA);
      } catch (err) {
        console.warn('Failed to seed initial metadata to Firestore:', err);
      }
      callback(INITIAL_SPPG_METADATA);
    } else {
      const data = snapshot.data();
      if (data) {
        const loadedMeta = {
          ...INITIAL_SPPG_METADATA,
          ...data
        } as SppgMetadata;

        let needSave = false;
        if (!loadedMeta.ketuaHaccp) {
          loadedMeta.ketuaHaccp = INITIAL_SPPG_METADATA.ketuaHaccp;
          needSave = true;
        }
        if (!loadedMeta.kepalaSppg || loadedMeta.kepalaSppg === 'Kepala SPPG Bandung Barat Cipongkor Sarinagen') {
          loadedMeta.kepalaSppg = INITIAL_SPPG_METADATA.kepalaSppg;
          needSave = true;
        }
        if (!loadedMeta.pengendaliDokumen || loadedMeta.pengendaliDokumen === 'Tim Dokumen & Data HACCP SPPG Bandung Barat Cipongkor Sarinagen') {
          loadedMeta.pengendaliDokumen = INITIAL_SPPG_METADATA.pengendaliDokumen;
          needSave = true;
        }
        if (!loadedMeta.nomorDokumenMaster || loadedMeta.nomorDokumenMaster.includes('DIDR-HACCP')) {
          loadedMeta.nomorDokumenMaster = INITIAL_SPPG_METADATA.nomorDokumenMaster;
          needSave = true;
        }

        if (needSave) {
          setDoc(metaRef, JSON.parse(JSON.stringify(loadedMeta)), { merge: true }).catch(() => {});
        }

        callback(loadedMeta);
      }
    }
  }, (error) => {
    console.warn('Firestore metadata subscription error (falling back to local metadata):', error.message || error);
    callback(INITIAL_SPPG_METADATA);
  });
}

/** Save/Update a single document in Firestore */
export async function saveDocumentToCloud(document: DocumentItem): Promise<void> {
  const path = `${DOCS_COLLECTION}/${document.id}`;
  try {
    const docRef = doc(db, DOCS_COLLECTION, document.id);
    const cleanDocument = JSON.parse(JSON.stringify(document));
    await setDoc(docRef, cleanDocument, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
    throw err;
  }
}

/** Delete a document from Firestore */
export async function deleteDocumentFromCloud(id: string): Promise<void> {
  const path = `${DOCS_COLLECTION}/${id}`;
  try {
    const docRef = doc(db, DOCS_COLLECTION, id);
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
    throw err;
  }
}

/** Update SPPG Metadata in Firestore */
export async function saveMetadataToCloud(metadata: SppgMetadata): Promise<void> {
  const path = `${META_COLLECTION}/${META_DOC_ID}`;
  try {
    const metaRef = doc(db, META_COLLECTION, META_DOC_ID);
    const cleanMetadata = JSON.parse(JSON.stringify(metadata));
    await setDoc(metaRef, cleanMetadata, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
    throw err;
  }
}

/** Bulk replace/import documents to Firestore */
export async function importDocumentsToCloud(documentsList: DocumentItem[]): Promise<void> {
  try {
    const batch = writeBatch(db);
    documentsList.forEach((docItem) => {
      const docRef = doc(db, DOCS_COLLECTION, docItem.id);
      const cleanItem = JSON.parse(JSON.stringify(docItem));
      batch.set(docRef, cleanItem, { merge: true });
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, DOCS_COLLECTION);
    throw err;
  }
}
