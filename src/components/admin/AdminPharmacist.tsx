import React, { useEffect, useState } from 'react';
import { Save, Upload, UserRound } from 'lucide-react';
import { usePharmacy } from '@/context/PharmacyContext';
import { pharmacistSchema } from '@/lib/validation';
import { savePharmacistProfile, uploadAdminAsset } from '@/services/pharmacyService';
import { AppointmentStatus } from '@/types/pharmacy';

export function AdminPharmacist({
  onNotify,
  onChanged,
}: {
  onNotify: (tone: 'success' | 'error', message: string) => void;
  onChanged: () => Promise<void>;
}) {
  const { pharmacist } = usePharmacy();
  const [form, setForm] = useState(pharmacist);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm(pharmacist);
  }, [pharmacist]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const url = await uploadAdminAsset(file, 'pharmacist');
      setForm((prev) => ({ ...prev, photoUrl: url }));
      onNotify('success', 'Portrait uploaded. Click Save pharmacist profile to publish.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = pharmacistSchema.safeParse({
      fullName: form.fullName,
      registrationNumber: form.registrationNumber,
      qualification: form.qualification,
      registrationCouncil: form.registrationCouncil,
      appointmentStatus: form.appointmentStatus,
      photoUrl: form.photoUrl,
      notes: form.notes,
      isVerified: form.isVerified,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Check pharmacist fields.');
      return;
    }

    setBusy(true);
    try {
      await savePharmacistProfile(parsed.data);
      await onChanged();
      onNotify('success', 'Pharmacist profile saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save.');
      onNotify('error', 'Failed to save pharmacist profile.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#043927]">Registered Pharmacist</h2>
        <p className="text-sm text-[#45665B] mt-1">
          The public website displays &ldquo;Pharmacist information pending verification&rdquo; until real details are entered and marked verified here.
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white border border-[#DCE7E2] rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row items-start gap-6 pb-6 border-b border-[#EEF3F0]">
          <div className="w-28 h-32 rounded-2xl border border-[#DCE7E2] bg-[#F2F7F4] overflow-hidden flex items-center justify-center shrink-0">
            {form.photoUrl ? (
              <img src={form.photoUrl} alt="Pharmacist preview" className="w-full h-full object-cover" />
            ) : (
              <UserRound className="w-10 h-10 text-[#0D7A5C]" />
            )}
          </div>
          <div className="space-y-2.5 flex-1">
            <h3 className="text-sm font-semibold text-[#12352B]">Professional photograph</h3>
            <p className="text-xs text-[#648077]">
              JPG, PNG, or WebP under 5 MB. Use only an approved photograph of the appointed registered pharmacist.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#DCE7E2] text-xs font-semibold text-[#064E3B] hover:bg-[#ECFDF5] cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                Upload portrait
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
              {form.photoUrl && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, photoUrl: '' })}
                  className="text-xs text-[#991B1B] hover:underline"
                >
                  Remove photo
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#45665B] mb-1">Full name</label>
            <input
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="Leave blank if pending"
              className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#45665B] mb-1">Registration number</label>
            <input
              value={form.registrationNumber}
              onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#45665B] mb-1">Qualification</label>
            <input
              value={form.qualification}
              onChange={(e) => setForm({ ...form, qualification: e.target.value })}
              placeholder="e.g., D.Pharm / B.Pharm"
              className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#45665B] mb-1">Appointment status</label>
            <select
              value={form.appointmentStatus}
              onChange={(e) => setForm({ ...form, appointmentStatus: e.target.value as AppointmentStatus })}
              className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm bg-white"
            >
              <option value="pending_verification">Pending verification</option>
              <option value="active">Active appointed pharmacist</option>
              <option value="vacant">Vacant</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#45665B] mb-1">Registration council</label>
          <input
            value={form.registrationCouncil}
            onChange={(e) => setForm({ ...form, registrationCouncil: e.target.value })}
            className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#45665B] mb-1">Public disclosure note</label>
          <textarea
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full p-3 rounded-lg border border-[#DCE7E2] text-sm resize-none"
          />
        </div>

        <label className="flex items-start gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={form.isVerified}
            onChange={(e) => setForm({ ...form, isVerified: e.target.checked })}
            className="mt-1 accent-[#064E3B]"
          />
          <span className="text-xs sm:text-sm text-[#12352B]">
            Mark pharmacist identity and registration details as <strong>verified</strong> for public display.
          </span>
        </label>

        {error && <p className="text-xs font-medium text-[#991B1B]">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#064E3B] text-white text-sm font-semibold hover:bg-[#043927] disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          {busy ? 'Saving...' : 'Save pharmacist profile'}
        </button>
      </form>
    </div>
  );
}
