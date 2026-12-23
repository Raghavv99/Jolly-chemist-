import { useState } from 'react';
import { CalendarCheck2, CheckCircle2, Clock } from 'lucide-react';
import { usePharmacy } from '@/context/PharmacyContext';
import { formatDisplayDate } from '@/lib/validation';
import { syncInventoryMetaAndLog } from '@/services/pharmacyService';
import { StockUpdateLog } from '@/types/pharmacy';

export function AdminWeeklyUpdate({
  logs,
  onNotify,
  onChanged,
}: {
  logs: StockUpdateLog[];
  onNotify: (tone: 'success' | 'error', message: string) => void;
  onChanged: () => Promise<void>;
}) {
  const { medicines, inventoryMeta, compliance, hasFirestoreMedicines } = usePharmacy();
  const [summaryNote, setSummaryNote] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);

  const verifiedMeds = medicines.filter((m) => !m.isDemo);

  const handleConfirmWeekly = async () => {
    if (!confirmed || verifiedMeds.length === 0) return;
    setBusy(true);
    try {
      const avail = verifiedMeds.filter((m) => m.availability === 'in_stock' || m.availability === 'low_stock').length;
      const oos = verifiedMeds.filter((m) => m.availability === 'out_of_stock').length;
      await syncInventoryMetaAndLog({
        allMedicinesAfterChange: medicines,
        updateType: 'weekly_verification',
        recordsChanged: verifiedMeds.length,
        previousStockStatus: inventoryMeta.lastVerifiedStockUpdateAt
          ? `Last verified: ${formatDisplayDate(inventoryMeta.lastVerifiedStockUpdateAt)}`
          : 'Unverified / initial state',
        newStockStatus: `Verified ${avail} available, ${oos} out of stock (${verifiedMeds.length} total)`,
        summary:
          summaryNote.trim() ||
          `Completed weekly physical stock verification covering ${verifiedMeds.length} live record(s).`,
        markVerifiedStockTimestamp: true,
      });
      setSummaryNote('');
      setConfirmed(false);
      await onChanged();
      onNotify('success', 'Weekly stock verification logged and public timestamp updated.');
    } catch {
      onNotify('error', 'Unable to record weekly stock update.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#043927]">Weekly Stock Update Workflow</h2>
        <p className="text-sm text-[#45665B] mt-1">
          Records the exact verification timestamp, admin identity, number of records reviewed, and before/after stock summaries. Old inventory is never auto-refreshed.
        </p>
      </div>

      {/* Verification Action Card */}
      <div className="bg-white border border-[#DCE7E2] rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#EEF3F0]">
          <div className="flex items-start gap-3">
            {compliance.weeklyUpdateOverdue ? (
              <Clock className="w-6 h-6 text-[#92400E] shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-6 h-6 text-[#065F46] shrink-0 mt-0.5" />
            )}
            <div>
              <p className="text-base font-semibold text-[#12352B]">
                {compliance.weeklyUpdateOverdue
                  ? 'Weekly update is due'
                  : 'Weekly update is current'}
              </p>
              <p className="text-xs sm:text-sm text-[#45665B] mt-0.5">
                Last verified update:{' '}
                <span className="font-mono tabular-nums font-medium">
                  {inventoryMeta.lastVerifiedStockUpdateAt
                    ? formatDisplayDate(inventoryMeta.lastVerifiedStockUpdateAt, true)
                    : 'Not yet completed'}
                </span>
              </p>
            </div>
          </div>
          <div className="text-sm font-mono tabular-nums text-[#12352B]">
            <span className="font-bold text-[#064E3B]">{verifiedMeds.length}</span> verified record(s)
          </div>
        </div>

        {!hasFirestoreMedicines || verifiedMeds.length === 0 ? (
          <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-sm text-[#92400E]">
            Add or import at least one non-DEMO verified medicine record before completing a weekly stock verification. Demo entries cannot satisfy the verified inventory requirement.
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#45665B] mb-1.5">
                Verification summary note
              </label>
              <textarea
                rows={2}
                maxLength={400}
                value={summaryNote}
                onChange={(e) => setSummaryNote(e.target.value)}
                placeholder="e.g., Reviewed shelves A–D against billing register; updated 3 out-of-stock strips."
                className="w-full p-3 rounded-lg border border-[#DCE7E2] text-sm resize-none"
              />
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="mt-1 accent-[#064E3B]"
              />
              <span className="text-xs sm:text-sm text-[#12352B] leading-relaxed">
                I confirm that the availability statuses for all{' '}
                <strong>{verifiedMeds.length}</strong> live medicine record(s) have been reviewed against actual pharmacy stock.
              </span>
            </label>

            <button
              type="button"
              disabled={!confirmed || busy}
              onClick={handleConfirmWeekly}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#064E3B] text-white text-sm font-semibold hover:bg-[#043927] disabled:opacity-50 transition-colors"
            >
              <CalendarCheck2 className="w-4 h-4" />
              {busy ? 'Logging verification...' : 'Log weekly stock verification'}
            </button>
          </div>
        )}
      </div>

      {/* Immutable Audit History Table */}
      <div className="bg-white border border-[#DCE7E2] rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#DCE7E2] bg-[#F2F7F4]/60">
          <h3 className="text-sm font-semibold text-[#12352B]">
            Immutable Stock Update Audit Trail
          </h3>
        </div>
        {logs.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#648077]">
            No stock update logs recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#DCE7E2] text-xs font-semibold text-[#45665B] bg-[#FAFCFB]">
                  <th className="py-3 px-5">Timestamp</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Admin</th>
                  <th className="py-3 px-4">Changed</th>
                  <th className="py-3 px-4">Previous → New</th>
                  <th className="py-3 px-5">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF3F0]">
                {logs.map((log) => (
                  <tr key={log.id} className="align-top">
                    <td className="py-3.5 px-5 font-mono tabular-nums text-xs text-[#12352B] whitespace-nowrap">
                      {formatDisplayDate(log.createdAt, true)}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#45665B] whitespace-nowrap">
                      {log.updateType.replace('_', ' ')}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#45665B] whitespace-nowrap">
                      {log.adminEmail}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-xs font-semibold text-[#064E3B]">
                      {log.recordsChanged}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#45665B] max-w-[260px]">
                      <span className="text-[#648077]">{log.previousStockStatus}</span>
                      <span className="mx-1.5 text-[#0D7A5C]">→</span>
                      <span className="text-[#12352B] font-medium">{log.newStockStatus}</span>
                    </td>
                    <td className="py-3.5 px-5 text-xs text-[#12352B] max-w-xs">{log.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
