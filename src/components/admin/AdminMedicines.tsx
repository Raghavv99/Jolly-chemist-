import React, { useMemo, useRef, useState } from 'react';
import {
  Database,
  Download,
  Edit3,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AvailabilityLabel } from '@/components/StatusLabel';
import { usePharmacy } from '@/context/PharmacyContext';
import { downloadSampleMedicineCsv, parseMedicineCsv } from '@/lib/csv';
import { medicineSchema } from '@/lib/validation';
import {
  bulkImportMedicines,
  bulkUpdateStockStatus,
  removeMedicine,
  seedDemoMedicinesToFirestore,
  upsertMedicine,
} from '@/services/pharmacyService';
import {
  AvailabilityStatus,
  MEDICINE_CATEGORIES,
  Medicine,
  MedicineCategory,
} from '@/types/pharmacy';

interface FormState {
  id: string;
  brandName: string;
  genericName: string;
  category: MedicineCategory;
  manufacturer: string;
  dosageForm: string;
  packSize: string;
  availability: AvailabilityStatus;
  isDemo: boolean;
  notes: string;
}

const EMPTY_FORM: FormState = {
  id: '',
  brandName: '',
  genericName: '',
  category: 'General Medicines',
  manufacturer: '',
  dosageForm: '',
  packSize: '',
  availability: 'in_stock',
  isDemo: false,
  notes: '',
};

export function AdminMedicines({
  onNotify,
  onChanged,
}: {
  onNotify: (tone: 'success' | 'error', message: string) => void;
  onChanged: () => Promise<void>;
}) {
  const { medicines, hasFirestoreMedicines, inventoryMeta } = usePharmacy();
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState<'All' | MedicineCategory>('All');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkStatus, setBulkStatus] = useState<AvailabilityStatus>('in_stock');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [csvDefaultDemo, setCsvDefaultDemo] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return medicines.filter((m) => {
      if (filterCat !== 'All' && m.category !== filterCat) return false;
      if (!q) return true;
      return (
        m.brandName.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        m.manufacturer.toLowerCase().includes(q)
      );
    });
  }, [medicines, search, filterCat]);

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (med: Medicine) => {
    setForm({
      id: med.id,
      brandName: med.brandName,
      genericName: med.genericName,
      category: med.category,
      manufacturer: med.manufacturer,
      dosageForm: med.dosageForm,
      packSize: med.packSize,
      availability: med.availability,
      isDemo: med.isDemo,
      notes: med.notes,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsed = medicineSchema.safeParse({
      brandName: form.brandName,
      genericName: form.genericName,
      category: form.category,
      manufacturer: form.manufacturer,
      dosageForm: form.dosageForm,
      packSize: form.packSize,
      availability: form.availability,
      isDemo: form.isDemo,
      notes: form.notes,
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || 'Check required fields.');
      return;
    }

    setBusy(true);
    try {
      await upsertMedicine(
        {
          id: form.id,
          brandName: parsed.data.brandName,
          genericName: parsed.data.genericName,
          category: parsed.data.category as MedicineCategory,
          manufacturer: parsed.data.manufacturer,
          dosageForm: parsed.data.dosageForm,
          packSize: parsed.data.packSize,
          availability: parsed.data.availability,
          isDemo: parsed.data.isDemo,
          notes: parsed.data.notes,
        },
        medicines,
        inventoryMeta.lastVerifiedStockUpdateAt,
      );
      await onChanged();
      setModalOpen(false);
      onNotify('success', form.id ? 'Medicine updated and logged.' : 'Medicine added and logged.');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Save failed.');
      onNotify('error', 'Unable to save medicine record.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    try {
      await removeMedicine(id, medicines, inventoryMeta.lastVerifiedStockUpdateAt);
      setConfirmDeleteId(null);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      await onChanged();
      onNotify('success', 'Medicine removed and audit log updated.');
    } catch {
      onNotify('error', 'Unable to remove medicine.');
    } finally {
      setBusy(false);
    }
  };

  const handleCsvFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setBusy(true);
    try {
      const result = await parseMedicineCsv(file, csvDefaultDemo);
      if (result.validRows.length === 0) {
        onNotify('error', result.errors[0] || 'No valid rows found in CSV.');
        return;
      }
      await bulkImportMedicines(
        result.validRows,
        medicines,
        inventoryMeta.lastVerifiedStockUpdateAt,
      );
      await onChanged();
      onNotify(
        'success',
        `Imported ${result.validRows.length} record(s)${
          result.errors.length > 0 ? ` (${result.errors.length} skipped)` : ''
        }.`,
      );
    } catch {
      onNotify('error', 'CSV import failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleBulkStatusApply = async () => {
    if (selectedIds.size === 0 || !hasFirestoreMedicines) return;
    setBusy(true);
    try {
      const updates = medicines
        .filter((m) => selectedIds.has(m.id))
        .map((m) => ({
          id: m.id,
          prevStatus: m.availability,
          newStatus: bulkStatus,
          brandName: m.brandName,
        }));
      await bulkUpdateStockStatus(
        updates,
        medicines,
        'bulk_update',
        `Bulk updated ${updates.length} record(s) to ${bulkStatus}.`,
        inventoryMeta.lastVerifiedStockUpdateAt,
      );
      setSelectedIds(new Set());
      await onChanged();
      onNotify('success', `Updated ${updates.length} medicine(s) and recorded log.`);
    } catch {
      onNotify('error', 'Bulk update failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSeedDemo = async () => {
    setBusy(true);
    try {
      await seedDemoMedicinesToFirestore(inventoryMeta.lastVerifiedStockUpdateAt);
      await onChanged();
      onNotify('success', 'Seeded clearly flagged DEMO sample entries to Firestore.');
    } catch {
      onNotify('error', 'Could not seed demo entries.');
    } finally {
      setBusy(false);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#043927]">Medicine Management</h2>
          <p className="text-sm text-[#45665B] mt-1">
            Every change automatically updates inventory counts and creates an immutable audit log entry.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={downloadSampleMedicineCsv}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg border border-[#DCE7E2] bg-white text-xs font-semibold text-[#12352B] hover:bg-[#F2F7F4] transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            CSV template
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={busy}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg border border-[#DCE7E2] bg-white text-xs font-semibold text-[#064E3B] hover:bg-[#ECFDF5] transition-colors whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            Import CSV
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleCsvFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#064E3B] text-white text-xs font-semibold hover:bg-[#043927] transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Add medicine
          </button>
        </div>
      </div>

      {/* Prompt to persist demo seed if DB has no medicine records yet */}
      {!hasFirestoreMedicines && (
        <div className="p-5 rounded-2xl bg-[#F2F7F4] border border-[#DCE7E2] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Database className="w-5 h-5 text-[#064E3B] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#12352B]">
                No medicine documents saved in Firestore yet
              </p>
              <p className="text-xs text-[#45665B] mt-0.5">
                Add a real verified medicine, import a CSV sheet, or save the 10 clearly labeled DEMO records to test bulk editing and weekly workflows.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={handleSeedDemo}
            className="px-4 py-2 rounded-lg border border-[#064E3B] text-[#064E3B] text-xs font-semibold hover:bg-[#ECFDF5] whitespace-nowrap shrink-0"
          >
            Save DEMO records
          </button>
        </div>
      )}

      {/* Search, Category Filter & CSV Demo Toggle */}
      <div className="bg-white border border-[#DCE7E2] rounded-2xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#648077] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search brand, salt, or manufacturer..."
              className="w-full h-10 pl-10 pr-4 rounded-lg border border-[#DCE7E2] bg-[#FAFCFB] text-sm outline-none focus:border-[#0D7A5C]"
            />
          </div>
          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value as 'All' | MedicineCategory)}
            className="h-10 px-3 rounded-lg border border-[#DCE7E2] bg-[#FAFCFB] text-sm text-[#12352B]"
          >
            <option value="All">All categories</option>
            {MEDICINE_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <label className="inline-flex items-center gap-2 text-xs text-[#45665B] px-2 cursor-pointer whitespace-nowrap">
            <input
              type="checkbox"
              checked={csvDefaultDemo}
              onChange={(e) => setCsvDefaultDemo(e.target.checked)}
              className="accent-[#064E3B]"
            />
            Tag CSV rows without isDemo as DEMO
          </label>
        </div>

        {/* Bulk action toolbar */}
        {selectedIds.size > 0 && hasFirestoreMedicines && (
          <div className="pt-3 border-t border-[#EEF3F0] flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold text-[#064E3B] tabular-nums">
              {selectedIds.size} selected
            </span>
            <div className="flex items-center gap-2">
              <select
                value={bulkStatus}
                onChange={(e) => setBulkStatus(e.target.value as AvailabilityStatus)}
                className="h-9 px-3 rounded-lg border border-[#DCE7E2] text-xs bg-white"
              >
                <option value="in_stock">Set Available</option>
                <option value="low_stock">Set Limited stock</option>
                <option value="out_of_stock">Set Out of stock</option>
                <option value="pending_verification">Set Pending verification</option>
              </select>
              <button
                type="button"
                disabled={busy}
                onClick={handleBulkStatusApply}
                className="h-9 px-3.5 rounded-lg bg-[#064E3B] text-white text-xs font-semibold hover:bg-[#043927]"
              >
                Apply bulk update
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Inventory table */}
      <div className="bg-white border border-[#DCE7E2] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#DCE7E2] bg-[#F2F7F4]/70 text-xs font-semibold text-[#45665B]">
                <th className="py-3 px-4 w-10">
                  <span className="sr-only">Select</span>
                </th>
                <th className="py-3 px-4">Brand &amp; Manufacturer</th>
                <th className="py-3 px-4">Generic / Salt</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF3F0] text-sm">
              {filtered.map((med) => (
                <tr key={med.id} className="hover:bg-[#FAFCFB]">
                  <td className="py-3 px-4">
                    <input
                      type="checkbox"
                      disabled={!hasFirestoreMedicines}
                      checked={selectedIds.has(med.id)}
                      onChange={() => toggleSelect(med.id)}
                      aria-label={`Select ${med.brandName}`}
                      className="accent-[#064E3B]"
                    />
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#12352B]">{med.brandName}</p>
                    <p className="text-xs text-[#648077]">
                      {med.manufacturer} {med.packSize && `· ${med.packSize}`}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-[#45665B] max-w-xs">{med.genericName}</td>
                  <td className="py-3 px-4 text-[#45665B] whitespace-nowrap">{med.category}</td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <AvailabilityLabel status={med.availability} isDemo={med.isDemo} />
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(med)}
                        className="p-2 rounded-lg text-[#45665B] hover:bg-[#ECFDF5] hover:text-[#064E3B]"
                        aria-label={`Edit ${med.brandName}`}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      {hasFirestoreMedicines && (
                        confirmDeleteId === med.id ? (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleDelete(med.id)}
                            className="px-2.5 py-1 rounded-md bg-[#991B1B] text-white text-xs font-medium"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(med.id)}
                            className="p-2 rounded-lg text-[#648077] hover:bg-[#FEF2F2] hover:text-[#991B1B]"
                            aria-label={`Delete ${med.brandName}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#062E22]/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-white rounded-2xl border border-[#DCE7E2] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-[#DCE7E2] flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#043927]">
                {form.id ? 'Edit medicine record' : 'Add medicine record'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#648077] hover:bg-[#F2F7F4]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#45665B] mb-1">Brand name</label>
                  <input
                    required
                    value={form.brandName}
                    onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#45665B] mb-1">Manufacturer</label>
                  <input
                    value={form.manufacturer}
                    onChange={(e) => setForm({ ...form, manufacturer: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#45665B] mb-1">Generic name / salt</label>
                <input
                  required
                  value={form.genericName}
                  onChange={(e) => setForm({ ...form, genericName: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#45665B] mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as MedicineCategory })}
                    className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm bg-white"
                  >
                    {MEDICINE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#45665B] mb-1">Form</label>
                  <input
                    value={form.dosageForm}
                    onChange={(e) => setForm({ ...form, dosageForm: e.target.value })}
                    placeholder="Tablet, Syrup..."
                    className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#45665B] mb-1">Pack size</label>
                  <input
                    value={form.packSize}
                    onChange={(e) => setForm({ ...form, packSize: e.target.value })}
                    placeholder="Strip of 10"
                    className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-xs font-medium text-[#45665B] mb-1">Availability status</label>
                  <select
                    value={form.availability}
                    onChange={(e) => setForm({ ...form, availability: e.target.value as AvailabilityStatus })}
                    className="w-full h-10 px-3 rounded-lg border border-[#DCE7E2] text-sm bg-white"
                  >
                    <option value="in_stock">Available</option>
                    <option value="low_stock">Limited stock</option>
                    <option value="out_of_stock">Out of stock</option>
                    <option value="pending_verification">Pending verification</option>
                  </select>
                </div>
                <label className="inline-flex items-start gap-2.5 pt-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isDemo}
                    onChange={(e) => setForm({ ...form, isDemo: e.target.checked })}
                    className="mt-1 accent-[#92400E]"
                  />
                  <span className="text-xs text-[#45665B] leading-snug">
                    Mark as <strong>DEMO record</strong> (never published as verified live store stock).
                  </span>
                </label>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#45665B] mb-1">Notes (no dosage advice)</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full p-3 rounded-lg border border-[#DCE7E2] text-sm resize-none"
                />
              </div>
              {formError && <p className="text-xs font-medium text-[#991B1B]">{formError}</p>}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#DCE7E2] text-xs font-semibold text-[#45665B]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 rounded-lg bg-[#064E3B] text-white text-xs font-semibold hover:bg-[#043927] disabled:opacity-60"
                >
                  {busy ? 'Saving...' : 'Save record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
