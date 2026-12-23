import { CheckCircle2, MailOpen, Trash2 } from 'lucide-react';
import { formatDisplayDate } from '@/lib/validation';
import { markInquiryReviewed, removeInquiry } from '@/services/pharmacyService';
import { ContactInquiry } from '@/types/pharmacy';

export function AdminInquiries({
  inquiries,
  onReload,
  onNotify,
}: {
  inquiries: ContactInquiry[];
  onReload: () => Promise<void>;
  onNotify: (tone: 'success' | 'error', message: string) => void;
}) {
  const toggleStatus = async (item: ContactInquiry) => {
    try {
      const next = item.status === 'reviewed' ? 'new' : 'reviewed';
      await markInquiryReviewed(item.id, next);
      await onReload();
      onNotify('success', next === 'reviewed' ? 'Marked as reviewed.' : 'Reopened inquiry.');
    } catch {
      onNotify('error', 'Unable to update inquiry status.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await removeInquiry(id);
      await onReload();
      onNotify('success', 'Inquiry deleted.');
    } catch {
      onNotify('error', 'Unable to delete inquiry.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#043927]">Customer Inquiries</h2>
        <p className="text-sm text-[#45665B] mt-1">
          Private inbox readable exclusively by verified administrators.
        </p>
      </div>

      {inquiries.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white border border-[#DCE7E2] text-center">
          <MailOpen className="w-8 h-8 text-[#9BC0B0] mx-auto mb-3" />
          <p className="text-sm font-semibold text-[#12352B]">No customer inquiries yet</p>
          <p className="text-xs text-[#648077] mt-1">
            Messages sent through the public Contact form will appear here securely.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {inquiries.map((inq) => (
            <article
              key={inq.id}
              className="p-5 rounded-2xl bg-white border border-[#DCE7E2] space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#12352B]">{inq.subject}</h3>
                  <p className="text-xs text-[#45665B] mt-0.5">
                    {inq.senderName} <span aria-hidden="true">·</span> {inq.senderContact}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="font-mono tabular-nums text-[#648077]">
                    {formatDisplayDate(inq.createdAt, true)}
                  </span>
                  <span
                    className={`font-semibold ${
                      inq.status === 'reviewed' ? 'text-[#065F46]' : 'text-[#92400E]'
                    }`}
                  >
                    {inq.status === 'reviewed' ? 'Reviewed' : 'New'}
                  </span>
                </div>
              </div>
              <p className="text-sm text-[#12352B] leading-relaxed whitespace-pre-wrap">
                {inq.message}
              </p>
              <div className="pt-2 border-t border-[#EEF3F0] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => toggleStatus(inq)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#064E3B] hover:underline"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {inq.status === 'reviewed' ? 'Mark new' : 'Mark reviewed'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(inq.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#991B1B] hover:underline"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
