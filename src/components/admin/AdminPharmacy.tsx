import React, { useEffect, useState } from 'react';
import { Plus, Save, Trash2, Upload } from 'lucide-react';
import { usePharmacy } from '@/context/PharmacyContext';
import { branchSchema, pharmacyConfigSchema } from '@/lib/validation';
import {
  deleteBranch,
  fetchAdminBranches,
  saveBranch,
  savePharmacyConfig,
  uploadAdminAsset,
} from '@/services/pharmacyService';
import { Branch, BranchVerificationStatus, PremisesPhoto } from '@/types/pharmacy';

export function AdminPharmacy({
  onNotify,
  onChanged,
}: {
  onNotify: (tone: 'success' | 'error', message: string) => void;
  onChanged: () => Promise<void>;
}) {
  const { config } = usePharmacy();
  const [form, setForm] = useState(config);
  const [photos, setPhotos] = useState<PremisesPhoto[]>(config.premisesPhotos);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [newBranch, setNewBranch] = useState({
    name: '',
    area: '',
    address: '',
    licenceNumber: '',
    verificationStatus: 'separate_entity' as BranchVerificationStatus,
    notes: '',
    isPublic: false,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm(config);
    setPhotos(config.premisesPhotos);
  }, [config]);

  useEffect(() => {
    fetchAdminBranches()
      .then(setBranches)
      .catch(() => setBranches([]));
  }, []);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = pharmacyConfigSchema.safeParse({
      businessName: form.businessName,
      businessType: form.businessType,
      isRetailStandalone: form.isRetailStandalone,
      addressLine: form.addressLine,
      city: form.city,
      state: form.state,
      country: form.country,
      pinCode: form.pinCode,
      openingHours: form.openingHours,
      phone: form.phone,
      email: form.email,
      googleMapsUrl: form.googleMapsUrl,
      publicWebsiteUrl: form.publicWebsiteUrl,
      provisionalRating: form.provisionalRating,
      provisionalReviewCount: Number(form.provisionalReviewCount) || 0,
      aboutSummary: form.aboutSummary,
      separateLocationNotice: form.separateLocationNotice,
      priceListPremisesNotice: form.priceListPremisesNotice,
      isBusinessNameVerified: form.isBusinessNameVerified,
      isAddressVerified: form.isAddressVerified,
      isContactVerified: form.isContactVerified,
      isHoursVerified: form.isHoursVerified,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Check form values.');
      return;
    }

    setBusy(true);
    try {
      await savePharmacyConfig({ ...parsed.data, premisesPhotos: photos });
      await onChanged();
      onNotify('success', 'Pharmacy profile saved to Firestore.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.');
      onNotify('error', 'Failed to save pharmacy details.');
    } finally {
      setBusy(false);
    }
  };

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (photos.length >= 6) {
      onNotify('error', 'Maximum 6 premises photographs allowed.');
      return;
    }
    setBusy(true);
    try {
      const url = await uploadAdminAsset(file, 'store');
      setPhotos((prev) => [
        ...prev,
        { url, caption: 'Uploaded store photograph', isConceptPreview: false, isVerified: false },
      ]);
      onNotify('success', 'Photo uploaded. Click Save pharmacy profile to publish.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = branchSchema.safeParse(newBranch);
    if (!parsed.success) {
      onNotify('error', parsed.error.issues[0]?.message || 'Check branch details.');
      return;
    }
    setBusy(true);
    try {
      await saveBranch(parsed.data);
      const updated = await fetchAdminBranches();
      setBranches(updated);
      setNewBranch({
        name: '',
        area: '',
        address: '',
        licenceNumber: '',
        verificationStatus: 'separate_entity',
        notes: '',
        isPublic: false,
      });
      await onChanged();
      onNotify('success', 'Separate premises record saved.');
    } catch {
      onNotify('error', 'Unable to save branch record.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteBranch = async (id: string) => {
    setBusy(true);
    try {
      await deleteBranch(id);
      setBranches((prev) => prev.filter((b) => b.id !== id));
      await onChanged();
      onNotify('success', 'Premises record removed.');
    } catch {
      onNotify('error', 'Unable to remove record.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#043927]">Pharmacy Profile &amp; Branches</h2>
        <p className="text-sm text-[#45665B] mt-1">
          Centralized source of truth for the public website. Keep verification checkboxes unchecked until documents are physically confirmed.
        </p>
      </div>

      <form onSubmit={handleSaveConfig} className="bg-white border border-[#DCE7E2] rounded-2xl p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#45665B] mb-1">Business name</label>
            <input
              required
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#45665B] mb-1">Business type</label>
            <input
              required
              value={form.businessType}
              onChange={(e) => setForm({ ...form, businessType: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#45665B] mb-1">Primary premises address</label>
            <input
              value={form.addressLine}
              onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#45665B] mb-1">City</label>
            <input
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#45665B] mb-1">State</label>
              <input
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#45665B] mb-1">PIN code</label>
              <input
                value={form.pinCode}
                onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm font-mono"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#45665B] mb-1">Opening hours</label>
            <input
              value={form.openingHours}
              onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#45665B] mb-1">Verified phone (leave blank if unverified)</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#45665B] mb-1">Verified email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#45665B] mb-1">Google Maps navigation URL</label>
            <input
              value={form.googleMapsUrl}
              onChange={(e) => setForm({ ...form, googleMapsUrl: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#45665B] mb-1">Public website URL (used for QR code)</label>
            <input
              value={form.publicWebsiteUrl}
              onChange={(e) => setForm({ ...form, publicWebsiteUrl: e.target.value })}
              placeholder="https://jollychemist.example"
              className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#45665B] mb-1">About summary</label>
          <textarea
            rows={3}
            value={form.aboutSummary}
            onChange={(e) => setForm({ ...form, aboutSummary: e.target.value })}
            className="w-full p-3 rounded-lg border border-[#DCE7E2] text-sm resize-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#45665B] mb-1">Separate location notice</label>
          <textarea
            rows={2}
            value={form.separateLocationNotice}
            onChange={(e) => setForm({ ...form, separateLocationNotice: e.target.value })}
            className="w-full p-3 rounded-lg border border-[#DCE7E2] text-sm resize-none"
          />
        </div>

        {/* Store photos */}
        <div className="pt-2 border-t border-[#EEF3F0]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-[#12352B]">Store photographs</h3>
            <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#DCE7E2] text-xs font-semibold text-[#064E3B] hover:bg-[#ECFDF5] cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              Upload photo
              <input type="file" accept="image/*" onChange={handleUploadPhoto} className="hidden" />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {photos.map((photo, idx) => (
              <div key={`${photo.url}-${idx}`} className="p-3 rounded-xl border border-[#DCE7E2] bg-[#FAFCFB] space-y-2">
                <img src={photo.url} alt={photo.caption} className="w-full h-28 object-cover rounded-lg bg-[#EEF3F0]" />
                <input
                  value={photo.caption}
                  onChange={(e) =>
                    setPhotos((prev) =>
                      prev.map((p, i) => (i === idx ? { ...p, caption: e.target.value } : p)),
                    )
                  }
                  className="w-full h-8 px-2.5 rounded border border-[#DCE7E2] text-xs bg-white"
                />
                <div className="flex items-center justify-between text-xs">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={photo.isVerified}
                      onChange={(e) =>
                        setPhotos((prev) =>
                          prev.map((p, i) =>
                            i === idx
                              ? { ...p, isVerified: e.target.checked, isConceptPreview: e.target.checked ? false : p.isConceptPreview }
                              : p,
                          ),
                        )
                      }
                      className="accent-[#064E3B]"
                    />
                    Verified actual photo
                  </label>
                  <button
                    type="button"
                    onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-[#991B1B] hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Verification Checkboxes */}
        <div className="pt-3 border-t border-[#EEF3F0] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isBusinessNameVerified}
              onChange={(e) => setForm({ ...form, isBusinessNameVerified: e.target.checked })}
              className="accent-[#064E3B]"
            />
            Business name verified
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isAddressVerified}
              onChange={(e) => setForm({ ...form, isAddressVerified: e.target.checked })}
              className="accent-[#064E3B]"
            />
            Address verified
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isHoursVerified}
              onChange={(e) => setForm({ ...form, isHoursVerified: e.target.checked })}
              className="accent-[#064E3B]"
            />
            Hours verified
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isContactVerified}
              onChange={(e) => setForm({ ...form, isContactVerified: e.target.checked })}
              className="accent-[#064E3B]"
            />
            Contact details verified
          </label>
        </div>

        {error && <p className="text-xs font-medium text-[#991B1B]">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#064E3B] text-white text-sm font-semibold hover:bg-[#043927] disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          {busy ? 'Saving...' : 'Save pharmacy profile'}
        </button>
      </form>

      {/* Separate Premises / Branch Tracker */}
      <div className="bg-white border border-[#DCE7E2] rounded-2xl p-6 space-y-5">
        <div>
          <h3 className="text-base font-bold text-[#043927]">
            Separate Premises &amp; Branch Verification
          </h3>
          <p className="text-xs text-[#45665B] mt-1">
            Only link another branch after verifying separate licences and premises. Directory listings such as Station Road / Railway Bazar must stay separate until confirmed.
          </p>
        </div>

        {branches.length > 0 && (
          <div className="divide-y divide-[#EEF3F0] border-y border-[#EEF3F0]">
            {branches.map((b) => (
              <div key={b.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[#12352B]">{b.name}</p>
                  <p className="text-xs text-[#45665B]">
                    {b.area} · {b.verificationStatus.replace('_', ' ')} · {b.isPublic ? 'Public' : 'Internal only'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteBranch(b.id)}
                  className="text-xs text-[#991B1B] inline-flex items-center gap-1 hover:underline"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </button>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleAddBranch} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            placeholder="Listing / branch name"
            value={newBranch.name}
            onChange={(e) => setNewBranch({ ...newBranch, name: e.target.value })}
            className="h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm"
          />
          <input
            placeholder="Area (e.g. Station Road)"
            value={newBranch.area}
            onChange={(e) => setNewBranch({ ...newBranch, area: e.target.value })}
            className="h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm"
          />
          <select
            value={newBranch.verificationStatus}
            onChange={(e) =>
              setNewBranch({ ...newBranch, verificationStatus: e.target.value as BranchVerificationStatus })
            }
            className="h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm bg-white"
          >
            <option value="separate_entity">Separate entity (do not merge)</option>
            <option value="pending_verification">Pending licence check</option>
            <option value="verified">Verified branch</option>
          </select>
          <input
            placeholder="Separate licence number (optional)"
            value={newBranch.licenceNumber}
            onChange={(e) => setNewBranch({ ...newBranch, licenceNumber: e.target.value })}
            className="h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm font-mono sm:col-span-2"
          />
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg border border-[#064E3B] text-[#064E3B] text-xs font-semibold hover:bg-[#ECFDF5]"
          >
            <Plus className="w-4 h-4" /> Track premises
          </button>
        </form>
      </div>
    </div>
  );
}
