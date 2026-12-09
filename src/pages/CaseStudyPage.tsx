import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  LayoutDashboard,
  Moon,
  Smartphone,
  Sun,
} from 'lucide-react';
import { useTrackIt } from '../lib/store';
import { StatusChip } from '../components/ui/StatusChip';
import { REQUEST_TYPE_META, TypeIconPill } from '../components/ui/brandMeta';
import type { RequestStatus, RequestType } from '../types/trackit';

const PALETTE_TOKENS = [
  { name: 'Primary Red', hex: '#FF0000', note: 'Primary action accent (use #C40000 for small text)' },
  { name: 'Royal Blue', hex: '#003399', note: 'Headings & structural emphasis' },
  { name: 'Blue', hex: '#0098FF', note: 'Certificate category & Submitted status' },
  { name: 'Purple', hex: '#8A40FF', note: 'Gate Pass category & Escalated status' },
  { name: 'Orange', hex: '#FF5500', note: 'Grievance category & Needs Action' },
  { name: 'Pink', hex: '#FF0086', note: 'Hostel category' },
  { name: 'Green', hex: '#00D647', note: 'No-Dues category & Approved status' },
  { name: 'Yellow', hex: '#FFBC00', note: 'In Review fill (paired with dark text)' },
];

export const CaseStudyPage: React.FC = () => {
  const { darkMode, setDarkMode } = useTrackIt();

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[var(--bg-surface)]/95 backdrop-blur-md border-b border-[var(--border-subtle)] px-4 lg:px-8 py-3">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="text-lg font-extrabold tracking-tight text-[var(--text-heading)]">
              TrackIt
            </span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#8A40FF]/12 text-[var(--text-purple)] inline-flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" aria-hidden />
              UI/UX Case Study
            </span>
          </div>

          <nav className="flex items-center gap-2" aria-label="Case study navigation">
            <Link
              to="/"
              className="min-h-[38px] px-3.5 rounded-xl bg-[#D60000] text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Smartphone className="w-3.5 h-3.5" aria-hidden />
              Open Mobile Prototype
            </Link>
            <Link
              to="/admin"
              className="min-h-[38px] px-3.5 rounded-xl bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <LayoutDashboard className="w-3.5 h-3.5" aria-hidden />
              Admin Queue
            </Link>
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              aria-label="Toggle dark mode"
              className="min-w-[38px] min-h-[38px] rounded-xl bg-[var(--bg-surface-subtle)] flex items-center justify-center cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#FFBC00]" /> : <Moon className="w-4 h-4" />}
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 lg:px-8 py-10 space-y-14">
        {/* Hero */}
        <section className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#003399]/10 text-[var(--text-royal)] text-xs font-bold">
            Unofficial Student Concept for Digiicampus
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)] leading-tight">
            TrackIt: Making Campus Service Requests Trackable Like a Parcel
          </h1>
          <p className="text-base text-[var(--text-secondary)] max-w-3xl leading-relaxed">
            Students submit certificates, gate passes, grievances, bonafide letters, hostel requests, and no-dues forms through centralized campus workflows—but once submitted, visibility disappears. TrackIt introduces parcel-grade timelines, transparent SLA countdowns, and safe escalation paths.
          </p>
        </section>

        {/* 1. Problem & 2. Users */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-3">
            <h2 className="text-lg font-extrabold text-[var(--text-heading)]">1. The Problem</h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              After submitting a service request, students face a black box: they cannot see which desk currently holds their request, how long it has been pending against expected SLAs, or whether an office is waiting on them for a missing document. This leads to repeated physical counter visits and ad-hoc follow-ups.
            </p>
          </div>

          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-3">
            <h2 className="text-lg font-extrabold text-[var(--text-heading)]">2. Target Users</h2>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li>
                <strong className="text-[var(--text-primary)]">Students (Mobile-first):</strong> Need calm, reassuring visibility into where their request sits, expected completion dates, and safe ways to nudge or escalate without spamming staff.
              </li>
              <li>
                <strong className="text-[var(--text-primary)]">Campus Admins &amp; Approvers (Desktop):</strong> Need an SLA-prioritized queue highlighting what is breaching soon, quick approve/ask-info/reject actions, and bottleneck visibility.
              </li>
            </ul>
          </div>
        </section>

        {/* 3. Research Insights (Placeholder) */}
        <section className="rounded-2xl bg-[#FFBC00]/12 border border-[#FFBC00]/45 p-6 space-y-3">
          <h2 className="text-lg font-extrabold text-[var(--text-primary)]">3. Research Insights</h2>
          <p className="text-sm text-[var(--text-primary)] font-medium">
            [ADD MY REAL INTERVIEW FINDINGS]
          </p>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Placeholder reserved for primary student &amp; office-staff interview notes, observed campus counter bottlenecks, and survey synthesis. No fabricated metrics or quotes are included.
          </p>
        </section>

        {/* 4. User Flows */}
        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-[var(--text-heading)]">4. User Flows (Student &amp; Admin)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-3">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Student Flow</h3>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                {['Requests Home', 'Quick-Start / New Sheet', 'Dynamic Form + Path Preview', 'Live Parcel Timeline', 'Remind (24h) / Escalate (Post-SLA)'].map((node, i, arr) => (
                  <React.Fragment key={node}>
                    <span className="px-2.5 py-1.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
                      {node}
                    </span>
                    {i < arr.length - 1 && <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />}
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-3">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Admin Flow</h3>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                {['SLA-Sorted Queue', 'Inspect Breaching Soon', 'Open Side Drawer', 'Approve / Ask Info / Reject', 'Live Update to Student Timeline'].map((node, i, arr) => (
                  <React.Fragment key={node}>
                    <span className="px-2.5 py-1.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
                      {node}
                    </span>
                    {i < arr.length - 1 && <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. Information Architecture */}
        <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-3">
          <h2 className="text-xl font-extrabold text-[var(--text-heading)]">5. Information Architecture</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[var(--bg-surface-subtle)] space-y-1.5">
              <div className="font-bold text-[var(--text-primary)]">Student App (390×844)</div>
              <ul className="space-y-1 text-[var(--text-secondary)]">
                <li>• Requests (Active / Completed / All)</li>
                <li>• New Request (Guided 3-step sheet)</li>
                <li>• Request Detail (Timeline, SLA, Chat, QR/PDF)</li>
                <li>• Alerts (Actionable pinned + collapsed nudges)</li>
                <li>• Profile &amp; Demo Controls</li>
              </ul>
            </div>
            <div className="p-4 rounded-xl bg-[var(--bg-surface-subtle)] space-y-1.5">
              <div className="font-bold text-[var(--text-primary)]">Admin Web (/admin)</div>
              <ul className="space-y-1 text-[var(--text-secondary)]">
                <li>• KPI Strip (Open, Due 24h, Breached, Avg)</li>
                <li>• Sortable / Filterable Queue Table</li>
                <li>• Side Drawer (Approve, Ask Info, Reject, Notes)</li>
                <li>• Step Bottleneck Bar Chart</li>
              </ul>
            </div>
            <div className="p-4 rounded-xl bg-[var(--bg-surface-subtle)] space-y-1.5">
              <div className="font-bold text-[var(--text-primary)]">Shared Workflow Engine</div>
              <ul className="space-y-1 text-[var(--text-secondary)]">
                <li>• Typed 6-workflow definitions</li>
                <li>• Real-time SLA &amp; breach computation</li>
                <li>• 24h per-step remind rate limiter</li>
                <li>• Shared localStorage live sync</li>
              </ul>
            </div>
          </div>
        </section>

        {/* 6. Low-Fi Wireframes */}
        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-[var(--text-heading)]">6. Low-Fi Wireframes</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                title: 'Requests Home (Mobile)',
                blocks: ['Greeting + Active Count', '6-Type Quick Start Grid', 'Active / Completed Tabs', 'Card: Status + Owner + Stepper + SLA'],
              },
              {
                title: 'Request Detail (Hero)',
                blocks: ['Where It Is Now + SLA Bar', 'Remind (24h) | Escalate (SLA+)', 'Vertical Parcel Timeline', 'Owner Message Thread'],
              },
              {
                title: 'Admin Queue (Desktop)',
                blocks: ['4 KPI Cards', 'Queue Table (SLA-sorted)', 'Side Drawer: Approve / Ask / Reject', 'Bottleneck Horizontal Bars'],
              },
            ].map((wf) => (
              <div
                key={wf.title}
                className="rounded-2xl bg-[var(--bg-surface)] border-2 border-dashed border-[var(--border-strong)] p-4 space-y-2.5"
              >
                <div className="text-xs font-bold text-[var(--text-primary)]">{wf.title}</div>
                {wf.blocks.map((b) => (
                  <div
                    key={b}
                    className="rounded-lg bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] px-3 py-2 text-[11px] font-medium text-[var(--text-secondary)]"
                  >
                    {b}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </section>

        {/* 7. Design System */}
        <section className="space-y-5">
          <h2 className="text-xl font-extrabold text-[var(--text-heading)]">7. Design System &amp; Accessibility</h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {PALETTE_TOKENS.map((t) => (
              <div
                key={t.name}
                className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3 space-y-2"
              >
                <div
                  className="h-10 w-full rounded-xl border border-black/10"
                  style={{ backgroundColor: t.hex }}
                />
                <div className="text-xs font-bold text-[var(--text-primary)]">{t.name}</div>
                <div className="text-[11px] font-mono text-[var(--text-muted)]">{t.hex}</div>
                <div className="text-[11px] text-[var(--text-secondary)] leading-snug">{t.note}</div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Status System (Colour + Icon + Label)
            </div>
            <div className="flex flex-wrap gap-2">
              {(['submitted', 'in_review', 'needs_action', 'approved', 'rejected', 'escalated'] as RequestStatus[]).map((s) => (
                <StatusChip key={s} status={s} />
              ))}
            </div>

            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] pt-2">
              Categorical Request Types
            </div>
            <div className="flex flex-wrap gap-3">
              {(Object.keys(REQUEST_TYPE_META) as RequestType[]).map((t) => (
                <div key={t} className="flex items-center gap-2 text-xs font-semibold">
                  <TypeIconPill type={t} size="sm" />
                  <span>{REQUEST_TYPE_META[t].label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 8. Learnings & Next Steps */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-[#FFBC00]/12 border border-[#FFBC00]/45 p-6 space-y-2">
            <h2 className="text-lg font-extrabold text-[var(--text-primary)]">8. Learnings</h2>
            <p className="text-sm font-medium text-[var(--text-primary)]">
              [ADD MY REAL INTERVIEW FINDINGS]
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              Add usability testing observations after walking students and staff through the live prototype.
            </p>
          </div>

          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-2">
            <h2 className="text-lg font-extrabold text-[var(--text-heading)]">9. Next Steps</h2>
            <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
              <li>• Validate SLA thresholds per campus department with Academic &amp; Hostel offices.</li>
              <li>• Connect WhatsApp / push notification opt-in for high-priority "Needs action" alerts.</li>
              <li>• Test QR Gate Pass scanning flow with campus security guards.</li>
            </ul>
          </div>
        </section>
      </main>

      <footer className="py-6 text-center text-xs text-[var(--text-muted)] border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        Unofficial student concept for Digiicampus, not affiliated with Digii.
      </footer>
    </div>
  );
};
