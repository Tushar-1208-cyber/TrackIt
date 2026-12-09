import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { TrackItProvider } from './lib/store';
import { MobileDeviceShell } from './components/layout/MobileDeviceShell';
import { NewRequestSheet } from './components/student/NewRequestSheet';
import { RequestsHomePage } from './pages/student/RequestsHomePage';
import { RequestDetailPage } from './pages/student/RequestDetailPage';
import { NotificationsPage } from './pages/student/NotificationsPage';
import { ProfilePage } from './pages/student/ProfilePage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { CaseStudyPage } from './pages/CaseStudyPage';
import type { RequestType } from './types/trackit';

const StudentAppWrapper: React.FC<{
  children: React.ReactNode;
  onOpenNew: (type?: RequestType | null) => void;
  hideBottomNav?: boolean;
}> = ({ children, onOpenNew, hideBottomNav }) => (
  <MobileDeviceShell onOpenNewRequest={() => onOpenNew(null)} hideBottomNav={hideBottomNav}>
    {children}
  </MobileDeviceShell>
);

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

export function App() {
  const [newSheetOpen, setNewSheetOpen] = useState(false);
  const [initialType, setInitialType] = useState<RequestType | null>(null);

  const openNewSheet = (type: RequestType | null = null) => {
    setInitialType(type);
    setNewSheetOpen(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <TrackItProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route
              path="/"
              element={
                <StudentAppWrapper onOpenNew={openNewSheet}>
                  <RequestsHomePage onQuickCreate={(type) => openNewSheet(type)} />
                </StudentAppWrapper>
              }
            />
            <Route
              path="/requests/:id"
              element={
                <StudentAppWrapper onOpenNew={openNewSheet} hideBottomNav>
                  <RequestDetailPage />
                </StudentAppWrapper>
              }
            />
            <Route
              path="/notifications"
              element={
                <StudentAppWrapper onOpenNew={openNewSheet}>
                  <NotificationsPage />
                </StudentAppWrapper>
              }
            />
            <Route
              path="/profile"
              element={
                <StudentAppWrapper onOpenNew={openNewSheet}>
                  <ProfilePage />
                </StudentAppWrapper>
              }
            />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/case-study" element={<CaseStudyPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          <NewRequestSheet
            open={newSheetOpen}
            initialType={initialType}
            onClose={() => setNewSheetOpen(false)}
          />
        </BrowserRouter>
      </TrackItProvider>
    </MotionConfig>
  );
}

export default App;
