import { useState } from 'react';
import { ExternalLink, Info } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { VerificationText } from '@/components/StatusLabel';
import { usePharmacy } from '@/context/PharmacyContext';
import { isSafeHttpUrl } from '@/lib/validation';

export function PharmacyInfoSection() {
  const { config, branches } = usePharmacy();
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const safeMapUrl = isSafeHttpUrl(config.googleMapsUrl) ? config.googleMapsUrl : '#';

  const details = [
    {
      label: 'Pharmacy name',
      value: config.businessName,
      verified: config.isBusinessNameVerified,
      note: config.isBusinessNameVerified ? undefined : 'Provisional name',
    },
    {
      label: 'Pharmacy type',
      value: config.businessType,
      verified: config.isRetailStandalone,
      note: config.isRetailStandalone ? 'Standalone retail premises' : 'Review applicability',
    },
    {
      label: 'Premises address',
      value: `${config.addressLine}, ${config.city}, ${config.state} ${config.pinCode}, ${config.country}`,
      verified: config.isAddressVerified,
      note: config.isAddressVerified ? undefined : 'DEMO · Provisional address',
    },
    {
      label: 'Opening hours',
      value: config.openingHours,
      verified: config.isHoursVerified,
      note: config.isHoursVerified ? undefined : 'DEMO · Provisional hours',
    },
    {
      label: 'Contact details',
      value:
        config.phone && config.isContactVerified
          ? config.phone
          : 'Unverified phone numbers are intentionally withheld.',
      verified: Boolean(config.phone && config.isContactVerified),
      note: config.phone && config.isContactVerified ? undefined : 'Pending verification',
    },
    {
      label: 'Directory rating (provisional)',
      value: `${config.provisionalRating} (${config.provisionalReviewCount} reviews)`,
      verified: false,
      note: 'DEMO · Provisional — not in SEO schema',
    },
  ];

  return (
    <section id="about" className="py-20 md:py-24 bg-white border-b border-[#DCE7E2]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold text-[#0D7A5C] tracking-wide mb-2.5">
            01. Pharmacy Information
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-[#043927] tracking-tight text-balance">
            Transparent store profile built for public clarity
          </h2>
          <p className="mt-4 text-base text-[#45665B] leading-relaxed">
            {config.aboutSummary}
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Structured details list with clean hairline dividers */}
          <Reveal className="lg:col-span-6" delay={0.08}>
            <div className="divide-y divide-[#DCE7E2] border-y border-[#DCE7E2]">
              {details.map((row) => (
                <div
                  key={row.label}
                  className="py-4.5 flex flex-col sm:flex-row sm:items-start justify-between gap-2"
                >
                  <div className="min-w-0 pr-4">
                    <p className="text-xs text-[#648077] mb-1">{row.label}</p>
                    <p className="text-sm sm:text-[15px] font-medium text-[#12352B] leading-snug">
                      {row.value}
                    </p>
                  </div>
                  <div className="shrink-0 sm:pt-4">
                    <VerificationText verified={row.verified} label={row.note} />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <a
                href={safeMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#064E3B] hover:text-[#0D7A5C] transition-colors"
              >
                Open location search in Google Maps
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
            </div>

            {/* Separate listing notice — no thick left accent border */}
            <div className="mt-8 p-5 rounded-2xl bg-[#F2F7F4] border border-[#DCE7E2] flex items-start gap-3">
              <Info className="w-5 h-5 text-[#064E3B] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-[#12352B]">
                  Separate directory listing notice
                </h3>
                <p className="text-xs sm:text-sm text-[#45665B] leading-relaxed mt-1">
                  {config.separateLocationNotice}
                </p>
              </div>
            </div>

            {branches.length > 0 && (
              <div className="mt-6 space-y-3">
                <h3 className="text-xs font-semibold text-[#648077]">
                  Separately tracked premises records
                </h3>
                {branches.map((b) => (
                  <div
                    key={b.id}
                    className="p-4 rounded-xl border border-[#DCE7E2] bg-[#FAFCFB] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#12352B]">{b.name}</p>
                      <p className="text-xs text-[#45665B]">{b.area} {b.address && `· ${b.address}`}</p>
                    </div>
                    <VerificationText
                      verified={b.verificationStatus === 'verified'}
                      label={
                        b.verificationStatus === 'separate_entity'
                          ? 'Separate entity'
                          : b.verificationStatus === 'verified'
                            ? 'Verified licence'
                            : 'Pending verification'
                      }
                    />
                  </div>
                ))}
              </div>
            )}
          </Reveal>

          {/* Store photography / prototype concept visuals */}
          <Reveal className="lg:col-span-6 space-y-5" delay={0.14}>
            <div className="grid grid-cols-1 gap-5">
              {config.premisesPhotos.slice(0, 2).map((photo, idx) => (
                <figure
                  key={`${photo.url}-${idx}`}
                  className="rounded-2xl overflow-hidden border border-[#DCE7E2] bg-[#FAFCFB]"
                >
                  <div className="aspect-[16/10] w-full bg-[#F2F7F4] overflow-hidden">
                    {!failedImages[idx] ? (
                      <img
                        src={photo.url}
                        alt={photo.caption}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [idx]: true }))
                        }
                        className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-6 text-center text-sm text-[#45665B]">
                        Premises photograph pending upload
                      </div>
                    )}
                  </div>
                  <figcaption className="px-4 py-3 text-xs text-[#45665B] flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white border-t border-[#DCE7E2]">
                    <span>{photo.caption}</span>
                    <span className="shrink-0 font-medium text-[#92400E]">
                      {photo.isVerified
                        ? 'Verified photo'
                        : photo.isConceptPreview
                          ? 'DEMO · Concept preview'
                          : 'Pending verification'}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
