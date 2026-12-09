import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BellOff,
  CheckCheck,
  Sparkles,
} from 'lucide-react';
import { formatTimestamp } from '../../lib/sla';
import { useTrackIt } from '../../lib/store';
import { TypeIconPill } from '../../components/ui/brandMeta';

export const NotificationsPage: React.FC = () => {
  const {
    notifications,
    nowMs,
    muteLowPriority,
    setMuteLowPriority,
    markNotificationRead,
    markAllNotificationsRead,
  } = useTrackIt();

  const visible = notifications.filter((n) => !muteLowPriority || n.priority !== 'low');
  const actionable = visible.filter((n) => n.actionable);
  const regular = visible.filter((n) => !n.actionable);

  const dayBoundary = nowMs - 24 * 3_600_000;
  const todayList = regular.filter((n) => n.timestamp >= dayBoundary);
  const earlierList = regular.filter((n) => n.timestamp < dayBoundary);

  const renderItem = (n: (typeof notifications)[number]) => (
    <Link
      key={n.id}
      to={`/requests/${n.requestId}`}
      onClick={() => markNotificationRead(n.id)}
      className={`block rounded-2xl p-3.5 border transition-colors ${
        n.actionable
          ? 'bg-[#FF5500]/8 border-[#FF5500]/30 hover:border-[#FF5500]/50'
          : n.read
            ? 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
            : 'bg-[#0098FF]/6 border-[#0098FF]/30'
      }`}
    >
      <div className="flex items-start gap-3">
        <TypeIconPill type={n.requestType} size="sm" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--text-primary)] truncate">
              {n.title}
            </span>
            {n.collapsedCount && n.collapsedCount > 1 && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] shrink-0">
                {n.collapsedCount}× collapsed
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">
            {n.body}
          </p>
          <div className="flex items-center justify-between mt-1.5 text-[11px] text-[var(--text-muted)]">
            <span>{n.requestId}</span>
            <span>{formatTimestamp(n.timestamp)}</span>
          </div>
        </div>
        {!n.read && (
          <span
            className="w-2 h-2 rounded-full bg-[#D60000] shrink-0 mt-1.5"
            aria-label="Unread notification"
          />
        )}
      </div>
    </Link>
  );

  return (
    <div className="px-4 pt-4 pb-6 space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-extrabold text-[var(--text-primary)]">Notifications</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Actionable items stay pinned; repeated nudges are collapsed
          </p>
        </div>
        <button
          type="button"
          onClick={markAllNotificationsRead}
          aria-label="Mark all notifications read"
          className="min-h-[40px] px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-secondary)] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <CheckCheck className="w-4 h-4" aria-hidden />
          Read all
        </button>
      </div>

      {/* Mute low-priority toggle */}
      <button
        type="button"
        onClick={() => setMuteLowPriority(!muteLowPriority)}
        className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
      >
        <span className="inline-flex items-center gap-2">
          <BellOff className="w-4 h-4 text-[var(--text-muted)]" aria-hidden />
          Mute low-priority updates
        </span>
        <span
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
            muteLowPriority
              ? 'bg-[#003399] text-white'
              : 'bg-[var(--bg-surface-subtle)] text-[var(--text-muted)]'
          }`}
        >
          {muteLowPriority ? 'Muted' : 'Off'}
        </span>
      </button>

      {visible.length === 0 ? (
        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-8 text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#00D647]/15 text-[var(--text-green)] flex items-center justify-center">
            <Sparkles className="w-6 h-6" aria-hidden />
          </div>
          <h2 className="text-sm font-bold text-[var(--text-primary)]">All caught up!</h2>
          <p className="text-xs text-[var(--text-muted)]">
            No pending alerts right now.
          </p>
        </div>
      ) : (
        <>
          {actionable.length > 0 && (
            <section aria-label="Action needed" className="space-y-2">
              <h2
                className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--text-orange)' }}
              >
                <AlertCircle className="w-3.5 h-3.5" aria-hidden />
                Action Needed ({actionable.length})
              </h2>
              <div className="space-y-2">{actionable.map(renderItem)}</div>
            </section>
          )}

          {todayList.length > 0 && (
            <section aria-label="Today's updates" className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Today
              </h2>
              <div className="space-y-2">{todayList.map(renderItem)}</div>
            </section>
          )}

          {earlierList.length > 0 && (
            <section aria-label="Earlier updates" className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Earlier
              </h2>
              <div className="space-y-2">{earlierList.map(renderItem)}</div>
            </section>
          )}
        </>
      )}
    </div>
  );
};
