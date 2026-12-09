import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ChevronRight, Clock, UserCheck } from 'lucide-react';
import {
  formatDurationVerbose,
  formatExpectedDate,
  getActiveStep,
  getExpectedCompletionMs,
  getScreenReaderSummary,
  getStepSlaRemainingMs,
  isStepSlaBreached,
  isTerminalStatus,
} from '../../lib/sla';
import { REQUEST_TYPE_META, TypeIconPill } from '../ui/brandMeta';
import { StatusChip } from '../ui/StatusChip';
import type { ServiceRequest } from '../../types/trackit';

export const RequestCard: React.FC<{
  request: ServiceRequest;
  nowMs: number;
}> = ({ request, nowMs }) => {
  const activeStep = getActiveStep(request);
  const breached = isStepSlaBreached(request, nowMs);
  const remainingMs = getStepSlaRemainingMs(activeStep, nowMs);
  const expectedMs = getExpectedCompletionMs(request, nowMs);
  const terminal = isTerminalStatus(request.status);
  const typeMeta = REQUEST_TYPE_META[request.type];

  return (
    <Link
      to={`/requests/${request.id}`}
      aria-label={getScreenReaderSummary(request, nowMs)}
      className="block rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] p-4 shadow-[0_2px_10px_rgba(16,20,35,0.03)] active:scale-[0.99] transition-all"
    >
      {/* Top row: Type + ID + Status */}
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <TypeIconPill type={request.type} size="md" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-muted)]">
              <span style={{ color: typeMeta.textCssVar }}>{typeMeta.shortLabel}</span>
              <span aria-hidden>•</span>
              <span>{request.id}</span>
            </div>
            <h3 className="text-[14px] font-bold text-[var(--text-primary)] leading-snug truncate">
              {request.title}
            </h3>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-1" aria-hidden />
      </div>

      {/* Status + Current Owner */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <StatusChip status={request.status} compact />
        {!terminal && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)]">
            <UserCheck className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden />
            With {activeStep.ownerName}
          </span>
        )}
      </div>

      {/* Mini Progress Stepper */}
      <div className="flex items-center gap-1 mb-2.5" aria-hidden="true">
        {request.steps.map((step) => {
          let barColor = 'bg-[var(--border-subtle)]';
          if (step.state === 'completed') barColor = 'bg-[#00D647]';
          else if (step.state === 'current') barColor = breached ? 'bg-[#FF5500]' : 'bg-[#FFBC00]';
          else if (step.state === 'needs_action') barColor = 'bg-[#FF5500]';
          else if (step.state === 'escalated') barColor = 'bg-[#8A40FF]';
          else if (step.state === 'rejected') barColor = 'bg-[#FF0000]';

          return (
            <div
              key={step.id}
              className={`h-1.5 flex-1 rounded-full transition-colors ${barColor}`}
            />
          );
        })}
      </div>

      {/* SLA / Expected footer */}
      <div className="flex items-center justify-between text-[11px] font-semibold">
        {terminal ? (
          <span className="text-[var(--text-muted)]">
            {request.status === 'approved' ? 'Completed' : 'Closed'} on{' '}
            {formatExpectedDate(request.updatedAt)}
          </span>
        ) : breached ? (
          <span
            className="inline-flex items-center gap-1 font-bold"
            style={{ color: 'var(--text-orange)' }}
          >
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden />
            Delayed by {formatDurationVerbose(Math.abs(remainingMs))}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[var(--text-secondary)]">
            <Clock className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" aria-hidden />
            Expected by {formatExpectedDate(expectedMs)}
          </span>
        )}

        <span className="text-[var(--text-muted)]">
          Step {Math.min(request.steps.findIndex((s) => s.state !== 'completed') + 1 || request.steps.length, request.steps.length)}/{request.steps.length}
        </span>
      </div>
    </Link>
  );
};
