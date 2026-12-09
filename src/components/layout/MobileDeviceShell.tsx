import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  ClipboardList,
  HelpCircle,
  LayoutDashboard,
  Moon,
  Plus,
  Smartphone,
  Sun,
  User,
  WifiOff,
} from 'lucide-react';
import { useTrackIt } from '../../lib/store';
import { DemoControlsDrawer } from '../ui/DemoControlsDrawer';

interface MobileDeviceShellProps {
  children: React.ReactNode;
  onOpenNewRequest: () => void;
  hideBottomNav?: boolean;
}

export const MobileDeviceShell: React.FC<MobileDeviceShellProps> = ({
  children,
  onOpenNewRequest,
  hideBottomNav = false,
}) => {
  const location = useLocation();
  const { notifications, muteLowPriority, isOffline, timeOffsetMs, darkMode, setDarkMode } =
    useTrackIt();
  const [demoOpen, setDemoOpen] = useState(false);

  const unreadCount = notifications.filter(
    (n) => !n.read && (!muteLowPriority || n.priority !== 'low')
  ).length;

  const isRequests = location.pathname === '/' || location.pathname.startsWith('/requests');
  const isNotifications = location.pathname === '/notifications';
  const isProfile = location.pathname === '/profile';

  const offsetHours = Math.round(timeOffsetMs / 3_600_000);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] flex flex-col items-center justify-start sm:py-5 sm:px-4">
      {/* Desktop Top Switcher Bar (hidden on mobile screens) */}
      <header className="hidden sm:flex items-center justify-between w-full max-w-[920px] mb-4 px-4 py-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm">
        <div className="flex items-center gap-2.5">
          <span className="text-base font-extrabold tracking-tight text-[var(--text-heading)]">
            TrackIt
          </span>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)]">
            Student Mobile Prototype (390×844)
          </span>
          {offsetHours > 0 && (
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FFBC00] text-[#1A1400]">
              +{offsetHours}h simulated
            </span>
          )}
        </div>

        <nav className="flex items-center gap-1.5" aria-label="Prototype views">
          <Link
            to="/"
            className="min-h-[36px] px-3 rounded-xl bg-[#003399] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Smartphone className="w-3.5 h-3.5" aria-hidden />
            Student
          </Link>
          <Link
            to="/admin"
            className="min-h-[36px] px-3 rounded-xl hover:bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <LayoutDashboard className="w-3.5 h-3.5" aria-hidden />
            Admin Queue
          </Link>
          <Link
            to="/case-study"
            className="min-h-[36px] px-3 rounded-xl hover:bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden />
            Case Study
          </Link>
          <button
            type="button"
            onClick={() => setDarkMode(!darkMode)}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="min-w-[36px] min-h-[36px] rounded-xl hover:bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] flex items-center justify-center cursor-pointer"
          >
            {darkMode ? <Sun className="w-4 h-4 text-[#FFBC00]" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setDemoOpen(true)}
            aria-label="Open demo controls"
            className="min-w-[36px] min-h-[36px] rounded-xl hover:bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] flex items-center justify-center cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </nav>
      </header>

      {/* Mobile Device Frame: Full-screen on <640px, 390x844 centered frame on desktop */}
      <div className="relative w-full h-[100dvh] sm:w-[390px] sm:h-[844px] bg-[var(--bg-app)] sm:rounded-[40px] sm:border-[6px] sm:border-[#1B2030] dark:sm:border-[#2C3347] sm:shadow-[0_24px_60px_rgba(16,20,35,0.18)] flex flex-col overflow-hidden">
        {/* Subtle Status Bar on desktop frame */}
        <div className="hidden sm:flex items-center justify-between px-6 pt-2.5 pb-1.5 bg-[var(--bg-surface)] text-[11px] font-semibold text-[var(--text-primary)] shrink-0 select-none">
          <span>9:41</span>
          <div className="w-20 h-4 rounded-full bg-[#1B2030] dark:bg-[#090B10]" aria-hidden />
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setDemoOpen(true)}
              aria-label="Open demo controls"
              className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Offline Banner */}
        {isOffline && (
          <div
            role="status"
            className="px-4 py-2 bg-[#FFBC00] text-[#1A1400] text-xs font-semibold flex items-center justify-center gap-2 shrink-0"
          >
            <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden />
            <span>You’re offline — showing cached request timelines</span>
          </div>
        )}

        {/* Main Scrollable Viewport */}
        <main className="flex-1 overflow-y-auto no-scrollbar flex flex-col">
          <div className="flex-1">{children}</div>
          <footer className="px-4 py-4 text-center text-[11px] text-[var(--text-muted)]">
            Unofficial student concept for Digiicampus, not affiliated with Digii.
          </footer>
        </main>

        {/* Bottom Navigation */}
        {!hideBottomNav && (
          <nav
            aria-label="Student app navigation"
            className="shrink-0 bg-[var(--bg-surface)] border-t border-[var(--border-subtle)] px-2 pt-1.5 pb-2 sm:pb-3 flex items-center justify-around relative z-20"
          >
            <Link
              to="/"
              className={`min-w-[64px] min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold transition-colors ${
                isRequests
                  ? 'text-[var(--text-heading)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <ClipboardList className="w-5 h-5" aria-hidden />
              <span>Requests</span>
            </Link>

            <button
              type="button"
              onClick={onOpenNewRequest}
              aria-label="Create new request"
              className="min-w-[56px] min-h-[44px] -mt-5 px-4 rounded-2xl bg-[#D60000] hover:bg-[#B80000] active:scale-95 text-white shadow-lg shadow-[#FF0000]/25 flex items-center justify-center gap-1 transition-all cursor-pointer"
            >
              <Plus className="w-5 h-5 stroke-[2.5]" aria-hidden />
              <span className="text-xs font-bold">New</span>
            </button>

            <Link
              to="/notifications"
              className={`relative min-w-[64px] min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold transition-colors ${
                isNotifications
                  ? 'text-[var(--text-heading)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <div className="relative">
                <Bell className="w-5 h-5" aria-hidden />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#D60000] text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </div>
              <span>Alerts</span>
            </Link>

            <Link
              to="/profile"
              className={`min-w-[64px] min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold transition-colors ${
                isProfile
                  ? 'text-[var(--text-heading)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <User className="w-5 h-5" aria-hidden />
              <span>Profile</span>
            </Link>
          </nav>
        )}
      </div>

      <DemoControlsDrawer open={demoOpen} onClose={() => setDemoOpen(false)} />
    </div>
  );
};
