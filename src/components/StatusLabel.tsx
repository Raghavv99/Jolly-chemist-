import { CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { AvailabilityStatus, ComplianceState } from '@/types/pharmacy';

/**
 * Unboxed typographic status markers (no candy pills, no hue-only signaling).
 */
export function VerificationText({
  verified,
  label,
}: {
  verified: boolean;
  label?: string;
}) {
  if (verified) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#065F46] whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>{label || 'Verified'}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#92400E] whitespace-nowrap">
      <Clock className="w-3.5 h-3.5 shrink-0" />
      <span>{label || 'DEMO · Provisional'}</span>
    </span>
  );
}

export function ComplianceText({ state }: { state: ComplianceState }) {
  if (state === 'complete') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#065F46] whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>Complete</span>
      </span>
    );
  }
  if (state === 'verification_required') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#92400E] whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>Verification required</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#991B1B] whitespace-nowrap">
      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
      <span>Incomplete</span>
    </span>
  );
}

export function AvailabilityLabel({
  status,
  isDemo,
}: {
  status: AvailabilityStatus;
  isDemo: boolean;
}) {
  if (isDemo) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#92400E] whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>Demo — Not live stock</span>
      </span>
    );
  }

  switch (status) {
    case 'in_stock':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#065F46] whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>Available</span>
        </span>
      );
    case 'low_stock':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#92400E] whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>Limited stock</span>
        </span>
      );
    case 'out_of_stock':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#991B1B] whitespace-nowrap">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>Out of stock</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#45665B] whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>Pending verification</span>
        </span>
      );
  }
}
