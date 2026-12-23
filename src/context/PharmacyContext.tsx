import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_INVENTORY_META,
  DEFAULT_LICENCE_RECORD,
  DEFAULT_PHARMACIST_PROFILE,
  DEFAULT_PHARMACY_CONFIG,
  DEMO_SAMPLE_MEDICINES,
} from '@/config/defaultPharmacy';
import { evaluateCompliance } from '@/lib/compliance';
import { fetchPublicPharmacyBundle } from '@/services/pharmacyService';
import {
  Branch,
  ComplianceSummary,
  InventoryMeta,
  LicenceRecord,
  Medicine,
  PharmacyConfig,
  PharmacistProfile,
} from '@/types/pharmacy';

interface PharmacyContextValue {
  config: PharmacyConfig;
  pharmacist: PharmacistProfile;
  licence: LicenceRecord;
  inventoryMeta: InventoryMeta;
  medicines: Medicine[];
  branches: Branch[];
  compliance: ComplianceSummary;
  resolvedPublicUrl: string;
  loading: boolean;
  hasFirestoreConfig: boolean;
  hasFirestoreMedicines: boolean;
  refresh: () => Promise<void>;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
}

const PharmacyContext = createContext<PharmacyContextValue | null>(null);

export function PharmacyProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<PharmacyConfig>(DEFAULT_PHARMACY_CONFIG);
  const [pharmacist, setPharmacist] = useState<PharmacistProfile>(DEFAULT_PHARMACIST_PROFILE);
  const [licence, setLicence] = useState<LicenceRecord>(DEFAULT_LICENCE_RECORD);
  const [inventoryMeta, setInventoryMeta] = useState<InventoryMeta>(DEFAULT_INVENTORY_META);
  const [medicines, setMedicines] = useState<Medicine[]>(DEMO_SAMPLE_MEDICINES);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasFirestoreConfig, setHasFirestoreConfig] = useState(false);
  const [hasFirestoreMedicines, setHasFirestoreMedicines] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const data = await fetchPublicPharmacyBundle();
      setConfig(data.config);
      setPharmacist(data.pharmacist);
      setLicence(data.licence);
      setInventoryMeta(data.inventoryMeta);
      setMedicines(data.medicines);
      setBranches(data.branches);
      setHasFirestoreConfig(data.hasFirestoreConfig);
      setHasFirestoreMedicines(data.hasFirestoreMedicines);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const resolvedPublicUrl = useMemo(() => {
    if (config.publicWebsiteUrl.trim()) return config.publicWebsiteUrl.trim();
    if (typeof window !== 'undefined') return window.location.origin;
    return '';
  }, [config.publicWebsiteUrl]);

  const compliance = useMemo(
    () =>
      evaluateCompliance({
        config,
        pharmacist,
        licence,
        inventoryMeta,
        medicines,
        resolvedPublicUrl,
      }),
    [config, pharmacist, licence, inventoryMeta, medicines, resolvedPublicUrl],
  );

  return (
    <PharmacyContext.Provider
      value={{
        config,
        pharmacist,
        licence,
        inventoryMeta,
        medicines,
        branches,
        compliance,
        resolvedPublicUrl,
        loading,
        hasFirestoreConfig,
        hasFirestoreMedicines,
        refresh,
        searchOpen,
        setSearchOpen,
      }}
    >
      {children}
    </PharmacyContext.Provider>
  );
}

export function usePharmacy(): PharmacyContextValue {
  const ctx = useContext(PharmacyContext);
  if (!ctx) throw new Error('usePharmacy must be used inside PharmacyProvider');
  return ctx;
}
