import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Search, X } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { usePharmacy } from '@/context/PharmacyContext';

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Medicines', href: '#medicines' },
  { label: 'Pharmacist', href: '#pharmacist' },
  { label: 'Licence', href: '#licence' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar() {
  const { config, setSearchOpen } = usePharmacy();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(() => {
        const el = document.querySelector(href);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${
          scrolled
            ? 'glass-surface border-b border-[#DCE7E2]/90 shadow-[0_4px_24px_rgba(6,78,59,0.05)]'
            : 'bg-[#FAFCFB]/90 border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 md:h-[72px] flex items-center justify-between gap-8">
          {/* Zone 1: Clean single-line brand wordmark */}
          <Link
            to="/"
            onClick={() => {
              setMobileOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 text-[#064E3B] whitespace-nowrap shrink-0 focus-visible:rounded-md"
          >
            <BrandLogo className="w-8 h-8 shrink-0" />
            <span className="font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0">
              {config.businessName}
            </span>
          </Link>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#45665B]"
          >
            {NAV_LINKS.map((item) => (
              <button
                key={item.href}
                type="button"
                onClick={() => handleNavClick(item.href)}
                className="relative py-1 hover:text-[#064E3B] transition-colors whitespace-nowrap shrink-0 group"
              >
                {item.label}
                <span className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#064E3B] scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-left" />
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#064E3B] text-white text-sm font-medium hover:bg-[#043927] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
              aria-label="Search medicines"
            >
              <Search className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Search</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#DCE7E2] text-[#12352B] bg-white hover:bg-[#F2F7F4] transition-colors"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-x-0 top-16 z-30 md:hidden bg-white/98 backdrop-blur-md border-b border-[#DCE7E2] shadow-lg"
          >
            <nav className="px-5 py-5 flex flex-col gap-1" aria-label="Mobile navigation">
              {NAV_LINKS.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => handleNavClick(item.href)}
                  className="w-full text-left px-3 py-3 rounded-lg text-base font-medium text-[#12352B] hover:bg-[#F2F7F4] transition-colors"
                >
                  {item.label}
                </button>
              ))}
              <div className="mt-3 pt-3 border-t border-[#DCE7E2] flex items-center justify-between px-3">
                <span className="text-xs text-[#648077]">No login required</span>
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="text-xs font-medium text-[#064E3B] hover:underline"
                >
                  Admin Console
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
