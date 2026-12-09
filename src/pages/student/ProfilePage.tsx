import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Building2,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  Moon,
  Sun,
} from 'lucide-react';
import { CURRENT_STUDENT } from '../../data/seedRequests';
import { useTrackIt } from '../../lib/store';
import { DemoControlsDrawer } from '../../components/ui/DemoControlsDrawer';

export const ProfilePage: React.FC = () => {
  const { darkMode, setDarkMode } = useTrackIt();
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <div className="px-4 pt-4 pb-6 space-y-5">
      <h1 className="text-xl font-extrabold text-[var(--text-primary)]">Student Profile</h1>

      {/* Identity Card */}
      <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 flex items-center gap-3.5">
        <div className="w-12 h-12 rounded-2xl bg-[#003399] text-white font-extrabold text-base flex items-center justify-center shrink-0">
          AS
        </div>
        <div className="min-w-0">
          <div className="text-base font-extrabold text-[var(--text-primary)] truncate">
            {CURRENT_STUDENT.name}
          </div>
          <div className="text-xs font-semibold text-[var(--text-secondary)]">
            {CURRENT_STUDENT.usn} • {CURRENT_STUDENT.semester}
          </div>
          <div className="text-[11px] text-[var(--text-muted)] truncate">
            {CURRENT_STUDENT.email}
          </div>
        </div>
      </div>

      {/* Campus Details */}
      <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 space-y-3 text-xs">
        <div className="flex items-center gap-2.5 text-[var(--text-primary)]">
          <GraduationCap className="w-4 h-4 text-[var(--text-royal)] shrink-0" aria-hidden />
          <span>{CURRENT_STUDENT.program}</span>
        </div>
        <div className="flex items-center gap-2.5 text-[var(--text-primary)]">
          <Building2 className="w-4 h-4 text-[var(--text-pink)] shrink-0" aria-hidden />
          <span>{CURRENT_STUDENT.hostelBlock}</span>
        </div>
      </div>

      {/* Preferences & Prototype Switcher */}
      <div className="space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Preferences &amp; Prototype Views
        </h2>

        <button
          type="button"
          onClick={() => setDarkMode(!darkMode)}
          className="w-full min-h-[48px] px-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between text-xs font-bold text-[var(--text-primary)] cursor-pointer"
        >
          <span className="inline-flex items-center gap-2.5">
            {darkMode ? <Sun className="w-4 h-4 text-[#FFBC00]" /> : <Moon className="w-4 h-4 text-[var(--text-royal)]" />}
            Dark Theme
          </span>
          <span className="text-[var(--text-muted)]">{darkMode ? 'Enabled' : 'Off'}</span>
        </button>

        <button
          type="button"
          onClick={() => setDemoOpen(true)}
          className="w-full min-h-[48px] px-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between text-xs font-bold text-[var(--text-primary)] cursor-pointer"
        >
          <span className="inline-flex items-center gap-2.5">
            <HelpCircle className="w-4 h-4 text-[var(--text-orange)]" />
            Demo &amp; Time Controls
          </span>
          <span className="text-[var(--text-muted)]">Fast-forward SLA</span>
        </button>

        <Link
          to="/admin"
          className="w-full min-h-[48px] px-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between text-xs font-bold text-[var(--text-primary)]"
        >
          <span className="inline-flex items-center gap-2.5">
            <LayoutDashboard className="w-4 h-4 text-[var(--text-blue)]" />
            Open Admin Queue (/admin)
          </span>
          <span className="text-[var(--text-muted)]">Desktop</span>
        </Link>

        <Link
          to="/case-study"
          className="w-full min-h-[48px] px-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between text-xs font-bold text-[var(--text-primary)]"
        >
          <span className="inline-flex items-center gap-2.5">
            <BookOpen className="w-4 h-4 text-[var(--text-purple)]" />
            UX Case Study (/case-study)
          </span>
          <span className="text-[var(--text-muted)]">Portfolio</span>
        </Link>
      </div>

      <DemoControlsDrawer open={demoOpen} onClose={() => setDemoOpen(false)} />
    </div>
  );
};
