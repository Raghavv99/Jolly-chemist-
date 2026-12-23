import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, LayoutGrid, List, Search, X } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { AvailabilityLabel } from '@/components/StatusLabel';
import { usePharmacy } from '@/context/PharmacyContext';
import { formatDisplayDate } from '@/lib/validation';
import { MEDICINE_CATEGORIES, MedicineCategory } from '@/types/pharmacy';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function MedicineDirectorySection() {
  const { medicines, inventoryMeta, loading } = usePharmacy();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | MedicineCategory>('All');
  const [selectedLetter, setSelectedLetter] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('table');

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (typeof detail === 'string') {
        setSearchQuery(detail);
        setSelectedCategory('All');
        setSelectedLetter('All');
      }
    };
    window.addEventListener('jolly:search', handler);
    return () => window.removeEventListener('jolly:search', handler);
  }, []);

  const hasDemoOnly = useMemo(
    () => medicines.length > 0 && medicines.every((m) => m.isDemo),
    [medicines],
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return medicines
      .filter((m) => {
        if (selectedCategory !== 'All' && m.category !== selectedCategory) return false;
        if (selectedLetter !== 'All') {
          const check = m.brandName.replace(/^Demo Sample —\s*/i, '').trim().toUpperCase();
          if (!check.startsWith(selectedLetter)) return false;
        }
        if (!q) return true;
        return (
          m.brandName.toLowerCase().includes(q) ||
          m.genericName.toLowerCase().includes(q) ||
          m.category.toLowerCase().includes(q) ||
          m.manufacturer.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.brandName.localeCompare(b.brandName));
  }, [medicines, searchQuery, selectedCategory, selectedLetter]);

  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    return filtered.slice(0, 4);
  }, [filtered, searchQuery]);

  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    medicines.forEach((m) => {
      const first = m.brandName.replace(/^Demo Sample —\s*/i, '').trim()[0]?.toUpperCase();
      if (first && ALPHABET.includes(first)) set.add(first);
    });
    return set;
  }, [medicines]);

  return (
    <section id="medicines" className="py-20 md:py-24 bg-[#FAFCFB] border-b border-[#DCE7E2]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <Reveal className="max-w-2xl">
            <p className="text-xs font-semibold text-[#0D7A5C] tracking-wide mb-2.5">
              02. Medicine Availability
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-[#043927] tracking-tight text-balance">
              Search medicines by brand, generic salt, or category
            </h2>
            <p className="mt-3 text-base text-[#45665B] leading-relaxed">
              Public availability directory requiring no login. Records show verified stock status only when updated by the store administrator.
            </p>
          </Reveal>

          <Reveal delay={0.08} className="shrink-0">
            <div className="px-4 py-3 rounded-xl bg-white border border-[#DCE7E2] text-left lg:text-right">
              <p className="text-xs text-[#648077]">Last verified stock update</p>
              <p className="text-sm font-semibold text-[#12352B] font-mono tabular-nums mt-0.5">
                {inventoryMeta.lastVerifiedStockUpdateAt
                  ? formatDisplayDate(inventoryMeta.lastVerifiedStockUpdateAt, true)
                  : 'Not yet published'}
              </p>
            </div>
          </Reveal>
        </div>

        {/* Clear warning when showing demo inventory */}
        {hasDemoOnly && (
          <Reveal delay={0.1} className="mt-8">
            <div className="p-4 sm:p-5 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#92400E] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#92400E]">
                  Demonstration catalog active — not verified store inventory
                </p>
                <p className="text-xs sm:text-sm text-[#78350F] mt-0.5 leading-relaxed">
                  The items listed below are sample DEMO records for testing search, filtering, and browsing. Actual medicine availability must be verified at the pharmacy counter until the administrator publishes live inventory.
                </p>
              </div>
            </div>
          </Reveal>
        )}

        {/* Search & Filter Toolbar */}
        <Reveal delay={0.12} className="mt-8 bg-white border border-[#DCE7E2] rounded-2xl p-4 sm:p-5">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#648077] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search brand name, generic salt (e.g. Paracetamol), or manufacturer..."
                className="w-full h-11 pl-10 pr-10 rounded-xl border border-[#DCE7E2] bg-[#FAFCFB] text-sm text-[#12352B] placeholder:text-[#648077] focus:bg-white focus:border-[#0D7A5C] outline-none transition-colors"
                aria-label="Filter medicines"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search query"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#648077] hover:text-[#12352B]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="inline-flex items-center p-1 bg-[#F2F7F4] rounded-xl border border-[#DCE7E2] self-start md:self-auto shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  viewMode === 'table'
                    ? 'bg-white text-[#064E3B] shadow-sm'
                    : 'text-[#45665B] hover:text-[#12352B]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                Table
              </button>
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  viewMode === 'cards'
                    ? 'bg-white text-[#064E3B] shadow-sm'
                    : 'text-[#45665B] hover:text-[#12352B]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                Cards
              </button>
            </div>
          </div>

          {/* Search suggestions */}
          {suggestions.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#648077]">
              <span>Suggestions:</span>
              {suggestions.map((s) => (
                <button
                  key={`sug-${s.id}`}
                  type="button"
                  onClick={() => setSearchQuery(s.genericName)}
                  className="text-[#064E3B] hover:underline font-medium"
                >
                  {s.genericName.split('(')[0].trim()}
                </button>
              ))}
            </div>
          )}

          {/* Category segmented filter tabs */}
          <div className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1">
            {(['All', ...MEDICINE_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors border ${
                  selectedCategory === cat
                    ? 'bg-[#064E3B] text-white border-[#064E3B]'
                    : 'bg-[#FAFCFB] text-[#45665B] border-[#DCE7E2] hover:bg-[#ECFDF5] hover:text-[#064E3B]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Alphabetical browsing strip */}
          <div className="mt-3 pt-3 border-t border-[#EEF3F0] flex items-center gap-1 overflow-x-auto">
            <button
              type="button"
              onClick={() => setSelectedLetter('All')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium shrink-0 transition-colors ${
                selectedLetter === 'All'
                  ? 'bg-[#ECFDF5] text-[#064E3B] font-semibold'
                  : 'text-[#648077] hover:text-[#12352B]'
              }`}
            >
              A–Z
            </button>
            {ALPHABET.map((letter) => {
              const hasItems = availableLetters.has(letter);
              return (
                <button
                  key={letter}
                  type="button"
                  disabled={!hasItems}
                  onClick={() => setSelectedLetter(letter)}
                  className={`w-7 h-7 rounded-md text-xs font-mono tabular-nums shrink-0 transition-colors ${
                    selectedLetter === letter
                      ? 'bg-[#064E3B] text-white font-semibold'
                      : hasItems
                        ? 'text-[#12352B] hover:bg-[#ECFDF5]'
                        : 'text-[#B5C6BF] cursor-not-allowed'
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Results Count */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#648077]">
          <p className="tabular-nums">
            Showing <span className="font-semibold text-[#12352B]">{filtered.length}</span> of{' '}
            <span className="font-semibold text-[#12352B]">{medicines.length}</span> catalog entries
          </p>
          {(searchQuery || selectedCategory !== 'All' || selectedLetter !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setSelectedLetter('All');
              }}
              className="font-medium text-[#064E3B] hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Loading skeleton */}
        {loading ? (
          <div className="mt-4 space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-14 rounded-xl bg-white border border-[#DCE7E2] animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-4 p-12 rounded-2xl bg-white border border-[#DCE7E2] text-center">
            <p className="text-base font-semibold text-[#12352B]">No medicines match your current filter</p>
            <p className="text-sm text-[#45665B] mt-1">
              Clear your search text or switch categories to browse the directory.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table view (auto-cards on small mobile screens for crisp readability) */}
            <div className={`mt-4 ${viewMode === 'table' ? 'hidden md:block' : 'hidden'}`}>
              <div className="bg-white border border-[#DCE7E2] rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#DCE7E2] bg-[#F2F7F4]/70 text-xs font-semibold text-[#45665B]">
                        <th className="py-3.5 px-5">Brand / Listing</th>
                        <th className="py-3.5 px-4">Generic Name / Salt</th>
                        <th className="py-3.5 px-4">Category</th>
                        <th className="py-3.5 px-4">Form &amp; Pack</th>
                        <th className="py-3.5 px-4">Availability</th>
                        <th className="py-3.5 px-5 text-right">Updated</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF3F0] text-sm">
                      {filtered.map((med) => (
                        <tr
                          key={med.id}
                          className="hover:bg-[#FAFCFB] transition-colors"
                        >
                          <td className="py-3.5 px-5">
                            <p className="font-semibold text-[#12352B]">{med.brandName}</p>
                            <p className="text-xs text-[#648077] mt-0.5">{med.manufacturer}</p>
                          </td>
                          <td className="py-3.5 px-4 text-[#45665B] max-w-xs">{med.genericName}</td>
                          <td className="py-3.5 px-4 text-[#45665B] whitespace-nowrap">{med.category}</td>
                          <td className="py-3.5 px-4 text-[#45665B] whitespace-nowrap">
                            {[med.dosageForm, med.packSize].filter(Boolean).join(' · ') || '—'}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <AvailabilityLabel status={med.availability} isDemo={med.isDemo} />
                          </td>
                          <td className="py-3.5 px-5 text-right font-mono tabular-nums text-xs text-[#648077] whitespace-nowrap">
                            {med.isDemo
                              ? 'DEMO'
                              : formatDisplayDate(med.lastStockUpdatedAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Cards view (always shown on mobile, or on desktop when Cards tab selected) */}
            <div
              className={`mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 ${
                viewMode === 'table' ? 'md:hidden' : ''
              }`}
            >
              {filtered.map((med, idx) => (
                <motion.article
                  key={med.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.35, delay: Math.min(idx * 0.03, 0.25) }}
                  className="p-5 rounded-2xl bg-white border border-[#DCE7E2] hover:border-[#0D7A5C]/50 transition-colors flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#648077] mb-2">
                      <span>{med.category}</span>
                      <span className="font-mono tabular-nums">
                        {med.isDemo ? 'DEMO' : formatDisplayDate(med.lastStockUpdatedAt)}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-[#12352B] leading-snug">
                      {med.brandName}
                    </h3>
                    <p className="text-sm text-[#45665B] mt-1 leading-snug">{med.genericName}</p>
                    <p className="text-xs text-[#648077] mt-2">
                      {[med.manufacturer, med.dosageForm, med.packSize].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#EEF3F0] flex items-center justify-between gap-2">
                    <AvailabilityLabel status={med.availability} isDemo={med.isDemo} />
                  </div>
                </motion.article>
              ))}
            </div>
          </>
        )}

        <p className="mt-6 text-xs text-[#648077] leading-relaxed max-w-3xl">
          Informational disclaimer: This directory does not provide medical diagnosis, dosage recommendations, or online prescription dispensing. Please consult a qualified physician for medical advice and present valid prescriptions at the licensed retail counter as required under Indian drug regulations.
        </p>
      </div>
    </section>
  );
}
