import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Inbox,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react';
import { CURRENT_STUDENT } from '../../data/seedRequests';
import { isTerminalStatus } from '../../lib/sla';
import { useTrackIt } from '../../lib/store';
import { REQUEST_TYPE_LIST } from '../../lib/workflows';
import { REQUEST_TYPE_META, TypeIconPill } from '../../components/ui/brandMeta';
import { RequestCard } from '../../components/student/RequestCard';
import type { RequestType } from '../../types/trackit';

export const RequestsHomePage: React.FC<{
  onQuickCreate: (type: RequestType) => void;
}> = ({ onQuickCreate }) => {
  const { studentRequests, nowMs, simulateError, setSimulateError } = useTrackIt();
  const [tab, setTab] = useState<'active' | 'completed' | 'all'>('active');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<RequestType | 'all'>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const activeCount = useMemo(
    () => studentRequests.filter((r) => !isTerminalStatus(r.status)).length,
    [studentRequests]
  );

  const needsActionCount = useMemo(
    () => studentRequests.filter((r) => r.status === 'needs_action').length,
    [studentRequests]
  );

  const filteredRequests = useMemo(() => {
    return studentRequests.filter((req) => {
      if (tab === 'active' && isTerminalStatus(req.status)) return false;
      if (tab === 'completed' && !isTerminalStatus(req.status)) return false;
      if (typeFilter !== 'all' && req.type !== typeFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchesTitle = req.title.toLowerCase().includes(q);
        const matchesId = req.id.toLowerCase().includes(q);
        const matchesOwner = req.steps.some((s) =>
          s.ownerName.toLowerCase().includes(q)
        );
        if (!matchesTitle && !matchesId && !matchesOwner) return false;
      }
      return true;
    });
  }, [studentRequests, tab, typeFilter, search]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => setIsRefreshing(false), 550);
  };

  return (
    <div className="px-4 pt-4 pb-6 space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-extrabold tracking-tight text-[var(--text-heading)]">
              TrackIt
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#003399]/10 dark:bg-[#8AB4FF]/15 text-[var(--text-royal)]">
              {activeCount} active
            </span>
          </div>
          <h1 className="text-xl font-extrabold text-[var(--text-primary)] mt-1">
            Hi, {CURRENT_STUDENT.name.split(' ')[0]}
          </h1>
          <p className="text-xs text-[var(--text-muted)]">
            {needsActionCount > 0
              ? `${needsActionCount} request needs your input to keep moving`
              : 'Every campus request, tracked like a parcel'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          aria-label="Refresh requests"
          className="min-w-[44px] min-h-[44px] rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] cursor-pointer"
        >
          <RefreshCw
            className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[var(--text-royal)]' : ''}`}
            aria-hidden
          />
        </button>
      </div>

      {/* Quick-start grid */}
      <section aria-label="Quick-start new request">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Start a Request
          </h2>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-muted)]">
            <Sparkles className="w-3 h-3 text-[#FFBC00]" aria-hidden />
            Live SLA routing
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {REQUEST_TYPE_LIST.map((wf) => {
            const meta = REQUEST_TYPE_META[wf.type];
            return (
              <button
                key={wf.type}
                type="button"
                onClick={() => onQuickCreate(wf.type)}
                className="min-h-[76px] p-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] active:scale-[0.97] flex flex-col items-center justify-center gap-1.5 text-center transition-all cursor-pointer"
              >
                <TypeIconPill type={wf.type} size="sm" />
                <span className="text-[11px] font-bold text-[var(--text-primary)] leading-tight">
                  {meta.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Tabs + Search + Type filter */}
      <section aria-label="Your requests" className="space-y-3">
        <div
          role="tablist"
          aria-label="Filter by request status"
          className="grid grid-cols-3 p-1 rounded-2xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]"
        >
          {(
            [
              { id: 'active', label: `Active (${activeCount})` },
              { id: 'completed', label: 'Completed' },
              { id: 'all', label: 'All' },
            ] as const
          ).map((t) => {
            const selected = tab === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setTab(t.id)}
                className={`min-h-[38px] rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selected
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative">
          <Search
            className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, ID, or office..."
            aria-label="Search requests"
            className="w-full min-h-[44px] pl-10 pr-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
        </div>

        {/* Type filter pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setTypeFilter('all')}
            className={`min-h-[34px] px-3 rounded-full text-[11px] font-bold whitespace-nowrap border cursor-pointer transition-colors ${
              typeFilter === 'all'
                ? 'bg-[#003399] text-white border-[#003399]'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
            }`}
          >
            All types
          </button>
          {REQUEST_TYPE_LIST.map((wf) => {
            const selected = typeFilter === wf.type;
            return (
              <button
                key={wf.type}
                type="button"
                onClick={() => setTypeFilter(selected ? 'all' : wf.type)}
                className={`min-h-[34px] px-3 rounded-full text-[11px] font-bold whitespace-nowrap border cursor-pointer transition-colors ${
                  selected
                    ? 'bg-[#003399] text-white border-[#003399]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                }`}
              >
                {wf.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Error state simulation */}
        {simulateError ? (
          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[#FF0000]/30 p-6 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#FF0000]/12 text-[var(--digii-red-text)] flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" aria-hidden />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                Couldn’t sync with campus server
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                Simulated network error is active in Demo Controls.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSimulateError(false)}
              className="min-h-[44px] px-5 rounded-xl bg-[#D60000] text-white text-xs font-bold cursor-pointer"
            >
              Retry connection
            </button>
          </div>
        ) : isRefreshing ? (
          /* Skeleton Loading State */
          <div className="space-y-3" aria-label="Loading requests">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-32 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 animate-pulse space-y-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--bg-surface-subtle)]" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-3 w-24 rounded bg-[var(--bg-surface-subtle)]" />
                    <div className="h-4 w-48 rounded bg-[var(--bg-surface-subtle)]" />
                  </div>
                </div>
                <div className="h-2 w-full rounded-full bg-[var(--bg-surface-subtle)]" />
              </div>
            ))}
          </div>
        ) : filteredRequests.length === 0 ? (
          /* Empty state */
          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-8 text-center space-y-2.5">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] flex items-center justify-center">
              <Inbox className="w-6 h-6" aria-hidden />
            </div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              No requests found
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Try clearing your search or filter, or start a new request above.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredRequests.map((req) => (
              <RequestCard key={req.id} request={req} nowMs={nowMs} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
