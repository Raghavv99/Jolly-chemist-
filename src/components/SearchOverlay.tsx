import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AvailabilityLabel } from '@/components/StatusLabel';
import { usePharmacy } from '@/context/PharmacyContext';
import { MEDICINE_CATEGORIES } from '@/types/pharmacy';

export function SearchOverlay() {
  const { searchOpen, setSearchOpen, medicines } = usePharmacy();
  const [queryText, setQueryText] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!searchOpen) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [searchOpen, setSearchOpen]);

  const results = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return medicines.slice(0, 6);
    return medicines
      .filter(
        (m) =>
          m.brandName.toLowerCase().includes(q) ||
          m.genericName.toLowerCase().includes(q) ||
          m.category.toLowerCase().includes(q) ||
          m.manufacturer.toLowerCase().includes(q),
      )
      .slice(0, 10);
  }, [medicines, queryText]);

  const jumpToDirectory = (prefill?: string) => {
    setSearchOpen(false);
    if (prefill) {
      window.dispatchEvent(new CustomEvent('jolly:search', { detail: prefill }));
    }
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(() => {
        document.querySelector('#medicines')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      document.querySelector('#medicines')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-[#062E22]/35 backdrop-blur-sm flex items-start justify-center px-4 pt-16 sm:pt-24"
          onClick={() => setSearchOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl bg-white rounded-2xl border border-[#DCE7E2] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Search medicines"
          >
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[#DCE7E2]">
              <Search className="w-5 h-5 text-[#064E3B] shrink-0" />
              <input
                ref={inputRef}
                type="search"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && queryText.trim()) {
                    jumpToDirectory(queryText.trim());
                  }
                }}
                placeholder="Search by brand name, generic salt, or category..."
                className="flex-1 text-base text-[#12352B] placeholder:text-[#648077] bg-transparent outline-none"
              />
              {queryText && (
                <button
                  type="button"
                  onClick={() => setQueryText('')}
                  className="text-xs font-medium text-[#648077] hover:text-[#12352B]"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#45665B] hover:bg-[#F2F7F4]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Category quick suggestions */}
            <div className="px-5 py-3 bg-[#FAFCFB] border-b border-[#DCE7E2] flex items-center gap-2 overflow-x-auto">
              <span className="text-xs text-[#648077] shrink-0">Browse:</span>
              {MEDICINE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setQueryText(cat)}
                  className="text-xs font-medium text-[#064E3B] hover:bg-[#ECFDF5] px-2.5 py-1 rounded-md border border-[#DCE7E2] bg-white whitespace-nowrap shrink-0 transition-colors"
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="max-h-[55vh] overflow-y-auto divide-y divide-[#EEF3F0]">
              {results.length === 0 ? (
                <div className="px-6 py-10 text-center">
                  <p className="text-sm font-medium text-[#12352B]">No matching records found</p>
                  <p className="text-xs text-[#648077] mt-1">
                    Try searching by generic salt name (for example, Paracetamol or Cetirizine).
                  </p>
                </div>
              ) : (
                results.map((med) => (
                  <button
                    key={med.id}
                    type="button"
                    onClick={() => jumpToDirectory(med.brandName)}
                    className="w-full text-left px-5 py-3.5 hover:bg-[#F2F7F4]/80 transition-colors flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#12352B] truncate">
                        {med.brandName}
                      </p>
                      <p className="text-xs text-[#45665B] truncate mt-0.5">
                        {med.genericName} <span aria-hidden="true">·</span> {med.category}
                      </p>
                    </div>
                    <AvailabilityLabel status={med.availability} isDemo={med.isDemo} />
                  </button>
                ))
              )}
            </div>

            <div className="px-5 py-3.5 bg-[#FAFCFB] border-t border-[#DCE7E2] flex flex-wrap items-center justify-between gap-3 text-xs text-[#648077]">
              <span>Information only — no diagnosis, dosage guidance, or online sales.</span>
              <button
                type="button"
                onClick={() => jumpToDirectory(queryText.trim())}
                className="inline-flex items-center gap-1 font-semibold text-[#064E3B] hover:underline whitespace-nowrap"
              >
                Open full directory
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
