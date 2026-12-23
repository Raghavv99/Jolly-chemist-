import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  DEFAULT_INVENTORY_META,
  DEFAULT_LICENCE_RECORD,
  DEFAULT_PHARMACIST_PROFILE,
  DEFAULT_PHARMACY_CONFIG,
  DEMO_SAMPLE_MEDICINES,
} from '@/config/defaultPharmacy';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  storage,
} from '@/lib/firebase';
import { sanitizeId } from '@/lib/validation';
import {
  AvailabilityStatus,
  Branch,
  ContactInquiry,
  InventoryMeta,
  LicenceRecord,
  Medicine,
  PharmacyConfig,
  PharmacistProfile,
  StockUpdateLog,
  StockUpdateType,
} from '@/types/pharmacy';

function tsToIso(value: unknown): string | null {
  if (!value) return null;
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value !== null && 'seconds' in value) {
    const secs = Number((value as { seconds: number }).seconds);
    if (!Number.isNaN(secs)) return new Date(secs * 1000).toISOString();
  }
  return null;
}

export async function fetchPublicPharmacyBundle(): Promise<{
  config: PharmacyConfig;
  pharmacist: PharmacistProfile;
  licence: LicenceRecord;
  inventoryMeta: InventoryMeta;
  medicines: Medicine[];
  branches: Branch[];
  hasFirestoreConfig: boolean;
  hasFirestoreMedicines: boolean;
}> {
  let config: PharmacyConfig = { ...DEFAULT_PHARMACY_CONFIG };
  let pharmacist: PharmacistProfile = { ...DEFAULT_PHARMACIST_PROFILE };
  let licence: LicenceRecord = { ...DEFAULT_LICENCE_RECORD };
  let inventoryMeta: InventoryMeta = { ...DEFAULT_INVENTORY_META };
  let medicines: Medicine[] = [];
  let branches: Branch[] = [];
  let hasFirestoreConfig = false;
  let hasFirestoreMedicines = false;

  try {
    const [cfgSnap, pharmSnap, licSnap, metaSnap, medSnap, branchSnap] = await Promise.all([
      getDoc(doc(db, 'pharmacyConfig', 'primary')),
      getDoc(doc(db, 'pharmacistProfile', 'primary')),
      getDoc(doc(db, 'licenceRecord', 'primary')),
      getDoc(doc(db, 'inventoryMeta', 'primary')),
      getDocs(query(collection(db, 'medicines'), where('isDemo', 'in', [true, false]), limit(500))),
      getDocs(query(collection(db, 'branches'), where('isPublic', '==', true), limit(25))),
    ]);

    if (cfgSnap.exists()) {
      const d = cfgSnap.data();
      hasFirestoreConfig = true;
      config = {
        ...DEFAULT_PHARMACY_CONFIG,
        ...d,
        updatedAt: tsToIso(d.updatedAt),
        isDefaultFallback: false,
      } as PharmacyConfig;
    }

    if (pharmSnap.exists()) {
      const d = pharmSnap.data();
      pharmacist = {
        ...DEFAULT_PHARMACIST_PROFILE,
        ...d,
        updatedAt: tsToIso(d.updatedAt),
        isDefaultFallback: false,
      } as PharmacistProfile;
    }

    if (licSnap.exists()) {
      const d = licSnap.data();
      licence = {
        ...DEFAULT_LICENCE_RECORD,
        ...d,
        licenceNumbers: Array.isArray(d.licenceNumbers) ? d.licenceNumbers : [],
        updatedAt: tsToIso(d.updatedAt),
        isDefaultFallback: false,
      } as LicenceRecord;
    }

    if (metaSnap.exists()) {
      const d = metaSnap.data();
      inventoryMeta = {
        ...DEFAULT_INVENTORY_META,
        ...d,
        lastVerifiedStockUpdateAt: tsToIso(d.lastVerifiedStockUpdateAt),
        updatedAt: tsToIso(d.updatedAt),
        isDefaultFallback: false,
      } as InventoryMeta;
    }

    if (!medSnap.empty) {
      hasFirestoreMedicines = true;
      medicines = medSnap.docs.map((snap) => {
        const d = snap.data();
        return {
          id: snap.id,
          brandName: d.brandName || '',
          genericName: d.genericName || '',
          category: d.category || 'General Medicines',
          manufacturer: d.manufacturer || '',
          dosageForm: d.dosageForm || '',
          packSize: d.packSize || '',
          availability: d.availability || 'pending_verification',
          isDemo: Boolean(d.isDemo),
          notes: d.notes || '',
          lastStockUpdatedAt: tsToIso(d.lastStockUpdatedAt),
          updatedAt: tsToIso(d.updatedAt),
          updatedByUid: d.updatedByUid || '',
        };
      });
      medicines.sort((a, b) => a.brandName.localeCompare(b.brandName));
    } else {
      medicines = DEMO_SAMPLE_MEDICINES;
    }

    if (!branchSnap.empty) {
      branches = branchSnap.docs.map((snap) => {
        const d = snap.data();
        return {
          id: snap.id,
          name: d.name || '',
          area: d.area || '',
          address: d.address || '',
          licenceNumber: d.licenceNumber || '',
          verificationStatus: d.verificationStatus || 'pending_verification',
          notes: d.notes || '',
          isPublic: Boolean(d.isPublic),
          createdAt: tsToIso(d.createdAt),
          updatedAt: tsToIso(d.updatedAt),
          updatedByUid: d.updatedByUid || '',
        };
      });
    }
  } catch (error) {
    // Do not break public read experience if Firestore network is temporarily unavailable
    console.warn('Unable to load live pharmacy records, using provisional defaults:', error);
    medicines = DEMO_SAMPLE_MEDICINES;
  }

  return {
    config,
    pharmacist,
    licence,
    inventoryMeta,
    medicines,
    branches,
    hasFirestoreConfig,
    hasFirestoreMedicines,
  };
}

function requireAdminUid(): { uid: string; email: string } {
  const user = auth.currentUser;
  if (!user) throw new Error('Administrator sign-in is required.');
  return { uid: user.uid, email: user.email || 'unknown' };
}

export async function savePharmacyConfig(
  payload: Omit<PharmacyConfig, 'updatedAt' | 'updatedByUid' | 'updatedByEmail' | 'isDefaultFallback'>,
): Promise<void> {
  const { uid, email } = requireAdminUid();
  const path = 'pharmacyConfig/primary';
  try {
    await setDoc(doc(db, 'pharmacyConfig', 'primary'), {
      businessName: payload.businessName.trim().slice(0, 120),
      businessType: payload.businessType.trim().slice(0, 120),
      isRetailStandalone: Boolean(payload.isRetailStandalone),
      addressLine: payload.addressLine.trim().slice(0, 260),
      city: payload.city.trim().slice(0, 80),
      state: payload.state.trim().slice(0, 80),
      country: payload.country.trim().slice(0, 80),
      pinCode: payload.pinCode.trim().replace(/[^0-9]/g, '').slice(0, 10),
      openingHours: payload.openingHours.trim().slice(0, 160),
      phone: payload.phone.trim().slice(0, 32),
      email: payload.email.trim().slice(0, 160),
      googleMapsUrl: payload.googleMapsUrl.trim().slice(0, 500),
      publicWebsiteUrl: payload.publicWebsiteUrl.trim().slice(0, 300),
      provisionalRating: payload.provisionalRating.trim().slice(0, 20),
      provisionalReviewCount: Math.max(0, Number(payload.provisionalReviewCount) || 0),
      aboutSummary: payload.aboutSummary.trim().slice(0, 1000),
      separateLocationNotice: payload.separateLocationNotice.trim().slice(0, 500),
      priceListPremisesNotice: payload.priceListPremisesNotice.trim().slice(0, 500),
      premisesPhotos: payload.premisesPhotos.slice(0, 6),
      isBusinessNameVerified: Boolean(payload.isBusinessNameVerified),
      isAddressVerified: Boolean(payload.isAddressVerified),
      isContactVerified: Boolean(payload.isContactVerified),
      isHoursVerified: Boolean(payload.isHoursVerified),
      updatedByUid: uid,
      updatedByEmail: email.slice(0, 160),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function savePharmacistProfile(
  payload: Omit<PharmacistProfile, 'updatedAt' | 'updatedByUid' | 'isDefaultFallback'>,
): Promise<void> {
  const { uid } = requireAdminUid();
  const path = 'pharmacistProfile/primary';
  try {
    await setDoc(doc(db, 'pharmacistProfile', 'primary'), {
      fullName: payload.fullName.trim().slice(0, 140),
      registrationNumber: payload.registrationNumber.trim().slice(0, 80),
      qualification: payload.qualification.trim().slice(0, 160),
      registrationCouncil: payload.registrationCouncil.trim().slice(0, 160),
      appointmentStatus: payload.appointmentStatus,
      photoUrl: payload.photoUrl.trim().slice(0, 600),
      notes: payload.notes.trim().slice(0, 400),
      isVerified: Boolean(payload.isVerified),
      updatedByUid: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveLicenceRecord(
  payload: Omit<LicenceRecord, 'updatedAt' | 'updatedByUid' | 'isDefaultFallback'>,
): Promise<void> {
  const { uid } = requireAdminUid();
  const path = 'licenceRecord/primary';
  try {
    await setDoc(doc(db, 'licenceRecord', 'primary'), {
      registeredName: payload.registeredName.trim().slice(0, 160),
      licenceNumbers: payload.licenceNumbers
        .map((n) => n.trim().slice(0, 80))
        .filter(Boolean)
        .slice(0, 10),
      licenceHolderName: payload.licenceHolderName.trim().slice(0, 160),
      licensedPremisesAddress: payload.licensedPremisesAddress.trim().slice(0, 320),
      issuingAuthority: payload.issuingAuthority.trim().slice(0, 180),
      validUntil: payload.validUntil.trim().slice(0, 40),
      documentReferenceUrl: payload.documentReferenceUrl.trim().slice(0, 600),
      documentReferenceLabel: payload.documentReferenceLabel.trim().slice(0, 160),
      isPublicApproved: Boolean(payload.isPublicApproved),
      isVerified: Boolean(payload.isVerified),
      updatedByUid: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncInventoryMetaAndLog(params: {
  allMedicinesAfterChange: Medicine[];
  updateType: StockUpdateType;
  recordsChanged: number;
  previousStockStatus: string;
  newStockStatus: string;
  summary: string;
  markVerifiedStockTimestamp: boolean;
  existingLastVerifiedIso?: string | null;
}): Promise<void> {
  const { uid, email } = requireAdminUid();
  const verified = params.allMedicinesAfterChange.filter((m) => !m.isDemo);
  const demo = params.allMedicinesAfterChange.filter((m) => m.isDemo);
  const verifiedAvailableCount = verified.filter(
    (m) => m.availability === 'in_stock' || m.availability === 'low_stock',
  ).length;
  const verifiedOutOfStockCount = verified.filter(
    (m) => m.availability === 'out_of_stock',
  ).length;

  const logId = `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  try {
    const batch = writeBatch(db);
    const metaData: Record<string, unknown> = {
      totalRecords: params.allMedicinesAfterChange.length,
      verifiedAvailableCount,
      verifiedOutOfStockCount,
      demoCount: demo.length,
      lastUpdatedByEmail: email.slice(0, 160),
      updatedAt: serverTimestamp(),
    };
    if (params.markVerifiedStockTimestamp) {
      metaData.lastVerifiedStockUpdateAt = serverTimestamp();
    } else if (params.existingLastVerifiedIso) {
      metaData.lastVerifiedStockUpdateAt = Timestamp.fromDate(
        new Date(params.existingLastVerifiedIso),
      );
    } else {
      metaData.lastVerifiedStockUpdateAt = null;
    }

    batch.set(doc(db, 'inventoryMeta', 'primary'), metaData);
    batch.set(doc(db, 'stockUpdateLogs', logId), {
      adminUid: uid,
      adminEmail: email.slice(0, 160),
      updateType: params.updateType,
      recordsChanged: Math.max(0, params.recordsChanged),
      previousStockStatus: params.previousStockStatus.slice(0, 300),
      newStockStatus: params.newStockStatus.slice(0, 300),
      summary: params.summary.slice(0, 500),
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'inventoryMeta/primary');
  }
}

export async function upsertMedicine(
  input: Omit<Medicine, 'lastStockUpdatedAt' | 'updatedAt' | 'updatedByUid'>,
  existingMedicines: Medicine[],
  existingLastVerifiedIso?: string | null,
): Promise<Medicine> {
  const { uid } = requireAdminUid();
  const id = input.id ? sanitizeId(input.id) : `${sanitizeId(input.brandName)}-${Date.now().toString(36)}`;
  const prev = existingMedicines.find((m) => m.id === id);
  const path = `medicines/${id}`;

  try {
    await setDoc(doc(db, 'medicines', id), {
      brandName: input.brandName.trim().slice(0, 140),
      genericName: input.genericName.trim().slice(0, 200),
      category: input.category,
      manufacturer: input.manufacturer.trim().slice(0, 140),
      dosageForm: input.dosageForm.trim().slice(0, 80),
      packSize: input.packSize.trim().slice(0, 60),
      availability: input.availability,
      isDemo: Boolean(input.isDemo),
      notes: input.notes.trim().slice(0, 240),
      lastStockUpdatedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      updatedByUid: uid,
    });

    const saved: Medicine = {
      ...input,
      id,
      lastStockUpdatedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      updatedByUid: uid,
    };

    const nextList = prev
      ? existingMedicines.map((m) => (m.id === id ? saved : m))
      : [...existingMedicines.filter((m) => !(m.id.startsWith('demo-') && !m.updatedAt)), saved];

    await syncInventoryMetaAndLog({
      allMedicinesAfterChange: nextList,
      updateType: 'single_edit',
      recordsChanged: 1,
      previousStockStatus: prev ? `${prev.brandName}: ${prev.availability}` : 'New record',
      newStockStatus: `${saved.brandName}: ${saved.availability} (${saved.isDemo ? 'DEMO' : 'Verified'})`,
      summary: prev ? `Updated ${saved.brandName}` : `Added ${saved.brandName}`,
      markVerifiedStockTimestamp: !saved.isDemo,
      existingLastVerifiedIso,
    });

    return saved;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeMedicine(
  id: string,
  existingMedicines: Medicine[],
  existingLastVerifiedIso?: string | null,
): Promise<void> {
  const path = `medicines/${id}`;
  const target = existingMedicines.find((m) => m.id === id);
  try {
    await deleteDoc(doc(db, 'medicines', id));
    const nextList = existingMedicines.filter((m) => m.id !== id);
    await syncInventoryMetaAndLog({
      allMedicinesAfterChange: nextList,
      updateType: 'single_edit',
      recordsChanged: 1,
      previousStockStatus: target ? `${target.brandName}: ${target.availability}` : id,
      newStockStatus: 'Deleted',
      summary: `Removed ${target?.brandName || id} from directory`,
      markVerifiedStockTimestamp: Boolean(target && !target.isDemo),
      existingLastVerifiedIso,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function bulkImportMedicines(
  rows: Omit<Medicine, 'id' | 'lastStockUpdatedAt' | 'updatedAt' | 'updatedByUid'>[],
  existingMedicines: Medicine[],
  existingLastVerifiedIso?: string | null,
): Promise<void> {
  const { uid } = requireAdminUid();
  const hasVerified = rows.some((r) => !r.isDemo);
  const created: Medicine[] = [];

  try {
    // Firestore batch cap is 500 writes
    for (let i = 0; i < rows.length; i += 400) {
      const slice = rows.slice(i, i + 400);
      const batch = writeBatch(db);
      slice.forEach((row, idx) => {
        const id = `${sanitizeId(row.brandName)}-${Date.now().toString(36)}-${i + idx}`;
        batch.set(doc(db, 'medicines', id), {
          brandName: row.brandName.trim().slice(0, 140),
          genericName: row.genericName.trim().slice(0, 200),
          category: row.category,
          manufacturer: row.manufacturer.trim().slice(0, 140),
          dosageForm: row.dosageForm.trim().slice(0, 80),
          packSize: row.packSize.trim().slice(0, 60),
          availability: row.availability,
          isDemo: Boolean(row.isDemo),
          notes: row.notes.trim().slice(0, 240),
          lastStockUpdatedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          updatedByUid: uid,
        });
        created.push({
          ...row,
          id,
          lastStockUpdatedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          updatedByUid: uid,
        });
      });
      await batch.commit();
    }

    const baseList = existingMedicines.filter((m) => m.updatedAt !== null);
    await syncInventoryMetaAndLog({
      allMedicinesAfterChange: [...baseList, ...created],
      updateType: 'csv_import',
      recordsChanged: created.length,
      previousStockStatus: `${baseList.length} existing record(s)`,
      newStockStatus: `${created.length} row(s) imported (${hasVerified ? 'includes verified' : 'demo only'})`,
      summary: `Bulk CSV import added ${created.length} medicine record(s).`,
      markVerifiedStockTimestamp: hasVerified,
      existingLastVerifiedIso,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'medicines');
  }
}

export async function bulkUpdateStockStatus(
  updates: { id: string; prevStatus: AvailabilityStatus; newStatus: AvailabilityStatus; brandName: string }[],
  existingMedicines: Medicine[],
  updateType: StockUpdateType,
  summary: string,
  existingLastVerifiedIso?: string | null,
): Promise<void> {
  const { uid } = requireAdminUid();
  try {
    const batch = writeBatch(db);
    let includesVerified = false;
    updates.forEach((u) => {
      const med = existingMedicines.find((m) => m.id === u.id);
      if (med && !med.isDemo) includesVerified = true;
      batch.update(doc(db, 'medicines', u.id), {
        availability: u.newStatus,
        lastStockUpdatedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedByUid: uid,
      });
    });
    await batch.commit();

    const updatedMap = new Map(updates.map((u) => [u.id, u.newStatus]));
    const nextList = existingMedicines.map((m) =>
      updatedMap.has(m.id) ? { ...m, availability: updatedMap.get(m.id)! } : m,
    );

    const prevPreview = updates
      .slice(0, 3)
      .map((u) => `${u.brandName}: ${u.prevStatus}`)
      .join('; ');
    const newPreview = updates
      .slice(0, 3)
      .map((u) => `${u.brandName}: ${u.newStatus}`)
      .join('; ');

    await syncInventoryMetaAndLog({
      allMedicinesAfterChange: nextList,
      updateType,
      recordsChanged: updates.length,
      previousStockStatus: prevPreview || 'Multiple records',
      newStockStatus: newPreview || 'Updated',
      summary,
      markVerifiedStockTimestamp: includesVerified || updateType === 'weekly_verification',
      existingLastVerifiedIso,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'medicines');
  }
}

export async function seedDemoMedicinesToFirestore(existingLastVerifiedIso?: string | null): Promise<void> {
  const { uid } = requireAdminUid();
  try {
    const batch = writeBatch(db);
    DEMO_SAMPLE_MEDICINES.forEach((med) => {
      batch.set(doc(db, 'medicines', med.id), {
        brandName: med.brandName,
        genericName: med.genericName,
        category: med.category,
        manufacturer: med.manufacturer,
        dosageForm: med.dosageForm,
        packSize: med.packSize,
        availability: med.availability,
        isDemo: true,
        notes: med.notes,
        lastStockUpdatedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedByUid: uid,
      });
    });
    await batch.commit();

    await syncInventoryMetaAndLog({
      allMedicinesAfterChange: DEMO_SAMPLE_MEDICINES,
      updateType: 'demo_seed',
      recordsChanged: DEMO_SAMPLE_MEDICINES.length,
      previousStockStatus: '0 stored records',
      newStockStatus: `${DEMO_SAMPLE_MEDICINES.length} clearly flagged DEMO records`,
      summary: 'Seeded initial demonstration catalog entries for UI preview (not live store inventory).',
      markVerifiedStockTimestamp: false,
      existingLastVerifiedIso,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'medicines');
  }
}

export async function fetchAdminStockLogs(): Promise<StockUpdateLog[]> {
  const path = 'stockUpdateLogs';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        adminUid: data.adminUid || '',
        adminEmail: data.adminEmail || '',
        updateType: data.updateType || 'single_edit',
        recordsChanged: Number(data.recordsChanged) || 0,
        previousStockStatus: data.previousStockStatus || '',
        newStockStatus: data.newStockStatus || '',
        summary: data.summary || '',
        createdAt: tsToIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAdminBranches(): Promise<Branch[]> {
  const path = 'branches';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: data.name || '',
        area: data.area || '',
        address: data.address || '',
        licenceNumber: data.licenceNumber || '',
        verificationStatus: data.verificationStatus || 'pending_verification',
        notes: data.notes || '',
        isPublic: Boolean(data.isPublic),
        createdAt: tsToIso(data.createdAt),
        updatedAt: tsToIso(data.updatedAt),
        updatedByUid: data.updatedByUid || '',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveBranch(
  branch: Omit<Branch, 'id' | 'createdAt' | 'updatedAt' | 'updatedByUid'> & { id?: string },
): Promise<void> {
  const { uid } = requireAdminUid();
  const id = branch.id ? sanitizeId(branch.id) : `${sanitizeId(branch.name)}-${Date.now().toString(36)}`;
  const path = `branches/${id}`;
  try {
    const refDoc = doc(db, 'branches', id);
    const existsSnap = await getDoc(refDoc);
    if (existsSnap.exists()) {
      await setDoc(
        refDoc,
        {
          name: branch.name.trim().slice(0, 140),
          area: branch.area.trim().slice(0, 140),
          address: branch.address.trim().slice(0, 300),
          licenceNumber: branch.licenceNumber.trim().slice(0, 80),
          verificationStatus: branch.verificationStatus,
          notes: branch.notes.trim().slice(0, 400),
          isPublic: Boolean(branch.isPublic),
          updatedAt: serverTimestamp(),
          updatedByUid: uid,
        },
        { merge: true },
      );
    } else {
      await setDoc(refDoc, {
        name: branch.name.trim().slice(0, 140),
        area: branch.area.trim().slice(0, 140),
        address: branch.address.trim().slice(0, 300),
        licenceNumber: branch.licenceNumber.trim().slice(0, 80),
        verificationStatus: branch.verificationStatus,
        notes: branch.notes.trim().slice(0, 400),
        isPublic: Boolean(branch.isPublic),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedByUid: uid,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteBranch(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'branches', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `branches/${id}`);
  }
}

export async function submitContactInquiry(input: {
  senderName: string;
  senderContact: string;
  subject: string;
  message: string;
}): Promise<void> {
  const id = `inq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const path = `contactInquiries/${id}`;
  try {
    await setDoc(doc(db, 'contactInquiries', id), {
      senderName: input.senderName.trim().slice(0, 100),
      senderContact: input.senderContact.trim().slice(0, 120),
      subject: input.subject.trim().slice(0, 140),
      message: input.message.trim().slice(0, 1000),
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchContactInquiries(): Promise<ContactInquiry[]> {
  const path = 'contactInquiries';
  try {
    const snap = await getDocs(
      query(collection(db, path), orderBy('createdAt', 'desc'), limit(50)),
    );
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        senderName: data.senderName || '',
        senderContact: data.senderContact || '',
        subject: data.subject || '',
        message: data.message || '',
        status: data.status === 'reviewed' ? 'reviewed' : 'new',
        createdAt: tsToIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function markInquiryReviewed(id: string, status: 'new' | 'reviewed'): Promise<void> {
  try {
    await setDoc(doc(db, 'contactInquiries', id), { status }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `contactInquiries/${id}`);
  }
}

export async function removeInquiry(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'contactInquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `contactInquiries/${id}`);
  }
}

export async function uploadAdminAsset(file: File, folder: 'store' | 'pharmacist' | 'licence'): Promise<string> {
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('File must be smaller than 5 MB.');
  }
  const allowed =
    folder === 'licence'
      ? file.type.startsWith('image/') || file.type === 'application/pdf'
      : file.type.startsWith('image/');
  if (!allowed) {
    throw new Error(
      folder === 'licence'
        ? 'Upload an image or PDF document.'
        : 'Upload a valid JPG, PNG, or WebP image.',
    );
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  const storageRef = ref(storage, `public/${folder}/${Date.now()}-${safeName}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}
