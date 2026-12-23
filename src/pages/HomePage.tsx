import { useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { SearchOverlay } from '@/components/SearchOverlay';
import { Footer } from '@/components/Footer';
import { HeroSection } from '@/components/sections/HeroSection';
import { PharmacyInfoSection } from '@/components/sections/PharmacyInfoSection';
import { MedicineDirectorySection } from '@/components/sections/MedicineDirectorySection';
import { PharmacistSection } from '@/components/sections/PharmacistSection';
import { LicenceComplianceSection } from '@/components/sections/LicenceComplianceSection';
import { ContactLocationSection } from '@/components/sections/ContactLocationSection';
import { usePharmacy } from '@/context/PharmacyContext';

export function HomePage({
  onNotify,
}: {
  onNotify: (tone: 'success' | 'error', message: string) => void;
}) {
  const { config } = usePharmacy();

  useEffect(() => {
    document.title = `${config.businessName} – Digital Pharmacy & Stock Transparency, ${config.city}`;
  }, [config.businessName, config.city]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFCFB] text-[#12352B]">
      <Navbar />
      <SearchOverlay />
      <main className="flex-1">
        <HeroSection />
        <PharmacyInfoSection />
        <MedicineDirectorySection />
        <PharmacistSection />
        <LicenceComplianceSection />
        <ContactLocationSection onNotify={onNotify} />
      </main>
      <Footer />
    </div>
  );
}
