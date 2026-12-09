import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDownUp,
  BarChart3,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  MessageSquarePlus,
  Moon,
  Search,
  Smartphone,
  Sun,
  UserCog,
  X,
  XCircle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  formatDurationCompact,
  formatTimestamp,
  getActiveStep,
  getAvgResolutionHours,
  getBottleneckStats,
  getStepSlaRemainingMs,
  isBreachingSoon,
  isStepSlaBreached,
  isTerminalStatus,
} from '../../lib/sla';
import { useTrackIt } from '../../lib/store';
import { REQUEST_TYPE_LIST } from '../../lib/workflows';
import { REQUEST_TYPE_META, TypeIconPill } from '../../components/ui/brandMeta';
import { StatusChip } from '../../components/ui/StatusChip';
import { DemoControlsDrawer } from '../../components/ui/DemoControlsDrawer';
import type { RequestType, ServiceRequest } from '../../types/trackit';

const REJECTION_TEMPLATES = [
  'Incomplete supporting document attached.',
  'Fee clearance pending in Accounts ledger.',
  'Request outside current semester policy.',
];

const ASSIGNEE_OPTIONS = [
  'Academic Office',
  'Prof. Kavitha Rao',
  'Dr. Arvind Nair',
  'Ramesh Kulkarni',
  'Accounts Office',
  'Dr. Priya Menon',
  'Meera Iyer',
];

export const AdminDashboardPage: React.FC = () => {
  const {
    requests,
    nowMs,
    timeOffsetMs,
    darkMode,
    setDarkMode,
    adminApproveStep,
    adminRejectRequest,
    adminAskForInfo,
    adminReassignStep,
    adminAddInternalNote,
  } = useTrackIt();

  const [demoOpen, setDemoOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'breached' | 'needs_action' | 'completed'>('open');
  const [typeFilter, setTypeFilter] = useState<RequestType | 'all'>('all');
  const [sortBy, setSortBy] = useState<'sla' | 'age'>('sla');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Drawer action state
  const [approveNote, setApproveNote] = useState('');
  const [askQuestion, setAskQuestion] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [actionMode, setActionMode] = useState<'approve' | 'ask' | 'reject' | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const selectedRequest: ServiceRequest | null = useMemo(
    () => requests.find((r) => r.id === selectedId) ?? null,
    [requests, selectedId]
  );

  const kpis = useMemo(() => {
    const open = requests.filter((r) => !isTerminalStatus(r.status));
    const breached = open.filter((r) => isStepSlaBreached(r, nowMs));
    const dueToday = open.filter((r) => {
      const rem = getStepSlaRemainingMs(getActiveStep(r), nowMs);
      return rem >= 0 && rem <= 24 * 3_600_000;
    });
    const avgHours = getAvgResolutionHours(requests);
    return {
      openCount: open.length,
      dueTodayCount: dueToday.length,
      breachedCount: breached.length,
      avgHours,
    };
  }, [requests, nowMs]);

  const bottlenecks = useMemo(() => getBottleneckStats(requests, nowMs).slice(0, 6), [requests, nowMs]);
  const maxBottleneckHours = Math.max(1, ...bottlenecks.map((b) => b.avgHours));

  const filteredRows = useMemo(() => {
    const rows = requests.filter((r) => {
      if (statusFilter === 'open' && isTerminalStatus(r.status)) return false;
      if (statusFilter === 'completed' && !isTerminalStatus(r.status)) return false;
      if (statusFilter === 'breached' && !isStepSlaBreached(r, nowMs)) return false;
      if (statusFilter === 'needs_action' && r.status !== 'needs_action') return false;
      if (typeFilter !== 'all' && r.type !== typeFilter) return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        const hit =
          r.id.toLowerCase().includes(q) ||
          r.title.toLowerCase().includes(q) ||
          r.student.name.toLowerCase().includes(q) ||
          r.student.usn.toLowerCase().includes(q) ||
          getActiveStep(r).ownerName.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });

    return [...rows].sort((a, b) => {
      if (sortBy === 'age') {
        return a.createdAt - b.createdAt; // oldest first
      }
      const remA = isTerminalStatus(a.status) ? Number.MAX_SAFE_INTEGER : getStepSlaRemainingMs(getActiveStep(a), nowMs);
      const remB = isTerminalStatus(b.status) ? Number.MAX_SAFE_INTEGER : getStepSlaRemainingMs(getActiveStep(b), nowMs);
      return remA - remB; // most breached / urgent first
    });
  }, [requests, statusFilter, typeFilter, search, sortBy, nowMs]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  };

  const offsetHours = Math.round(timeOffsetMs / 3_600_000);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] px-4 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-lg font-extrabold tracking-tight text-[var(--text-heading)]">
              TrackIt
            </span>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#003399]/10 dark:bg-[#8AB4FF]/15 text-[var(--text-royal)]">
              Admin Operations Queue
            </span>
            {offsetHours > 0 && (
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#FFBC00] text-[#1A1400]">
                +{offsetHours}h simulated
              </span>
            )}
          </div>

          <nav className="flex items-center gap-2" aria-label="Workspace navigation">
            <Link
              to="/"
              className="min-h-[40px] px-3.5 rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5"
            >
              <Smartphone className="w-4 h-4 text-[var(--text-royal)]" aria-hidden />
              Student App
            </Link>
            <Link
              to="/case-study"
              className="min-h-[40px] px-3.5 rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5"
            >
              <BookOpen className="w-4 h-4 text-[var(--text-purple)]" aria-hidden />
              Case Study
            </Link>
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              aria-label="Toggle dark mode"
              className="min-w-[40px] min-h-[40px] rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] flex items-center justify-center cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#FFBC00]" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setDemoOpen(true)}
              aria-label="Open demo controls"
              className="min-w-[40px] min-h-[40px] rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] flex items-center justify-center cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-6 space-y-6">
        {/* Toast */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              role="status"
              className="px-4 py-3 rounded-2xl bg-[#003399] text-white text-xs font-semibold flex items-center justify-between shadow-lg"
            >
              <span>{toast}</span>
              {selectedId && (
                <Link
                  to={`/requests/${selectedId}`}
                  className="underline font-bold ml-4 whitespace-nowrap"
                >
                  View Student Timeline →
                </Link>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* KPI Strip */}
        <section aria-label="Queue metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4">
            <div className="text-xs font-semibold text-[var(--text-muted)]">Open Requests</div>
            <div className="text-2xl font-extrabold text-[var(--text-primary)] mt-1">
              {kpis.openCount}
            </div>
            <div className="text-[11px] text-[var(--text-secondary)] mt-1">
              Active across all offices
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4">
            <div className="text-xs font-semibold text-[var(--text-muted)]">Due Within 24h</div>
            <div className="text-2xl font-extrabold text-[var(--text-yellow)] mt-1">
              {kpis.dueTodayCount}
            </div>
            <div className="text-[11px] text-[var(--text-secondary)] mt-1">
              Needs attention before breach
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[#FF5500]/35 p-4">
            <div className="text-xs font-semibold text-[var(--text-orange)]">SLA Breached</div>
            <div className="text-2xl font-extrabold text-[var(--digii-red-text)] mt-1">
              {kpis.breachedCount}
            </div>
            <div className="text-[11px] text-[var(--text-secondary)] mt-1">
              Eligible for student escalation
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4">
            <div className="text-xs font-semibold text-[var(--text-muted)]">Avg Resolution Time</div>
            <div className="text-2xl font-extrabold text-[var(--text-green)] mt-1">
              {kpis.avgHours}h
            </div>
            <div className="text-[11px] text-[var(--text-secondary)] mt-1">
              Across completed requests
            </div>
          </div>
        </section>

        {/* Main Grid: Queue Table + Bottleneck Insight */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Queue Table */}
          <section
            aria-label="Service request queue"
            className="lg:col-span-9 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden"
          >
            {/* Filter Toolbar */}
            <div className="p-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'open', label: 'Open' },
                    { id: 'breached', label: 'SLA Breached' },
                    { id: 'needs_action', label: 'Needs Student Info' },
                    { id: 'completed', label: 'Completed' },
                    { id: 'all', label: 'All' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setStatusFilter(f.id)}
                    className={`min-h-[36px] px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      statusFilter === f.id
                        ? 'bg-[#003399] text-white'
                        : 'bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-52">
                  <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search ID, student..."
                    aria-label="Search queue"
                    className="w-full min-h-[38px] pl-9 pr-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs"
                  />
                </div>
                <select
                  aria-label="Filter by request type"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value as RequestType | 'all')}
                  className="min-h-[38px] px-2.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs font-semibold"
                >
                  <option value="all">All types</option>
                  {REQUEST_TYPE_LIST.map((w) => (
                    <option key={w.type} value={w.type}>
                      {w.shortLabel}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setSortBy(sortBy === 'sla' ? 'age' : 'sla')}
                  className="min-h-[38px] px-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowDownUp className="w-3.5 h-3.5" aria-hidden />
                  {sortBy === 'sla' ? 'SLA' : 'Age'}
                </button>
              </div>
            </div>

            {/* Responsive Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    <th className="py-3 px-3">ID &amp; Request</th>
                    <th className="py-3 px-2.5">Student</th>
                    <th className="py-3 px-2.5">Type</th>
                    <th className="py-3 px-2.5">Current Step</th>
                    <th className="py-3 px-2.5">Age</th>
                    <th className="py-3 px-2.5">SLA Left</th>
                    <th className="py-3 px-3">Assignee</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                  {filteredRows.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-[var(--text-muted)]">
                        No requests match the current filter.
                      </td>
                    </tr>
                  ) : (
                    filteredRows.map((req) => {
                      const activeStep = getActiveStep(req);
                      const breached = isStepSlaBreached(req, nowMs);
                      const soon = isBreachingSoon(req, nowMs);
                      const remainingMs = getStepSlaRemainingMs(activeStep, nowMs);
                      const ageMs = nowMs - req.createdAt;
                      const terminal = isTerminalStatus(req.status);
                      const meta = REQUEST_TYPE_META[req.type];

                      return (
                        <tr
                          key={req.id}
                          tabIndex={0}
                          onClick={() => {
                            setSelectedId(req.id);
                            setActionMode(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedId(req.id);
                              setActionMode(null);
                            }
                          }}
                          className={`cursor-pointer transition-colors hover:bg-[var(--bg-surface-subtle)] focus:bg-[var(--bg-surface-subtle)] ${
                            breached
                              ? 'bg-[#FF5500]/5'
                              : soon
                                ? 'bg-[#FFBC00]/8'
                                : ''
                          }`}
                        >
                          <td className="py-3 px-3">
                            <div className="font-bold text-[var(--text-primary)]">{req.id}</div>
                            <div className="text-[11px] text-[var(--text-secondary)] max-w-[155px] truncate">
                              {req.title}
                            </div>
                          </td>
                          <td className="py-3 px-2.5">
                            <div className="font-semibold text-[var(--text-primary)] whitespace-nowrap">
                              {req.student.name}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)]">
                              {req.student.usn}
                            </div>
                          </td>
                          <td className="py-3 px-2.5">
                            <span
                              className="inline-flex items-center gap-1.5 font-bold text-[11px] whitespace-nowrap"
                              style={{ color: meta.textCssVar }}
                            >
                              {meta.shortLabel}
                            </span>
                          </td>
                          <td className="py-3 px-2.5">
                            <div className="font-medium text-[var(--text-primary)]">
                              {activeStep.label}
                            </div>
                            <div className="mt-1">
                              <StatusChip status={req.status} compact />
                            </div>
                          </td>
                          <td className="py-3 px-2.5 text-[var(--text-secondary)] whitespace-nowrap">
                            {formatDurationCompact(ageMs)}
                          </td>
                          <td className="py-3 px-2.5 whitespace-nowrap">
                            {terminal ? (
                              <span className="text-[var(--text-muted)]">Closed</span>
                            ) : breached ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FF0000]/12 text-[var(--digii-red-text)] font-bold text-[11px]">
                                <AlertTriangle className="w-3 h-3" aria-hidden />
                                -{formatDurationCompact(Math.abs(remainingMs))}
                              </span>
                            ) : soon ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFBC00] text-[#1A1400] font-bold text-[11px]">
                                Soon ({formatDurationCompact(remainingMs)})
                              </span>
                            ) : (
                              <span className="text-[var(--text-green)] font-semibold">
                                {formatDurationCompact(remainingMs)} left
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 font-medium text-[var(--text-secondary)]">
                            {activeStep.ownerName}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Bottleneck Insight Horizontal Bar Chart */}
          <aside
            aria-label="Bottleneck analytics"
            className="lg:col-span-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 space-y-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold text-[var(--text-primary)] flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-[var(--text-royal)]" aria-hidden />
                  Which step delays requests the most
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Average hours spent per office across live queue data
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {bottlenecks.map((b, idx) => {
                const pct = Math.round((b.avgHours / maxBottleneckHours) * 100);
                const isTop = idx === 0;
                return (
                  <div key={b.role} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[var(--text-primary)] truncate">
                        {b.role}
                      </span>
                      <span className="font-bold text-[var(--text-secondary)] shrink-0">
                        {b.avgHours}h avg
                        {b.breachCount > 0 && (
                          <span className="ml-1.5 text-[var(--text-orange)]">
                            ({b.breachCount} breached)
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[var(--bg-surface-subtle)] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isTop ? 'bg-[#FF5500]' : 'bg-[#003399]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl bg-[var(--bg-surface-subtle)] p-3 text-xs text-[var(--text-secondary)]">
              <strong>Live hand-off tip:</strong> Click any row in the queue to approve, ask for info, or reassign — the student’s timeline updates immediately.
            </div>
          </aside>
        </div>
      </main>

      <footer className="py-4 text-center text-xs text-[var(--text-muted)] border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        Unofficial student concept for Digiicampus, not affiliated with Digii.
      </footer>

      {/* Side Drawer for Selected Request */}
      <AnimatePresence>
        {selectedRequest && (
          <div
            className="fixed inset-0 z-50 flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label={`Manage request ${selectedRequest.id}`}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedId(null)}
              className="fixed inset-0 bg-black/45"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              className="relative z-10 w-full max-w-lg bg-[var(--bg-surface)] border-l border-[var(--border-subtle)] shadow-2xl flex flex-col h-full overflow-hidden"
            >
              {/* Drawer Header */}
              <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <TypeIconPill type={selectedRequest.type} size="md" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[var(--text-muted)]">
                        {selectedRequest.id}
                      </span>
                      <StatusChip status={selectedRequest.status} compact />
                    </div>
                    <h2 className="text-base font-extrabold text-[var(--text-primary)] truncate mt-0.5">
                      {selectedRequest.title}
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label="Close drawer"
                  className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center hover:bg-[var(--bg-surface-subtle)] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Scrollable Body */}
              <div className="flex-1 overflow-y-auto p-5 space-y-5">
                {/* Student Info */}
                <div className="rounded-2xl bg-[var(--bg-surface-subtle)] p-3.5 text-xs space-y-1">
                  <div className="font-bold text-[var(--text-primary)]">
                    {selectedRequest.student.name} ({selectedRequest.student.usn})
                  </div>
                  <div className="text-[var(--text-secondary)]">
                    {selectedRequest.student.program} • {selectedRequest.student.semester}
                  </div>
                  <div className="text-[var(--text-muted)]">
                    {selectedRequest.student.hostelBlock} • {selectedRequest.student.email}
                  </div>
                </div>

                {/* Admin Actions (only for non-terminal) */}
                {!isTerminalStatus(selectedRequest.status) && (
                  <div className="rounded-2xl border border-[var(--border-subtle)] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        Office Actions
                      </span>
                      <Link
                        to={`/requests/${selectedRequest.id}`}
                        className="text-xs font-bold text-[var(--text-royal)] hover:underline"
                      >
                        Preview Student View →
                      </Link>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setActionMode(actionMode === 'approve' ? null : 'approve')}
                        className="min-h-[42px] px-2.5 rounded-xl bg-[#00D647]/20 hover:bg-[#00D647]/30 text-[var(--text-green)] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" aria-hidden />
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => setActionMode(actionMode === 'ask' ? null : 'ask')}
                        className="min-h-[42px] px-2.5 rounded-xl bg-[#FFBC00]/30 hover:bg-[#FFBC00]/45 text-[#1A1400] dark:text-[#FFBC00] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <MessageSquarePlus className="w-4 h-4" aria-hidden />
                        Ask Info
                      </button>
                      <button
                        type="button"
                        onClick={() => setActionMode(actionMode === 'reject' ? null : 'reject')}
                        className="min-h-[42px] px-2.5 rounded-xl bg-[#FF0000]/12 hover:bg-[#FF0000]/20 text-[var(--digii-red-text)] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <XCircle className="w-4 h-4" aria-hidden />
                        Reject
                      </button>
                    </div>

                    {actionMode === 'approve' && (
                      <div className="space-y-2 pt-1">
                        <input
                          type="text"
                          value={approveNote}
                          onChange={(e) => setApproveNote(e.target.value)}
                          placeholder="Optional approval note for student timeline..."
                          className="w-full min-h-[40px] px-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            adminApproveStep(selectedRequest.id, approveNote);
                            setApproveNote('');
                            setActionMode(null);
                            showToast(`Approved step for ${selectedRequest.id}. Student timeline updated!`);
                          }}
                          className="w-full min-h-[42px] rounded-xl bg-[#003399] text-white text-xs font-bold cursor-pointer"
                        >
                          Confirm Approval &amp; Advance Step
                        </button>
                      </div>
                    )}

                    {actionMode === 'ask' && (
                      <div className="space-y-2 pt-1">
                        <input
                          type="text"
                          value={askQuestion}
                          onChange={(e) => setAskQuestion(e.target.value)}
                          placeholder="What info or document does the student need to provide?"
                          className="w-full min-h-[40px] px-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!askQuestion.trim()) return;
                            adminAskForInfo(selectedRequest.id, askQuestion.trim());
                            setAskQuestion('');
                            setActionMode(null);
                            showToast(`Requested info from ${selectedRequest.student.name}.`);
                          }}
                          className="w-full min-h-[42px] rounded-xl bg-[#FF5500] text-white text-xs font-bold cursor-pointer"
                        >
                          Send Request to Student
                        </button>
                      </div>
                    )}

                    {actionMode === 'reject' && (
                      <div className="space-y-2 pt-1">
                        <div className="flex flex-wrap gap-1.5">
                          {REJECTION_TEMPLATES.map((tpl) => (
                            <button
                              key={tpl}
                              type="button"
                              onClick={() => setRejectReason(tpl)}
                              className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface-subtle)] text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                            >
                              {tpl}
                            </button>
                          ))}
                        </div>
                        <input
                          type="text"
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="Reason for rejection..."
                          className="w-full min-h-[40px] px-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!rejectReason.trim()) return;
                            adminRejectRequest(selectedRequest.id, rejectReason.trim());
                            setRejectReason('');
                            setActionMode(null);
                            showToast(`Rejected ${selectedRequest.id} with reason.`);
                          }}
                          className="w-full min-h-[42px] rounded-xl bg-[#D60000] text-white text-xs font-bold cursor-pointer"
                        >
                          Confirm Rejection
                        </button>
                      </div>
                    )}

                    {/* Reassign */}
                    <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                        <UserCog className="w-4 h-4" aria-hidden />
                        Reassign step
                      </span>
                      <select
                        aria-label="Reassign current step"
                        value={getActiveStep(selectedRequest).ownerName}
                        onChange={(e) => {
                          adminReassignStep(selectedRequest.id, e.target.value);
                          showToast(`Reassigned ${selectedRequest.id} to ${e.target.value}`);
                        }}
                        className="min-h-[36px] px-2.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs font-semibold"
                      >
                        {ASSIGNEE_OPTIONS.map((name) => (
                          <option key={name} value={name}>
                            {name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {/* Timeline */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Live Student Timeline
                  </h3>
                  <ol className="space-y-2.5">
                    {selectedRequest.steps.map((s) => (
                      <li
                        key={s.id}
                        className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs"
                      >
                        <div className="flex items-center justify-between font-bold text-[var(--text-primary)]">
                          <span>{s.label}</span>
                          <span className="uppercase text-[10px] text-[var(--text-muted)]">
                            {s.state}
                          </span>
                        </div>
                        <div className="text-[var(--text-secondary)] mt-0.5">
                          {s.ownerName} ({s.ownerRole}) • SLA {s.slaHours}h
                        </div>
                        {s.note && (
                          <div className="mt-1 text-[var(--text-primary)] italic">“{s.note}”</div>
                        )}
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Internal Staff Notes */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Internal Staff Notes (Hidden from student)
                  </h3>
                  {selectedRequest.internalNotes.map((n) => (
                    <div
                      key={n.id}
                      className="p-2.5 rounded-xl bg-[#FFBC00]/15 border border-[#FFBC00]/30 text-xs"
                    >
                      <div className="font-bold text-[var(--text-primary)]">
                        {n.author} • {formatTimestamp(n.timestamp)}
                      </div>
                      <div className="text-[var(--text-secondary)] mt-0.5">{n.text}</div>
                    </div>
                  ))}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!internalNote.trim()) return;
                      adminAddInternalNote(selectedRequest.id, internalNote.trim());
                      setInternalNote('');
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={internalNote}
                      onChange={(e) => setInternalNote(e.target.value)}
                      placeholder="Add internal note..."
                      className="flex-1 min-h-[40px] px-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs"
                    />
                    <button
                      type="submit"
                      className="min-h-[40px] px-3.5 rounded-xl bg-[var(--text-primary)] text-[var(--bg-surface)] text-xs font-bold cursor-pointer"
                    >
                      Save
                    </button>
                  </form>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <DemoControlsDrawer open={demoOpen} onClose={() => setDemoOpen(false)} />
    </div>
  );
};
