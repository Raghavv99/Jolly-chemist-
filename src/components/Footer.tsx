import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/BrandLogo';
import { usePharmacy } from '@/context/PharmacyContext';
import { formatDisplayDate } from '@/lib/validation';

export function Footer() {
  const { config, licence, inventoryMeta } = usePharmacy();
  const lastUpdated = config.updatedAt || inventoryMeta.lastVerifiedStockUpdateAt || inventoryMeta.updatedAt;

  return (
    <footer className="bg-[#042F24] text-[#ECFDF5] border-t border-[#064E3B]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3 mb-4">
              <BrandLogo className="w-8 h-8" inverted />
              <span className="font-display text-xl font-bold tracking-tight text-white">
                {config.businessName}
              </span>
            </div>
            <p className="text-sm text-[#CBE3D8] leading-relaxed max-w-md">
              {config.businessType} · {config.city}, {config.state} {config.pinCode}, {config.country}.
              Publicly accessible healthcare disclosure and medicine availability portal requiring no customer login.
            </p>
            <p className="text-xs text-[#9BC0B0] mt-4 leading-relaxed max-w-md">
              Prototype disclosure notice: Unverified fields are explicitly marked DEMO or pending verification.
              This website does not provide medical diagnosis, dosage recommendations, or online medicine sales.
            </p>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold text-white tracking-wide mb-4">Navigation</h3>
            <ul className="space-y-2.5 text-sm text-[#CBE3D8]">
              <li><a href="/#about" className="hover:text-white transition-colors">About Us</a></li>
              <li><a href="/#medicines" className="hover:text-white transition-colors">Medicine Directory</a></li>
              <li><a href="/#pharmacist" className="hover:text-white transition-colors">Pharmacist</a></li>
              <li><a href="/#licence" className="hover:text-white transition-colors">Licence &amp; Compliance</a></li>
              <li><a href="/#contact" className="hover:text-white transition-colors">Contact &amp; Location</a></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-white tracking-wide mb-4">Pharmacy &amp; Licence</h3>
            <ul className="space-y-2.5 text-sm text-[#CBE3D8]">
              <li>
                <span className="text-[#9BC0B0]">Premises: </span>
                {config.addressLine || 'Pending verification'}, {config.city}
              </li>
              <li>
                <span className="text-[#9BC0B0]">Hours: </span>
                {config.openingHours}
                {!config.isHoursVerified && ' (DEMO)'}
              </li>
              <li>
                <span className="text-[#9BC0B0]">Phone: </span>
                {config.phone && config.isContactVerified ? config.phone : 'Pending verification'}
              </li>
              <li>
                <span className="text-[#9BC0B0]">Drug Licence: </span>
                {licence.licenceNumbers.length > 0 && licence.isVerified
                  ? licence.licenceNumbers.join(', ')
                  : 'Pending verification'}
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold text-white tracking-wide mb-4">Legal &amp; Admin</h3>
            <ul className="space-y-2.5 text-sm text-[#CBE3D8]">
              <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Terms &amp; Conditions</Link></li>
              <li><Link to="/disclaimer" className="hover:text-white transition-colors">Medicine Disclaimer</Link></li>
              <li className="pt-2">
                <Link to="/admin" className="text-[#6EE7B7] hover:text-white font-medium transition-colors">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#9BC0B0]">
          <p>
            © {new Date().getFullYear()} {config.businessName}, {config.city}. Separate from any similarly named Station Road / Railway Bazar listing.
          </p>
          <p className="font-mono tabular-nums">
            Last updated: {lastUpdated ? formatDisplayDate(lastUpdated) : 'Prototype initial build'}
          </p>
        </div>
      </div>
    </footer>
  );
}
