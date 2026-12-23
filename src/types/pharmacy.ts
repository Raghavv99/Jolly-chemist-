export type MedicineCategory =
  | 'General Medicines'
  | 'Cold & Flu'
  | 'First Aid'
  | 'Personal Care'
  | 'Healthcare Essentials';

export const MEDICINE_CATEGORIES: readonly MedicineCategory[] = [
  'General Medicines',
  'Cold & Flu',
  'First Aid',
  'Personal Care',
  'Healthcare Essentials',
] as const;

export type AvailabilityStatus =
  | 'in_stock'
  | 'low_stock'
  | 'out_of_stock'
  | 'pending_verification';

export type AppointmentStatus = 'pending_verification' | 'active' | 'vacant';

export type BranchVerificationStatus =
  | 'pending_verification'
  | 'verified'
  | 'separate_entity';

export type StockUpdateType =
  | 'single_edit'
  | 'bulk_update'
  | 'csv_import'
  | 'weekly_verification'
  | 'demo_seed';

export type ComplianceState = 'complete' | 'incomplete' | 'verification_required';

export interface PremisesPhoto {
  url: string;
  caption: string;
  isConceptPreview: boolean;
  isVerified: boolean;
}

export interface PharmacyConfig {
  businessName: string;
  businessType: string;
  isRetailStandalone: boolean;
  addressLine: string;
  city: string;
  state: string;
  country: string;
  pinCode: string;
  openingHours: string;
  phone: string;
  email: string;
  googleMapsUrl: string;
  publicWebsiteUrl: string;
  provisionalRating: string;
  provisionalReviewCount: number;
  aboutSummary: string;
  separateLocationNotice: string;
  priceListPremisesNotice: string;
  premisesPhotos: PremisesPhoto[];
  isBusinessNameVerified: boolean;
  isAddressVerified: boolean;
  isContactVerified: boolean;
  isHoursVerified: boolean;
  updatedAt: string | null;
  updatedByUid: string;
  updatedByEmail: string;
  isDefaultFallback?: boolean;
}

export interface PharmacistProfile {
  fullName: string;
  registrationNumber: string;
  qualification: string;
  registrationCouncil: string;
  appointmentStatus: AppointmentStatus;
  photoUrl: string;
  notes: string;
  isVerified: boolean;
  updatedAt: string | null;
  updatedByUid: string;
  isDefaultFallback?: boolean;
}

export interface LicenceRecord {
  registeredName: string;
  licenceNumbers: string[];
  licenceHolderName: string;
  licensedPremisesAddress: string;
  issuingAuthority: string;
  validUntil: string;
  documentReferenceUrl: string;
  documentReferenceLabel: string;
  isPublicApproved: boolean;
  isVerified: boolean;
  updatedAt: string | null;
  updatedByUid: string;
  isDefaultFallback?: boolean;
}

export interface Medicine {
  id: string;
  brandName: string;
  genericName: string;
  category: MedicineCategory;
  manufacturer: string;
  dosageForm: string;
  packSize: string;
  availability: AvailabilityStatus;
  isDemo: boolean;
  notes: string;
  lastStockUpdatedAt: string | null;
  updatedAt: string | null;
  updatedByUid: string;
}

export interface StockUpdateLog {
  id: string;
  adminUid: string;
  adminEmail: string;
  updateType: StockUpdateType;
  recordsChanged: number;
  previousStockStatus: string;
  newStockStatus: string;
  summary: string;
  createdAt: string | null;
}

export interface InventoryMeta {
  lastVerifiedStockUpdateAt: string | null;
  totalRecords: number;
  verifiedAvailableCount: number;
  verifiedOutOfStockCount: number;
  demoCount: number;
  lastUpdatedByEmail: string;
  updatedAt: string | null;
  isDefaultFallback?: boolean;
}

export interface Branch {
  id: string;
  name: string;
  area: string;
  address: string;
  licenceNumber: string;
  verificationStatus: BranchVerificationStatus;
  notes: string;
  isPublic: boolean;
  createdAt: string | null;
  updatedAt: string | null;
  updatedByUid: string;
}

export interface ContactInquiry {
  id: string;
  senderName: string;
  senderContact: string;
  subject: string;
  message: string;
  status: 'new' | 'reviewed';
  createdAt: string | null;
}

export interface ComplianceCheckItem {
  id: string;
  title: string;
  description: string;
  category: 'Pharmacy' | 'Licence' | 'Pharmacist' | 'Inventory' | 'Access & QR';
  state: ComplianceState;
  detail: string;
  adminTab: string;
}

export interface ComplianceSummary {
  items: ComplianceCheckItem[];
  completeCount: number;
  incompleteCount: number;
  verificationRequiredCount: number;
  overallState: ComplianceState;
  weeklyUpdateOverdue: boolean;
  daysSinceLastVerifiedStockUpdate: number | null;
}
