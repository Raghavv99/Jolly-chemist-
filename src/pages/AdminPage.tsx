import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Pill,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  UserRound,
  X,
  FileBadge2,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { AdminOverview } from '@/components/admin/AdminOverview';
import { AdminMedicines } from '@/components/admin/AdminMedicines';
import { AdminWeeklyUpdate } from '@/components/admin/AdminWeeklyUpdate';
import { AdminPharmacy } from '@/components/admin/AdminPharmacy';
import { AdminPharmacist } from '@/components/admin/AdminPharmacist';
import { AdminLicence } from '@/components/admin/AdminLicence';
import { AdminCompliance } from '@/components/admin/AdminCompliance';
import { AdminQrStudio } from '@/components/admin/AdminQrStudio';
import { AdminInquiries } from '@/components/admin/AdminInquiries';
import { ADMIN_EMAIL } from '@/config/defaultPharmacy';
import { useAuth } from '@/context/AuthContext';
import { usePharmacy } from '@/context/PharmacyContext';
import { fetchAdminStockLogs, fetchContactInquiries } from '@/services/pharmacyService';
import { ContactInquiry, StockUpdateLog } from '@/types/pharmacy';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'medicines', label: 'Medicines', icon: Pill },
  { id: 'weekly', label: 'Weekly Update', icon: CalendarClock },
  { id: 'pharmacy', label: 'Pharmacy', icon: Building2 },
  { id: 'pharmacist', label: 'Pharmacist', icon: UserRound },
  { id: 'licence', label: 'Drug Licence', icon: FileBadge2 },
  { id: 'compliance', label: 'Compliance', icon: ShieldCheck },
  { id: 'qr', label: 'QR & Poster', icon: QrCode },
  { id: 'inquiries', label: 'Inquiries', icon: Mail },
] as const;

export function AdminPage({
  onNotify,
}: {
  onNotify: (tone: 'success' | 'error', message: string) => void;
}) {
  const { user, authReady, isAdmin, authError, signInWithGoogle, logOut } = useAuth();
  const { config, refresh } = usePharmacy();
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logs, setLogs] = useState<StockUpdateLog[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);

  useEffect(() => {
    document.title = `Admin Console – ${config.businessName}`;
  }, [config.businessName]);

  const loadAdminExtras = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [l, i] = await Promise.all([
        fetchAdminStockLogs().catch(() => []),
        fetchContactInquiries().catch(() => []),
      ]);
      setLogs(l);
      setInquiries(i);
    } catch {
      // handled gracefully
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) void loadAdminExtras();
  }, [isAdmin, loadAdminExtras]);

  const handleDataChanged = async () => {
    await refresh();
    await loadAdminExtras();
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFCFB]">
        <p className="text-sm text-[#45665B]">Verifying session...</p>
      </div>
    );
  }

  // Unauthenticated gate
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFCFB] px-5 py-16">
        <div className="max-w-md w-full bg-white border border-[#DCE7E2] rounded-2xl p-8 text-center shadow-[0_12px_40px_rgba(6,78,59,0.06)]">
          <div className="flex justify-center mb-5">
            <BrandLogo className="w-11 h-11" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#043927]">
            {config.businessName} Admin
          </h1>
          <p className="text-sm text-[#45665B] mt-2 leading-relaxed">
            Authorized administrator sign-in to manage medicine stock, pharmacist disclosures, drug licence records, compliance checks, and counter QR posters.
          </p>

          <button
            type="button"
            onClick={signInWithGoogle}
            className="mt-7 w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl bg-[#064E3B] text-white text-sm font-semibold hover:bg-[#043927] transition-colors"
          >
            Sign in with Google
          </button>

          {authError && (
            <p className="mt-4 text-xs font-medium text-[#991B1B]">{authError}</p>
          )}

          <p className="mt-5 text-xs text-[#648077]">
            Public pharmacy pages never require login.
          </p>
          <Link
            to="/"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#064E3B] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to public website
          </Link>
        </div>
      </div>
    );
  }

  // Signed in but unauthorized account
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFCFB] px-5 py-16">
        <div className="max-w-md w-full bg-white border border-[#DCE7E2] rounded-2xl p-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#FEF2F2] text-[#991B1B] flex items-center justify-center mx-auto mb-5">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="font-display text-xl font-bold text-[#12352B]">Administrator access restricted</h1>
          <p className="text-sm text-[#45665B] mt-2 leading-relaxed">
            You are signed in as <span className="font-mono text-xs">{user.email}</span>. Only the authorized pharmacy administrator ({ADMIN_EMAIL}) can modify store records.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={logOut}
              className="px-4 py-2.5 rounded-lg border border-[#DCE7E2] text-xs font-semibold text-[#12352B] hover:bg-[#F2F7F4]"
            >
              Sign out
            </button>
            <Link
              to="/"
              className="px-4 py-2.5 rounded-lg bg-[#064E3B] text-white text-xs font-semibold hover:bg-[#043927]"
            >
              Go to public site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const currentTabLabel = TABS.find((t) => t.id === activeTab)?.label || 'Overview';
  const unreadCount = inquiries.filter((i) => i.status === 'new').length;

  return (
    <div className="min-h-screen bg-[#FAFCFB] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-white border-r border-[#DCE7E2] sticky top-0 h-screen">
        <div className="px-5 h-16 border-b border-[#DCE7E2] flex items-center gap-2.5">
          <BrandLogo className="w-7 h-7" />
          <span className="font-display text-base font-bold text-[#043927] truncate">
            {config.businessName}
          </span>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Admin navigation">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#064E3B] text-white'
                    : 'text-[#45665B] hover:bg-[#F2F7F4] hover:text-[#12352B]'
                }`}
              >
                <span className="flex items-center gap-2.5 whitespace-nowrap">
                  <Icon className="w-4 h-4 shrink-0" />
                  {tab.label}
                </span>
                {tab.id === 'inquiries' && unreadCount > 0 && (
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      active ? 'text-[#A7F3D0]' : 'text-[#92400E] font-semibold'
                    }`}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#DCE7E2] space-y-2.5">
          <p className="text-xs text-[#648077] truncate">{user.email}</p>
          <div className="flex items-center justify-between gap-2">
            <Link
              to="/"
              className="text-xs font-semibold text-[#064E3B] hover:underline"
            >
              Public site
            </Link>
            <button
              type="button"
              onClick={logOut}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#648077] hover:text-[#991B1B]"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#062E22]/40 backdrop-blur-sm flex"
          onClick={() => setSidebarOpen(false)}
        >
          <div
            className="w-64 bg-white h-full border-r border-[#DCE7E2] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 h-16 border-b border-[#DCE7E2] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <BrandLogo className="w-7 h-7" />
                <span className="font-display text-base font-bold text-[#043927]">Admin</span>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-lg text-[#648077]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                      active ? 'bg-[#064E3B] text-white' : 'text-[#45665B] hover:bg-[#F2F7F4]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-[#DCE7E2] flex items-center justify-between">
              <Link to="/" className="text-xs font-semibold text-[#064E3B]">
                Public site
              </Link>
              <button type="button" onClick={logOut} className="text-xs text-[#991B1B]">
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-[#DCE7E2] px-5 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#DCE7E2] text-[#12352B]"
              aria-label="Open admin menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <p className="text-sm text-[#648077] truncate">
              Admin <span className="mx-1.5">/</span>{' '}
              <span className="font-semibold text-[#12352B]">{currentTabLabel}</span>
            </p>
          </div>
          <Link
            to="/"
            className="text-xs font-semibold text-[#064E3B] hover:underline whitespace-nowrap shrink-0"
          >
            View public site
          </Link>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto">
          {activeTab === 'overview' && (
            <AdminOverview onNavigate={setActiveTab} recentLogs={logs} />
          )}
          {activeTab === 'medicines' && (
            <AdminMedicines onNotify={onNotify} onChanged={handleDataChanged} />
          )}
          {activeTab === 'weekly' && (
            <AdminWeeklyUpdate
              logs={logs}
              onNotify={onNotify}
              onChanged={handleDataChanged}
            />
          )}
          {activeTab === 'pharmacy' && (
            <AdminPharmacy onNotify={onNotify} onChanged={handleDataChanged} />
          )}
          {activeTab === 'pharmacist' && (
            <AdminPharmacist onNotify={onNotify} onChanged={handleDataChanged} />
          )}
          {activeTab === 'licence' && (
            <AdminLicence onNotify={onNotify} onChanged={handleDataChanged} />
          )}
          {activeTab === 'compliance' && <AdminCompliance onNavigate={setActiveTab} />}
          {activeTab === 'qr' && (
            <AdminQrStudio onNotify={onNotify} onChanged={handleDataChanged} />
          )}
          {activeTab === 'inquiries' && (
            <AdminInquiries
              inquiries={inquiries}
              onReload={loadAdminExtras}
              onNotify={onNotify}
            />
          )}
        </main>
      </div>
    </div>
  );
}
