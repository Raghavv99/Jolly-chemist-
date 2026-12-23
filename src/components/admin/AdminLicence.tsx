import React, { useEffect, useState } from 'react';
import { Plus, Save, Upload, X } from 'lucide-react';
import { usePharmacy } from '@/context/PharmacyContext';
import { licenceSchema } from '@/lib/validation';
import { saveLicenceRecord, uploadAdminAsset } from '@/services/pharmacyService';

export function AdminLicence({
  onNotify,
  onChanged,
}: {
  onNotify: (tone: 'success' | 'error', message: string) => void;
  onChanged: () => Promise<void>;
}) {
  const { licence } = usePharmacy();
  const [form, setForm] = useState(licence);
  const [newLicenceNum, setNewLicenceNum] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm(licence);
  }, [licence]);

  const addLicenceNumber = () => {
    const val = newLicenceNum.trim();
    if (!val) return;
    if (form.licenceNumbers.length >= 10) {
      onNotify('error', 'Maximum 10 licence numbers allowed.');
      return;
    }
    if (!form.licenceNumbers.includes(val)) {
      setForm((prev) => ({ ...prev, licenceNumbers: [...prev.licenceNumbers, val] }));
    }
    setNewLicenceNum('');
  };

  const handleUploadDoc = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const url = await uploadAdminAsset(file, 'licence');
      setForm((prev) => ({
        ...prev,
        documentReferenceUrl: url,
        documentReferenceLabel: prev.documentReferenceLabel || file.name.slice(0, 120),
      }));
      onNotify('success', 'Document uploaded. Save to apply public visibility choice.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = licenceSchema.safeParse({
      registeredName: form.registeredName,
      licenceNumbers: form.licenceNumbers,
      licenceHolderName: form.licenceHolderName,
      licensedPremisesAddress: form.licensedPremisesAddress,
      issuingAuthority: form.issuingAuthority,
      validUntil: form.validUntil,
      documentReferenceUrl: form.documentReferenceUrl,
      documentReferenceLabel: form.documentReferenceLabel,
      isPublicApproved: form.isPublicApproved,
      isVerified: form.isVerified,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Check licence fields.');
      return;
    }
    setBusy(true);
    try {
      await saveLicenceRecord(parsed.data);
      await onChanged();
      onNotify('success', 'Drug licence record saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save licence record.');
      onNotify('error', 'Failed to save licence details.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#043927]">Drug Licence &amp; Renewal</h2>
        <p className="text-sm text-[#45665B] mt-1">
          Enter only authentic drug licence details issued by the licensing authority. Unverified numbers are never exposed publicly.
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white border border-[#DCE7E2] rounded-2xl p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#45665B] mb-1">Registered pharmacy name</label>
            <input
              value={form.registeredName}
              onChange={(e) => setForm({ ...form, registeredName: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#45665B] mb-1">Licence holder&apos;s name</label>
            <input
              value={form.licenceHolderName}
              onChange={(e) => setForm({ ...form, licenceHolderName: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm"
            />
          </div>
        </div>

        {/* Licence numbers list */}
        <div>
          <label className="block text-xs font-medium text-[#45665B] mb-1.5">
            Drug licence number(s) (e.g., Form 20 / Form 21)
          </label>
          <div className="flex gap-2">
            <input
              value={newLicenceNum}
              onChange={(e) => setNewLicenceNum(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addLicenceNumber();
                }
              }}
              placeholder="Enter exact licence number"
              className="flex-1 h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm font-mono"
            />
            <button
              type="button"
              onClick={addLicenceNumber}
              className="inline-flex items-center gap-1.5 px-4 rounded-lg border border-[#064E3B] text-[#064E3B] text-xs font-semibold hover:bg-[#ECFDF5]"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>
          {form.licenceNumbers.length > 0 && (
            <div className="mt-3 divide-y divide-[#EEF3F0] border border-[#DCE7E2] rounded-xl">
              {form.licenceNumbers.map((num, idx) => (
                <div key={`${num}-${idx}`} className="px-4 py-2.5 flex items-center justify-between text-sm">
                  <span className="font-mono text-[#12352B]">{num}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        licenceNumbers: prev.licenceNumbers.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-[#648077] hover:text-[#991B1B]"
                    aria-label={`Remove ${num}`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-[#45665B] mb-1">Licensed premises address</label>
          <textarea
            rows={2}
            value={form.licensedPremisesAddress}
            onChange={(e) => setForm({ ...form, licensedPremisesAddress: e.target.value })}
            placeholder="Exact address printed on the drug licence certificate"
            className="w-full p-3 rounded-lg border border-[#DCE7E2] text-sm resize-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#45665B] mb-1">Issuing authority</label>
            <input
              value={form.issuingAuthority}
              onChange={(e) => setForm({ ...form, issuingAuthority: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#45665B] mb-1">Valid until / renewal date</label>
            <input
              type="date"
              value={form.validUntil}
              onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm font-mono"
            />
          </div>
        </div>

        {/* Document reference upload */}
        <div className="pt-3 border-t border-[#EEF3F0] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#12352B]">Licence document reference</h3>
            <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#DCE7E2] text-xs font-semibold text-[#064E3B] hover:bg-[#ECFDF5] cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              Upload PDF / image
              <input type="file" accept="image/*,application/pdf" onChange={handleUploadDoc} className="hidden" />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              value={form.documentReferenceLabel}
              onChange={(e) => setForm({ ...form, documentReferenceLabel: e.target.value })}
              placeholder="Document label (e.g., Form 20/21 copy)"
              className="h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm"
            />
            <input
              value={form.documentReferenceUrl}
              onChange={(e) => setForm({ ...form, documentReferenceUrl: e.target.value })}
              placeholder="https://... (auto-filled on upload)"
              className="h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm font-mono"
            />
          </div>
        </div>

        <div className="pt-2 space-y-2.5 text-xs sm:text-sm">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isPublicApproved}
              onChange={(e) => setForm({ ...form, isPublicApproved: e.target.checked })}
              className="mt-1 accent-[#064E3B]"
            />
            <span className="text-[#12352B]">Approve uploaded licence document link for public display.</span>
          </label>
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isVerified}
              onChange={(e) => setForm({ ...form, isVerified: e.target.checked })}
              className="mt-1 accent-[#064E3B]"
            />
            <span className="text-[#12352B]">
              Confirm drug licence numbers, holder name, and premises address are <strong>verified</strong> against official certificates.
            </span>
          </label>
        </div>

        {error && <p className="text-xs font-medium text-[#991B1B]">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#064E3B] text-white text-sm font-semibold hover:bg-[#043927] disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          {busy ? 'Saving...' : 'Save licence record'}
        </button>
      </form>
    </div>
  );
}
