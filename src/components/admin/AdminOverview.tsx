import { AlertTriangle, ArrowRight, CalendarClock, ClipboardCheck, Pill, ShieldCheck } from 'lucide-react';
import { ComplianceText } from '@/components/StatusLabel';
import { usePharmacy } from '@/context/PharmacyContext';
import { formatDisplayDate } from '@/lib/validation';
import { StockUpdateLog } from '@/types/pharmacy';

export function AdminOverview({
  onNavigate,
  recentLogs,
}: {
  onNavigate: (tab: string) => void;
  recentLogs: StockUpdateLog[];
}) {
  const { config, pharmacist, licence, medicines, inventoryMeta, compliance } = usePharmacy();

  const verifiedMeds = medicines.filter((m) => !m.isDemo);
  const availableVerified = verifiedMeds.filter(
    (m) => m.availability === 'in_stock' || m.availability === 'low_stock',
  ).length;
  const outOfStockVerified = verifiedMeds.filter((m) => m.availability === 'out_of_stock').length;
  const demoCount = medicines.filter((m) => m.isDemo).length;

  const pharmacyChecks = [
    Boolean(config.businessName.trim()),
    Boolean(config.addressLine.trim() && config.pinCode.trim()),
    Boolean(config.openingHours.trim()),
    Boolean(config.phone.trim() && config.isContactVerified),
  ];
  const pharmacyPct = Math.round((pharmacyChecks.filter(Boolean).length / pharmacyChecks.length) * 100);

  const pharmacistChecks = [
    Boolean(pharmacist.fullName.trim()),
    Boolean(pharmacist.registrationNumber.trim()),
    Boolean(pharmacist.qualification.trim()),
    Boolean(pharmacist.photoUrl.trim()),
  ];
  const pharmacistPct = Math.round(
    (pharmacistChecks.filter(Boolean).length / pharmacistChecks.length) * 100,
  );

  return (
    <div className="space-y-8">
      {/* Weekly stock update reminder */}
      {compliance.weeklyUpdateOverdue && (
        <div className="p-5 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#92400E] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-[#92400E]">
                Weekly stock update reminder
              </h2>
              <p className="text-xs sm:text-sm text-[#78350F] mt-0.5">
                {inventoryMeta.lastVerifiedStockUpdateAt
                  ? `Last verified stock update was ${compliance.daysSinceLastVerifiedStockUpdate} day(s) ago.`
                  : 'No verified weekly stock update has been logged yet.'}{' '}
                Old inventory is never silently marked as freshly updated.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('weekly')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#92400E] text-white text-xs font-semibold hover:bg-[#78350F] transition-colors whitespace-nowrap shrink-0"
          >
            <CalendarClock className="w-4 h-4" />
            Run weekly update
          </button>
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-[#DCE7E2]">
          <p className="text-xs text-[#648077]">Total medicines</p>
          <p className="text-3xl font-display font-bold text-[#12352B] tabular-nums mt-2">
            {medicines.length}
          </p>
          <p className="text-xs text-[#45665B] mt-1 tabular-nums">
            {verifiedMeds.length} verified · {demoCount} demo
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-[#DCE7E2]">
          <p className="text-xs text-[#648077]">Available (verified)</p>
          <p className="text-3xl font-display font-bold text-[#065F46] tabular-nums mt-2">
            {availableVerified}
          </p>
          <p className="text-xs text-[#45665B] mt-1">In stock or limited</p>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-[#DCE7E2]">
          <p className="text-xs text-[#648077]">Out of stock (verified)</p>
          <p className="text-3xl font-display font-bold text-[#991B1B] tabular-nums mt-2">
            {outOfStockVerified}
          </p>
          <p className="text-xs text-[#45665B] mt-1">Flagged unavailable</p>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-[#DCE7E2]">
          <p className="text-xs text-[#648077]">Last verified stock update</p>
          <p className="text-base font-mono font-semibold text-[#12352B] tabular-nums mt-3">
            {inventoryMeta.lastVerifiedStockUpdateAt
              ? formatDisplayDate(inventoryMeta.lastVerifiedStockUpdateAt)
              : 'Not yet recorded'}
          </p>
          <p className="text-xs text-[#45665B] mt-1 truncate">
            {inventoryMeta.lastUpdatedByEmail || 'No update logged'}
          </p>
        </div>
      </div>

      {/* Completion & Compliance Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="p-6 rounded-2xl bg-white border border-[#DCE7E2] flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-semibold text-[#12352B]">Pharmacy profile</h3>
              <span className="text-sm font-mono font-semibold text-[#064E3B] tabular-nums">
                {pharmacyPct}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#EEF3F0] overflow-hidden">
              <div
                className="h-full bg-[#064E3B] rounded-full transition-all"
                style={{ width: `${pharmacyPct}%` }}
              />
            </div>
            <p className="text-xs text-[#45665B] mt-3 leading-relaxed">
              {config.isAddressVerified && config.isContactVerified
                ? 'Core store profile details are verified.'
                : 'Address, hours, or contact numbers still carry provisional/unverified status.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('pharmacy')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#064E3B] hover:underline self-start"
          >
            Edit pharmacy details
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-[#DCE7E2] flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-semibold text-[#12352B]">Pharmacist profile</h3>
              <span className="text-sm font-mono font-semibold text-[#064E3B] tabular-nums">
                {pharmacistPct}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#EEF3F0] overflow-hidden">
              <div
                className="h-full bg-[#0D7A5C] rounded-full transition-all"
                style={{ width: `${pharmacistPct}%` }}
              />
            </div>
            <p className="text-xs text-[#45665B] mt-3 leading-relaxed">
              {pharmacist.isVerified
                ? 'Pharmacist identity and registration are marked verified.'
                : 'Pending verified name, registration number, and portrait photograph.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('pharmacist')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#064E3B] hover:underline self-start"
          >
            Manage pharmacist
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-[#DCE7E2] flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-semibold text-[#12352B]">Compliance status</h3>
              <ComplianceText state={compliance.overallState} />
            </div>
            <div className="grid grid-cols-3 gap-2 text-center pt-1">
              <div className="p-2.5 rounded-lg bg-[#ECFDF5]">
                <p className="text-lg font-mono font-bold text-[#065F46] tabular-nums">
                  {compliance.completeCount}
                </p>
                <p className="text-[11px] text-[#065F46]">Complete</p>
              </div>
              <div className="p-2.5 rounded-lg bg-[#FFFBEB]">
                <p className="text-lg font-mono font-bold text-[#92400E] tabular-nums">
                  {compliance.verificationRequiredCount}
                </p>
                <p className="text-[11px] text-[#92400E]">Verify</p>
              </div>
              <div className="p-2.5 rounded-lg bg-[#FEF2F2]">
                <p className="text-lg font-mono font-bold text-[#991B1B] tabular-nums">
                  {compliance.incompleteCount}
                </p>
                <p className="text-[11px] text-[#991B1B]">Missing</p>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('compliance')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#064E3B] hover:underline self-start"
          >
            Open compliance checklist
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Quick Actions & Recent Audit Trail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-[#DCE7E2] rounded-2xl p-6">
          <h3 className="text-sm font-semibold text-[#12352B] mb-4">Quick workflows</h3>
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => onNavigate('medicines')}
              className="w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#DCE7E2] hover:bg-[#F2F7F4] transition-colors text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium text-[#12352B]">
                <Pill className="w-4 h-4 text-[#064E3B]" />
                Add or import medicines (CSV)
              </span>
              <ArrowRight className="w-4 h-4 text-[#648077]" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('licence')}
              className="w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#DCE7E2] hover:bg-[#F2F7F4] transition-colors text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium text-[#12352B]">
                <ShieldCheck className="w-4 h-4 text-[#064E3B]" />
                Update drug licence records ({licence.licenceNumbers.length})
              </span>
              <ArrowRight className="w-4 h-4 text-[#648077]" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('qr')}
              className="w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#DCE7E2] hover:bg-[#F2F7F4] transition-colors text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium text-[#12352B]">
                <ClipboardCheck className="w-4 h-4 text-[#064E3B]" />
                Generate printable counter QR poster
              </span>
              <ArrowRight className="w-4 h-4 text-[#648077]" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#DCE7E2] rounded-2xl p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="text-sm font-semibold text-[#12352B]">Recent stock audit logs</h3>
            <button
              type="button"
              onClick={() => onNavigate('weekly')}
              className="text-xs font-semibold text-[#064E3B] hover:underline"
            >
              View all logs
            </button>
          </div>
          {recentLogs.length === 0 ? (
            <div className="py-8 text-center text-sm text-[#648077]">
              No inventory updates recorded in Firestore yet.
            </div>
          ) : (
            <div className="divide-y divide-[#EEF3F0]">
              {recentLogs.slice(0, 5).map((log) => (
                <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#12352B] truncate">{log.summary}</p>
                    <p className="text-xs text-[#648077] truncate">
                      {log.adminEmail} · {log.recordsChanged} record(s)
                    </p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-[#648077] shrink-0">
                    {formatDisplayDate(log.createdAt, true)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
