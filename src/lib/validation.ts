import { z } from 'zod';
import { MEDICINE_CATEGORIES } from '@/types/pharmacy';

export function isSafeHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/src/assets/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeId(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || `item-${Date.now()}`;
}

export const pharmacyConfigSchema = z.object({
  businessName: z.string().trim().min(2, 'Business name is required').max(120),
  businessType: z.string().trim().min(2, 'Business type is required').max(120),
  isRetailStandalone: z.boolean(),
  addressLine: z.string().trim().max(260),
  city: z.string().trim().max(80),
  state: z.string().trim().max(80),
  country: z.string().trim().max(80),
  pinCode: z
    .string()
    .trim()
    .max(12)
    .regex(/^[0-9]{0,10}$/, 'PIN code must contain digits only'),
  openingHours: z.string().trim().max(160),
  phone: z.string().trim().max(32),
  email: z.string().trim().max(160),
  googleMapsUrl: z
    .string()
    .trim()
    .max(500)
    .refine(isSafeHttpUrl, 'Must be a valid http(s) URL'),
  publicWebsiteUrl: z
    .string()
    .trim()
    .max(300)
    .refine(isSafeHttpUrl, 'Must be a valid http(s) URL'),
  provisionalRating: z.string().trim().max(20),
  provisionalReviewCount: z.number().min(0).max(1000000),
  aboutSummary: z.string().trim().max(1000),
  separateLocationNotice: z.string().trim().max(500),
  priceListPremisesNotice: z.string().trim().max(500),
  isBusinessNameVerified: z.boolean(),
  isAddressVerified: z.boolean(),
  isContactVerified: z.boolean(),
  isHoursVerified: z.boolean(),
});

export const pharmacistSchema = z.object({
  fullName: z.string().trim().max(140),
  registrationNumber: z.string().trim().max(80),
  qualification: z.string().trim().max(160),
  registrationCouncil: z.string().trim().max(160),
  appointmentStatus: z.enum(['pending_verification', 'active', 'vacant']),
  photoUrl: z
    .string()
    .trim()
    .max(600)
    .refine(isSafeHttpUrl, 'Photo URL must be a valid http(s) URL'),
  notes: z.string().trim().max(400),
  isVerified: z.boolean(),
});

export const licenceSchema = z.object({
  registeredName: z.string().trim().max(160),
  licenceNumbers: z.array(z.string().trim().min(1).max(80)).max(10),
  licenceHolderName: z.string().trim().max(160),
  licensedPremisesAddress: z.string().trim().max(320),
  issuingAuthority: z.string().trim().max(180),
  validUntil: z.string().trim().max(40),
  documentReferenceUrl: z
    .string()
    .trim()
    .max(600)
    .refine(isSafeHttpUrl, 'Document URL must be a valid http(s) URL'),
  documentReferenceLabel: z.string().trim().max(160),
  isPublicApproved: z.boolean(),
  isVerified: z.boolean(),
});

export const medicineSchema = z.object({
  brandName: z.string().trim().min(1, 'Brand name is required').max(140),
  genericName: z.string().trim().min(1, 'Generic name / salt is required').max(200),
  category: z.enum(MEDICINE_CATEGORIES as unknown as [string, ...string[]]),
  manufacturer: z.string().trim().max(140),
  dosageForm: z.string().trim().max(80),
  packSize: z.string().trim().max(60),
  availability: z.enum(['in_stock', 'low_stock', 'out_of_stock', 'pending_verification']),
  isDemo: z.boolean(),
  notes: z.string().trim().max(240),
});

export const branchSchema = z.object({
  name: z.string().trim().min(2, 'Premises name is required').max(140),
  area: z.string().trim().max(140),
  address: z.string().trim().max(300),
  licenceNumber: z.string().trim().max(80),
  verificationStatus: z.enum(['pending_verification', 'verified', 'separate_entity']),
  notes: z.string().trim().max(400),
  isPublic: z.boolean(),
});

export const contactInquirySchema = z.object({
  senderName: z.string().trim().min(2, 'Please enter your name').max(100),
  senderContact: z.string().trim().min(3, 'Enter a phone number or email').max(120),
  subject: z.string().trim().min(2, 'Please enter a subject').max(140),
  message: z.string().trim().min(5, 'Please write a short message').max(1000),
});

export function formatDisplayDate(iso: string | null | undefined, includeTime = false): string {
  if (!iso) return 'Not yet recorded';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Not yet recorded';
  const options: Intl.DateTimeFormatOptions = includeTime
    ? { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
    : { day: 'numeric', month: 'short', year: 'numeric' };
  return date.toLocaleString('en-IN', options);
}
