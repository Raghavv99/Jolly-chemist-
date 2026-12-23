import {
  ComplianceCheckItem,
  ComplianceState,
  ComplianceSummary,
  InventoryMeta,
  LicenceRecord,
  Medicine,
  PharmacyConfig,
  PharmacistProfile,
} from '@/types/pharmacy';

export function evaluateCompliance(params: {
  config: PharmacyConfig;
  pharmacist: PharmacistProfile;
  licence: LicenceRecord;
  inventoryMeta: InventoryMeta;
  medicines: Medicine[];
  resolvedPublicUrl: string;
}): ComplianceSummary {
  const { config, pharmacist, licence, inventoryMeta, medicines, resolvedPublicUrl } = params;

  const verifiedMedicines = medicines.filter((m) => !m.isDemo);
  const lastVerifiedIso = inventoryMeta.lastVerifiedStockUpdateAt;
  let daysSinceLastVerifiedStockUpdate: number | null = null;
  let weeklyUpdateOverdue = true;

  if (lastVerifiedIso) {
    const dt = new Date(lastVerifiedIso).getTime();
    if (!Number.isNaN(dt)) {
      daysSinceLastVerifiedStockUpdate = Math.floor(
        (Date.now() - dt) / (1000 * 60 * 60 * 24),
      );
      weeklyUpdateOverdue = daysSinceLastVerifiedStockUpdate > 7;
    }
  }

  const hasLicenceNumbers =
    licence.licenceNumbers.length > 0 && licence.licenceNumbers.some((n) => n.trim().length > 0);
  const hasLicenceHolder = licence.licenceHolderName.trim().length > 0;
  const hasLicensedAddress = licence.licensedPremisesAddress.trim().length > 0;
  const hasPharmacyAddress = config.addressLine.trim().length > 0 && config.pinCode.trim().length > 0;
  const hasPharmacistIdentity =
    pharmacist.fullName.trim().length > 0 && pharmacist.registrationNumber.trim().length > 0;
  const hasPharmacistPhoto = pharmacist.photoUrl.trim().length > 0;
  const hasConfiguredWebsiteUrl = Boolean(config.publicWebsiteUrl.trim() || resolvedPublicUrl.trim());
  const isCustomProductionUrl = Boolean(config.publicWebsiteUrl.trim());

  const items: ComplianceCheckItem[] = [
    {
      id: 'registered-name',
      title: 'Registered pharmacy name',
      description: 'Public display of the exact legal/registered pharmacy name.',
      category: 'Pharmacy',
      state:
        config.businessName.trim().length > 0 && config.isBusinessNameVerified
          ? 'complete'
          : 'verification_required',
      detail: config.isBusinessNameVerified
        ? `${config.businessName} (marked verified by admin)`
        : `${config.businessName || 'Missing'} — awaiting formal verification against Drug Licence`,
      adminTab: 'pharmacy',
    },
    {
      id: 'licence-numbers',
      title: 'Drug licence number(s)',
      description: 'Applicable retail drug licence numbers (e.g., Form 20/21).',
      category: 'Licence',
      state: !hasLicenceNumbers
        ? 'incomplete'
        : licence.isVerified
          ? 'complete'
          : 'verification_required',
      detail: hasLicenceNumbers
        ? `${licence.licenceNumbers.length} record(s) entered${licence.isVerified ? ' (verified)' : ' — verification required'}`
        : 'Missing drug licence number(s). Do not publish fictional numbers.',
      adminTab: 'licence',
    },
    {
      id: 'licence-holder',
      title: 'Licence holder’s name',
      description: 'Name of proprietor, firm, or authorized licence holder.',
      category: 'Licence',
      state: !hasLicenceHolder
        ? 'incomplete'
        : licence.isVerified
          ? 'complete'
          : 'verification_required',
      detail: hasLicenceHolder
        ? `${licence.licenceHolderName}${licence.isVerified ? ' (verified)' : ' — pending verification'}`
        : 'Missing licence holder name.',
      adminTab: 'licence',
    },
    {
      id: 'licensed-premises-address',
      title: 'Licensed premises address',
      description: 'Exact address matching the granted drug licence (do not merge separate listings).',
      category: 'Licence',
      state:
        !hasLicensedAddress && !hasPharmacyAddress
          ? 'incomplete'
          : hasLicensedAddress && licence.isVerified && config.isAddressVerified
            ? 'complete'
            : 'verification_required',
      detail: hasLicensedAddress
        ? `${licence.licensedPremisesAddress}${licence.isVerified ? ' (verified)' : ' — verification required'}`
        : `Using provisional address (${config.addressLine}, ${config.city}). Confirm exact licensed premises address.`,
      adminTab: 'licence',
    },
    {
      id: 'pharmacist-identity',
      title: 'Appointed pharmacist name & registration number',
      description: 'Registered pharmacist details appointed for the licensed premises.',
      category: 'Pharmacist',
      state: !hasPharmacistIdentity
        ? 'incomplete'
        : pharmacist.isVerified && pharmacist.appointmentStatus === 'active'
          ? 'complete'
          : 'verification_required',
      detail: hasPharmacistIdentity
        ? `${pharmacist.fullName} · Reg: ${pharmacist.registrationNumber}${pharmacist.isVerified ? ' (verified)' : ' — verification required'}`
        : 'Pharmacist information pending verification.',
      adminTab: 'pharmacist',
    },
    {
      id: 'pharmacist-photo',
      title: 'Registered pharmacist photograph',
      description: 'Approved portrait photograph of the appointed pharmacist.',
      category: 'Pharmacist',
      state: !hasPharmacistPhoto
        ? 'incomplete'
        : pharmacist.isVerified
          ? 'complete'
          : 'verification_required',
      detail: hasPharmacistPhoto
        ? pharmacist.isVerified
          ? 'Photograph uploaded and marked verified.'
          : 'Photograph uploaded — awaiting admin verification.'
        : 'Missing pharmacist photograph. Placeholder shown publicly.',
      adminTab: 'pharmacist',
    },
    {
      id: 'verified-stock-records',
      title: 'Verified medicine stock records',
      description: 'Non-demo store inventory records available for public search.',
      category: 'Inventory',
      state: verifiedMedicines.length === 0 ? 'incomplete' : 'complete',
      detail:
        verifiedMedicines.length === 0
          ? 'No verified store inventory published yet. Only clearly marked DEMO entries are visible.'
          : `${verifiedMedicines.length} verified inventory record(s) published.`,
      adminTab: 'medicines',
    },
    {
      id: 'weekly-stock-update',
      title: 'Weekly stock update cadence (7 days)',
      description: 'Verified stock directory must be reviewed and logged weekly with timestamp.',
      category: 'Inventory',
      state:
        !lastVerifiedIso || verifiedMedicines.length === 0
          ? 'incomplete'
          : weeklyUpdateOverdue
            ? 'verification_required'
            : 'complete',
      detail:
        lastVerifiedIso && daysSinceLastVerifiedStockUpdate !== null
          ? weeklyUpdateOverdue
            ? `Overdue: last verified update was ${daysSinceLastVerifiedStockUpdate} day(s) ago.`
            : `Updated ${daysSinceLastVerifiedStockUpdate} day(s) ago.`
          : 'Weekly verified stock update has not been completed yet.',
      adminTab: 'weekly',
    },
    {
      id: 'public-url-qr',
      title: 'Public website URL & counter QR code',
      description: 'Login-free URL encoded into a printable counter QR poster.',
      category: 'Access & QR',
      state: !hasConfiguredWebsiteUrl
        ? 'incomplete'
        : isCustomProductionUrl
          ? 'complete'
          : 'verification_required',
      detail: isCustomProductionUrl
        ? `Configured URL: ${config.publicWebsiteUrl}`
        : `Using current preview URL (${resolvedPublicUrl || 'not set'}). Set final custom domain before printing counter poster.`,
      adminTab: 'qr',
    },
    {
      id: 'premises-price-list',
      title: 'Premises price list display (physical counter)',
      description: 'Manufacturer/importer-provided price list must be displayed prominently inside the pharmacy.',
      category: 'Pharmacy',
      state: 'verification_required',
      detail:
        'Manual physical verification required at the counter. Digital disclosure notes that standalone retail pharmacy rules differ from hospital PTR/PTC rules.',
      adminTab: 'pharmacy',
    },
  ];

  const completeCount = items.filter((i) => i.state === 'complete').length;
  const incompleteCount = items.filter((i) => i.state === 'incomplete').length;
  const verificationRequiredCount = items.filter((i) => i.state === 'verification_required').length;

  let overallState: ComplianceState = 'verification_required';
  if (incompleteCount > 0) {
    overallState = 'incomplete';
  } else if (verificationRequiredCount === 0) {
    overallState = 'complete';
  }

  return {
    items,
    completeCount,
    incompleteCount,
    verificationRequiredCount,
    overallState,
    weeklyUpdateOverdue,
    daysSinceLastVerifiedStockUpdate,
  };
}
