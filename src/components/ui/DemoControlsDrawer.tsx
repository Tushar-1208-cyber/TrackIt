import React from 'react';
import {
  AlertTriangle,
  Clock,
  FastForward,
  Moon,
  RotateCcw,
  Sun,
  WifiOff,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTrackIt } from '../../lib/store';

export const DemoControlsDrawer: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const {
    timeOffsetMs,
    fastForwardHours,
    resetDemoData,
    darkMode,
    setDarkMode,
    isOffline,
    setIsOffline,
    simulateError,
    setSimulateError,
  } = useTrackIt();

  const offsetHours = Math.round(timeOffsetMs / 3_600_000);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Demo controls"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ y: 32, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 32, opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="relative z-10 w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-2xl p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-[var(--text-primary)]">
                  Demo &amp; Time Controls
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Test SLA breaches, escalation unlocks, and UI edge states
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close demo controls"
                className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center hover:bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {/* Time simulation */}
              <div className="rounded-xl bg-[var(--bg-surface-subtle)] p-3.5 border border-[var(--border-subtle)]">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                    <Clock className="w-4 h-4 text-[var(--text-royal)]" aria-hidden />
                    Simulated Clock Offset
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                    {offsetHours === 0 ? 'Live time' : `+${offsetHours}h`}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => fastForwardHours(6)}
                    className="min-h-[44px] px-3 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <FastForward className="w-3.5 h-3.5" aria-hidden />
                    +6 hours
                  </button>
                  <button
                    type="button"
                    onClick={() => fastForwardHours(24)}
                    className="min-h-[44px] px-3 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <FastForward className="w-3.5 h-3.5 text-[var(--text-orange)]" aria-hidden />
                    +1 day (24h)
                  </button>
                </div>
              </div>

              {/* Theme & State Toggles */}
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => setDarkMode(!darkMode)}
                  className="min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] flex items-center justify-between text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    {darkMode ? <Sun className="w-4 h-4 text-[#FFBC00]" /> : <Moon className="w-4 h-4 text-[var(--text-royal)]" />}
                    Appearance Theme
                  </span>
                  <span className="text-[var(--text-muted)]">{darkMode ? 'Dark' : 'Light'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsOffline(!isOffline)}
                  className="min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] flex items-center justify-between text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <WifiOff className="w-4 h-4 text-[var(--text-orange)]" />
                    Simulate Offline Banner
                  </span>
                  <span className={isOffline ? 'text-[var(--text-orange)] font-bold' : 'text-[var(--text-muted)]'}>
                    {isOffline ? 'ON' : 'OFF'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSimulateError(!simulateError)}
                  className="min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] flex items-center justify-between text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-[var(--digii-red-text)]" />
                    Simulate Network Error
                  </span>
                  <span className={simulateError ? 'text-[var(--digii-red-text)] font-bold' : 'text-[var(--text-muted)]'}>
                    {simulateError ? 'ON' : 'OFF'}
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  onClose();
                }}
                className="w-full min-h-[44px] rounded-xl bg-[#D60000] hover:bg-[#B80000] text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-4 h-4" aria-hidden />
                Reset all mock data &amp; clock
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
