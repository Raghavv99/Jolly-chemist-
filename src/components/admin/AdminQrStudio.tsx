import { useEffect, useState } from 'react';
import { AlertTriangle, Download, FileDown, RefreshCw, Save } from 'lucide-react';
import { usePharmacy } from '@/context/PharmacyContext';
import { downloadQrPosterPdf, generateBrandedQrDataUrl } from '@/lib/qrcode';
import { isSafeHttpUrl } from '@/lib/validation';
import { savePharmacyConfig } from '@/services/pharmacyService';

export function AdminQrStudio({
  onNotify,
  onChanged,
}: {
  onNotify: (tone: 'success' | 'error', message: string) => void;
  onChanged: () => Promise<void>;
}) {
  const { config, resolvedPublicUrl } = usePharmacy();
  const [urlInput, setUrlInput] = useState(config.publicWebsiteUrl || resolvedPublicUrl);
  const [previewDataUrl, setPreviewDataUrl] = useState('');
  const [generating, setGenerating] = useState(false);
  const [savingUrl, setSavingUrl] = useState(false);

  const isCustomProductionUrl = Boolean(config.publicWebsiteUrl.trim());
  const effectiveUrl = urlInput.trim() || resolvedPublicUrl;

  const rebuild = async (target: string) => {
    if (!target || !isSafeHttpUrl(target)) {
      setPreviewDataUrl('');
      return;
    }
    setGenerating(true);
    try {
      const dataUrl = await generateBrandedQrDataUrl({
        targetUrl: target,
        pharmacyName: config.businessName,
        locationLine: `${config.city}, ${config.state} ${config.pinCode}`,
        isProvisional: !isCustomProductionUrl || target !== config.publicWebsiteUrl.trim(),
      });
      setPreviewDataUrl(dataUrl);
    } catch {
      onNotify('error', 'Unable to render QR preview.');
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => {
    void rebuild(effectiveUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.businessName, config.city, config.state, config.pinCode, config.publicWebsiteUrl]);

  const handleSaveUrl = async () => {
    const trimmed = urlInput.trim();
    if (!trimmed || !isSafeHttpUrl(trimmed)) {
      onNotify('error', 'Enter a valid https:// or http:// public website URL.');
      return;
    }
    setSavingUrl(true);
    try {
      await savePharmacyConfig({
        businessName: config.businessName,
        businessType: config.businessType,
        isRetailStandalone: config.isRetailStandalone,
        addressLine: config.addressLine,
        city: config.city,
        state: config.state,
        country: config.country,
        pinCode: config.pinCode,
        openingHours: config.openingHours,
        phone: config.phone,
        email: config.email,
        googleMapsUrl: config.googleMapsUrl,
        publicWebsiteUrl: trimmed,
        provisionalRating: config.provisionalRating,
        provisionalReviewCount: config.provisionalReviewCount,
        aboutSummary: config.aboutSummary,
        separateLocationNotice: config.separateLocationNotice,
        priceListPremisesNotice: config.priceListPremisesNotice,
        premisesPhotos: config.premisesPhotos,
        isBusinessNameVerified: config.isBusinessNameVerified,
        isAddressVerified: config.isAddressVerified,
        isContactVerified: config.isContactVerified,
        isHoursVerified: config.isHoursVerified,
      });
      await onChanged();
      await rebuild(trimmed);
      onNotify('success', 'Public QR website URL saved and regenerated.');
    } catch {
      onNotify('error', 'Could not save public URL.');
    } finally {
      setSavingUrl(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!effectiveUrl || !isSafeHttpUrl(effectiveUrl)) {
      onNotify('error', 'Enter a valid public website URL first.');
      return;
    }
    try {
      await downloadQrPosterPdf({
        targetUrl: effectiveUrl,
        pharmacyName: config.businessName,
        locationLine: `${config.businessType} · ${config.city}, ${config.state}`,
        addressLine: `${config.addressLine}, ${config.city}, ${config.state} ${config.pinCode}`,
        openingHours: config.openingHours,
        isProvisional: !isCustomProductionUrl,
      });
      onNotify('success', 'Printable A4 PDF poster downloaded.');
    } catch {
      onNotify('error', 'Unable to generate PDF poster.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#043927]">QR Code &amp; Counter Poster</h2>
        <p className="text-sm text-[#45665B] mt-1">
          Generates a scannable Android &amp; iPhone QR poster linking directly to the login-free public website. Update the URL here anytime your domain changes.
        </p>
      </div>

      {!isCustomProductionUrl && (
        <div className="p-4 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] flex items-start gap-3 text-xs sm:text-sm text-[#92400E]">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <p>
            You are currently previewing with the temporary app URL. Configure your final production domain (for example, Cloudflare Pages URL or custom domain) before printing posters for the counter.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 bg-white border border-[#DCE7E2] rounded-2xl p-6 space-y-5">
          <div>
            <label htmlFor="qr-url-input" className="block text-xs font-medium text-[#45665B] mb-1.5">
              Destination public website URL (no login required)
            </label>
            <input
              id="qr-url-input"
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://jollychemist.pages.dev"
              className="w-full h-11 px-3.5 rounded-lg border border-[#DCE7E2] text-sm font-mono focus:border-[#0D7A5C] outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => rebuild(effectiveUrl)}
              disabled={generating}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#DCE7E2] text-xs font-semibold text-[#12352B] hover:bg-[#F2F7F4]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
              Refresh preview
            </button>
            <button
              type="button"
              onClick={handleSaveUrl}
              disabled={savingUrl}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#064E3B] text-white text-xs font-semibold hover:bg-[#043927] disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" />
              {savingUrl ? 'Saving...' : 'Save URL to profile'}
            </button>
          </div>

          <div className="pt-5 border-t border-[#EEF3F0] space-y-3">
            <h3 className="text-sm font-semibold text-[#12352B]">Export print-ready assets</h3>
            <div className="flex flex-col sm:flex-row gap-3">
              {previewDataUrl && (
                <a
                  href={previewDataUrl}
                  download={`${config.businessName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-counter-qr.png`}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-[#064E3B] text-[#064E3B] text-xs font-semibold hover:bg-[#ECFDF5] transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download High-Res PNG
                </a>
              )}
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#064E3B] text-white text-xs font-semibold hover:bg-[#043927] transition-colors"
              >
                <FileDown className="w-4 h-4" />
                Download Printable PDF
              </button>
            </div>
            <p className="text-xs text-[#648077] leading-relaxed">
              Poster includes the Jolly Chemist emblem, high-contrast emerald error-correction-H QR code, and &ldquo;Scan to View Pharmacy Information&rdquo; heading for effortless scanning in store lighting.
            </p>
          </div>
        </div>

        <div className="lg:col-span-6 flex justify-center">
          <div className="w-full max-w-sm bg-white border border-[#DCE7E2] rounded-2xl p-4 shadow-sm">
            {previewDataUrl ? (
              <img
                src={previewDataUrl}
                alt="Branded Jolly Chemist QR code poster preview"
                className="w-full h-auto rounded-xl"
              />
            ) : (
              <div className="aspect-[1080/1360] flex items-center justify-center text-sm text-[#648077]">
                Enter a valid URL to generate QR poster.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
