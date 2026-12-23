import { ArrowRight, Info } from 'lucide-react';
import { ComplianceText } from '@/components/StatusLabel';
import { usePharmacy } from '@/context/PharmacyContext';

export function AdminCompliance({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const { compliance } = usePharmacy();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#043927]">
            Regulatory Compliance Engine
          </h2>
          <p className="text-sm text-[#45665B] mt-1 max-w-2xl">
            Checks actual disclosure completeness against Uttar Pradesh FSDA transparency requirements. Filling fields alone never produces a false &ldquo;100% legally compliant&rdquo; claim.
          </p>
        </div>
        <div className="px-4 py-2.5 rounded-xl bg-white border border-[#DCE7E2] shrink-0">
          <p className="text-[11px] text-[#648077]">Overall status</p>
          <div className="mt-1">
            <ComplianceText state={compliance.overallState} />
          </div>
        </div>
      </div>

      {/* Distinction Notice */}
      <div className="p-5 rounded-2xl bg-[#F2F7F4] border border-[#DCE7E2] flex items-start gap-3">
        <Info className="w-5 h-5 text-[#064E3B] shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-[#45665B] leading-relaxed">
          <p className="font-semibold text-[#12352B] mb-1">
            General Retail Pharmacy vs. Hospital/In-Patient PTR/PTC Scope
          </p>
          <p>
            Jolly Chemist is configured as a standalone retail allopathic pharmacy. Special PTR/PTC publication requirements applicable to specified hospital or in-patient pharmacies are not imposed here without formal applicability confirmation. The manufacturer/importer-provided price list must still be displayed prominently inside the physical premises.
          </p>
        </div>
      </div>

      {/* Checklist items */}
      <div className="bg-white border border-[#DCE7E2] rounded-2xl divide-y divide-[#EEF3F0]">
        {compliance.items.map((item) => (
          <div
            key={item.id}
            className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#FAFCFB] transition-colors"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#648077] mb-1">
                <span>{item.category}</span>
                <span aria-hidden="true">·</span>
                <ComplianceText state={item.state} />
              </div>
              <h3 className="text-sm font-semibold text-[#12352B]">{item.title}</h3>
              <p className="text-xs text-[#45665B] mt-1 leading-relaxed">{item.detail}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(item.adminTab)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#064E3B] hover:underline whitespace-nowrap shrink-0"
            >
              Review section
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
