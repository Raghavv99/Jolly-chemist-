import { useCallback, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ToastBanner, ToastNotice } from '@/components/Toast';
import { AuthProvider } from '@/context/AuthContext';
import { PharmacyProvider } from '@/context/PharmacyContext';
import { HomePage } from '@/pages/HomePage';
import { LegalPage } from '@/pages/LegalPage';
import { AdminPage } from '@/pages/AdminPage';

export default function App() {
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const timerRef = useRef<number | null>(null);

  const notify = useCallback((tone: 'success' | 'error', message: string) => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setToast({ id: Date.now(), tone, message });
    timerRef.current = window.setTimeout(() => setToast(null), 4500);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <PharmacyProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<HomePage onNotify={notify} />} />
                <Route path="/privacy" element={<LegalPage kind="privacy" />} />
                <Route path="/terms" element={<LegalPage kind="terms" />} />
                <Route path="/disclaimer" element={<LegalPage kind="disclaimer" />} />
                <Route path="/admin" element={<AdminPage onNotify={notify} />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
            </BrowserRouter>
          </PharmacyProvider>
        </AuthProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
