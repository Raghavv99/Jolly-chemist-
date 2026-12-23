import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export interface ToastNotice {
  id: number;
  tone: 'success' | 'error';
  message: string;
}

export function ToastBanner({
  toast,
  onDismiss,
}: {
  toast: ToastNotice | null;
  onDismiss: () => void;
}) {
  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none no-print">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border bg-white shadow-lg ${
              toast.tone === 'success' ? 'border-[#A7F3D0]' : 'border-[#FECACA]'
            }`}
          >
            {toast.tone === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-[#065F46] shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-[#991B1B] shrink-0 mt-0.5" />
            )}
            <p className="text-sm text-[#12352B] flex-1 leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss notification"
              className="text-[#648077] hover:text-[#12352B] transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
