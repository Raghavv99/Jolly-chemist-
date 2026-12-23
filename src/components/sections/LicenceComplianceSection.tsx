import { useEffect, useState } from 'react';
import { FileCheck2, FileWarning, QrCode, ShieldCheck, ExternalLink, Download } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { ComplianceText } from '@/components/StatusLabel';
import { usePharmacy } from '@/context/PharmacyContext';
import { generateBrandedQrDataUrl } from '@/lib/qrcode';
import { formatDisplayDate, isSafeHttpUrl } from '@/lib/validation';

export function LicenceComplianceSection() {
  const { config, licence, compliance, resolvedPublicUrl } = usePharmacy();
  const [qrPreview, setQrPreview] = useState<string>('');

  useEffect(() => {
    let active = true;
    if (!resolvedPublicUrl) return;
    generateBrandedQrDataUrl({
      targetUrl: resolvedPublicUrl,
      pharmacyName: config.businessName,
      locationLine: `${config.city}, ${config.state} ${config.pinCode}`,
      isProvisional: !config.publicWebsiteUrl.trim(),
    })
      .then((url) => {
        if (active) setQrPreview(url);
      })
      .catch(() => {
        if (active) setQrPreview('');
      });
    return () => {
      active = false;
    };
  }, [resolvedPublicUrl, config.businessName, config.city, config.state, config.pinCode, config.publicWebsiteUrl]);

  const rows = [
    {
      label: 'Registered pharmacy name',
      value: licence.registeredName || config.businessName,
      state: config.isBusinessNameVerified && licence.isVerified ? 'complete' : 'verification_required',
    },
    {
      label: 'Drug licence number(s)',
      value:
        licence.licenceNumbers.length > 0 && licence.isVerified
          ? licence.licenceNumbers.join(' · ')
          : 'Not yet verified — withheld until confirmed',
      state:
        licence.licenceNumbers.length === 0
          ? 'incomplete'
          : licence.isVerified
            ? 'complete'
            : 'verification_required',
      mono: true,
    },
    {
      label: 'Licence holder’s name',
      value:
        licence.licenceHolderName && licence.isVerified
          ? licence.licenceHolderName
          : 'Pending verification',
      state: !licence.licenceHolderName
        ? 'incomplete'
        : licence.isVerified
          ? 'complete'
          : 'verification_required',
    },
    {
      label: 'Licensed premises address',
      value:
        licence.licensedPremisesAddress && licence.isVerified
          ? licence.licensedPremisesAddress
          : `${config.addressLine}, ${config.city} ${config.pinCode} (provisional — pending licence match)`,
      state:
        licence.licensedPremisesAddress && licence.isVerified
          ? 'complete'
          : 'verification_required',
    },
    {
      label: 'Issuing authority',
      value: licence.issuingAuthority || 'Food Safety & Drug Administration (FSDA), Uttar Pradesh',
      state: licence.isVerified ? 'complete' : 'verification_required',
    },
    {
      label: 'Licence validity / renewal',
      value: licence.validUntil ? formatDisplayDate(licence.validUntil) : 'Pending verification',
      state: !licence.validUntil
        ? 'incomplete'
        : licence.isVerified
          ? 'complete'
          : 'verification_required',
      mono: true,
    },
  ] as const;

  const hasApprovedDoc =
    licence.isPublicApproved &&
    licence.documentReferenceUrl.trim() &&
    isSafeHttpUrl(licence.documentReferenceUrl);

  return (
    <section id="licence" className="py-20 md:py-24 bg-[#FAFCFB] border-b border-[#DCE7E2]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal className="max-w-3xl">
          <p className="text-xs font-semibold text-[#0D7A5C] tracking-wide mb-2.5">
            04. Drug Licence &amp; Compliance
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-[#043927] tracking-tight text-balance">
            Regulatory disclosures in one publicly accessible registry
          </h2>
          <p className="mt-4 text-base text-[#45665B] leading-relaxed">
            Structured to satisfy Uttar Pradesh FSDA public transparency directions effective November 1, 2026. Fictional or unverified licence numbers are never displayed.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Licence Disclosure Table */}
          <Reveal className="lg:col-span-8 space-y-6" delay={0.08}>
            <div className="bg-white border border-[#DCE7E2] rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-[#DCE7E2] bg-[#F2F7F4]/60 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-[#064E3B]" />
                  <h3 className="text-sm font-semibold text-[#12352B]">
                    Public Disclosure Registry
                  </h3>
                </div>
                <ComplianceText state={compliance.overallState} />
              </div>

              <div className="divide-y divide-[#EEF3F0]">
                {rows.map((row) => (
                  <div
                    key={row.label}
                    className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="min-w-0 pr-4">
                      <p className="text-xs text-[#648077]">{row.label}</p>
                      <p
                        className={`text-sm font-medium text-[#12352B] mt-0.5 leading-snug ${
                          'mono' in row && row.mono ? 'font-mono tabular-nums' : ''
                        }`}
                      >
                        {row.value}
                      </p>
                    </div>
                    <div className="shrink-0">
                      <ComplianceText state={row.state} />
                    </div>
                  </div>
                ))}

                <div className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#648077]">Public licence document reference</p>
                    {hasApprovedDoc ? (
                      <a
                        href={licence.documentReferenceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#064E3B] hover:underline mt-0.5"
                      >
                        <FileCheck2 className="w-4 h-4 shrink-0" />
                        {licence.documentReferenceLabel || 'View approved licence reference'}
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    ) : (
                      <p className="text-sm text-[#45665B] mt-0.5 inline-flex items-center gap-1.5">
                        <FileWarning className="w-4 h-4 text-[#92400E] shrink-0" />
                        No public licence document uploaded or approved for display yet.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Retail vs Hospital PTR/PTC clarification */}
            <div className="p-6 rounded-2xl bg-white border border-[#DCE7E2]">
              <h3 className="text-sm font-semibold text-[#12352B] mb-2">
                Retail Pharmacy Disclosure Scope &amp; Premises Price List
              </h3>
              <p className="text-sm text-[#45665B] leading-relaxed">
                {config.priceListPremisesNotice}
              </p>
              <div className="mt-4 pt-4 border-t border-[#EEF3F0] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <p className="text-[#648077]">Checks complete</p>
                  <p className="text-lg font-bold text-[#065F46] font-mono tabular-nums mt-0.5">
                    {compliance.completeCount}
                  </p>
                </div>
                <div>
                  <p className="text-[#648077]">Verification required</p>
                  <p className="text-lg font-bold text-[#92400E] font-mono tabular-nums mt-0.5">
                    {compliance.verificationRequiredCount}
                  </p>
                </div>
                <div>
                  <p className="text-[#648077]">Incomplete items</p>
                  <p className="text-lg font-bold text-[#991B1B] font-mono tabular-nums mt-0.5">
                    {compliance.incompleteCount}
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Public QR Code Card */}
          <Reveal className="lg:col-span-4" delay={0.14}>
            <div className="bg-white border border-[#DCE7E2] rounded-2xl p-6 text-center">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#064E3B] mb-3">
                <QrCode className="w-4 h-4" />
                <span>Counter QR Access</span>
              </div>
              <p className="text-sm font-semibold text-[#12352B]">
                Scan to View Pharmacy Information
              </p>
              <p className="text-xs text-[#648077] mt-1 mb-5">
                Direct login-free link for Android &amp; iPhone visitors.
              </p>

              <div className="rounded-xl overflow-hidden border border-[#DCE7E2] bg-[#FAFCFB] aspect-[1080/1360] max-w-[260px] mx-auto flex items-center justify-center">
                {qrPreview ? (
                  <img
                    src={qrPreview}
                    alt={`QR code linking to ${resolvedPublicUrl}`}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <p className="text-xs text-[#648077] p-4">Generating QR preview...</p>
                )}
              </div>

              <p className="mt-4 text-[11px] font-mono text-[#648077] break-all">
                {resolvedPublicUrl}
              </p>

              {qrPreview && (
                <a
                  href={qrPreview}
                  download={`${config.businessName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-qr.png`}
                  className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#DCE7E2] text-xs font-semibold text-[#064E3B] hover:bg-[#ECFDF5] transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PNG preview
                </a>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
