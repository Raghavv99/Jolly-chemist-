import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, MapPin, Search } from 'lucide-react';
import { HERO_MEDIA_URL } from '@/config/defaultPharmacy';
import { usePharmacy } from '@/context/PharmacyContext';
import { LUXURY_EASE } from '@/components/Reveal';
import { formatDisplayDate } from '@/lib/validation';

export function HeroSection() {
  const { config, inventoryMeta, licence, pharmacist } = usePharmacy();
  const [imgFailed, setImgFailed] = useState(false);

  const verifiedStockDate = inventoryMeta.lastVerifiedStockUpdateAt
    ? formatDisplayDate(inventoryMeta.lastVerifiedStockUpdateAt)
    : 'Pending verification';

  return (
    <section id="home" className="relative overflow-hidden bg-[#FAFCFB] border-b border-[#DCE7E2]">
      {/* Subtle layered botanical gradient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(13,122,92,0.08),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(209,250,229,0.45),transparent_50%)]"
      />

      {/* Subtle floating abstract geometric forms (compositor-only transforms) */}
      <motion.div
        aria-hidden="true"
        animate={{ y: [0, -14, 0], rotate: [0, 3, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none hidden lg:block absolute top-14 right-[44%] w-24 h-24 rounded-full border border-[#0D7A5C]/15 bg-[#ECFDF5]/40"
      />
      <motion.div
        aria-hidden="true"
        animate={{ y: [0, 12, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className="pointer-events-none hidden lg:block absolute bottom-28 left-[38%] w-16 h-16 rounded-2xl border border-[#064E3B]/10 bg-white/50 rotate-12"
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 pt-12 pb-12 md:pt-16 md:pb-16 lg:pt-20 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left column: Headline, supporting text, CTAs */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: LUXURY_EASE }}
              className="text-xs sm:text-sm font-medium text-[#0D7A5C] tracking-wide mb-4"
            >
              {config.businessType} <span aria-hidden="true" className="mx-1.5 text-[#9BC0B0]">·</span> {config.city}, {config.state}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.06, ease: LUXURY_EASE }}
              className="font-display font-bold text-[#043927] tracking-tight text-balance leading-[1.08]"
              style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.75rem)' }}
            >
              Your Trusted Healthcare &amp; Pharmacy Partner
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.14, ease: LUXURY_EASE }}
              className="mt-5 text-base sm:text-lg text-[#45665B] leading-relaxed max-w-xl"
            >
              Making essential healthcare information and medicine availability accessible with transparency and care.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.22, ease: LUXURY_EASE }}
              className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5"
            >
              <a
                href="#medicines"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#064E3B] text-white text-sm font-semibold hover:bg-[#043927] active:scale-[0.98] transition-all shadow-[0_8px_24px_rgba(6,78,59,0.18)] whitespace-nowrap"
              >
                <Search className="w-4 h-4 shrink-0" />
                Explore Medicines
              </a>
              <a
                href="#about"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#064E3B] text-sm font-semibold border border-[#DCE7E2] hover:border-[#0D7A5C] hover:bg-[#F2F7F4] active:scale-[0.98] transition-all whitespace-nowrap"
              >
                View Pharmacy Details
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-6 text-xs text-[#648077] flex items-start gap-2 max-w-lg leading-relaxed"
            >
              <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#0D7A5C]" />
              <span>
                Provisional premises: {config.addressLine}, {config.city} {config.pinCode}.{' '}
                {!config.isAddressVerified && 'Prototype preview — details marked DEMO until verified.'}
              </span>
            </motion.p>
          </div>

          {/* Right column: Minimalist luxury architectural still life */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, delay: 0.1, ease: LUXURY_EASE }}
            className="lg:col-span-6 relative min-h-[280px] sm:min-h-[380px] lg:min-h-[440px]"
          >
            <div className="relative h-full w-full rounded-3xl overflow-hidden border border-[#DCE7E2] bg-gradient-to-br from-[#ECFDF5] via-[#F2F7F4] to-[#D1FAE5]/60 shadow-[0_24px_60px_rgba(6,78,59,0.08)]">
              {!imgFailed ? (
                <img
                  src={HERO_MEDIA_URL}
                  alt="Minimalist white ceramic apothecary forms and fluted emerald glass vessels in soft daylight"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover object-center lg:h-full"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-10">
                  <div className="text-center">
                    <p className="font-display text-2xl font-bold text-[#064E3B]">{config.businessName}</p>
                    <p className="text-sm text-[#45665B] mt-2">Digital Pharmacy Transparency Portal</p>
                  </div>
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#043927]/25 via-transparent to-transparent pointer-events-none"
              />
            </div>
          </motion.div>
        </div>

        {/* Full-width 4-column disclosure summary strip below the hero split */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.34, ease: LUXURY_EASE }}
          className="mt-10 md:mt-14 pt-7 border-t border-[#DCE7E2] grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6"
        >
          <div>
            <p className="text-xs text-[#648077]">Opening hours (provisional)</p>
            <p className="mt-1.5 text-sm font-semibold text-[#12352B]">
              {config.openingHours}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#648077]">Last verified stock update</p>
            <p className="mt-1.5 text-sm font-semibold text-[#12352B] font-mono tabular-nums">
              {verifiedStockDate}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#648077]">Pharmacist disclosure</p>
            <p className="mt-1.5 text-sm font-semibold text-[#12352B]">
              {pharmacist.isVerified && pharmacist.fullName
                ? pharmacist.fullName
                : 'Pending verification'}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#648077]">Drug licence record</p>
            <p className="mt-1.5 text-sm font-semibold text-[#12352B] font-mono tabular-nums">
              {licence.isVerified && licence.licenceNumbers.length > 0
                ? licence.licenceNumbers[0]
                : 'Pending verification'}
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
