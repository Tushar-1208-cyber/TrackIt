import type { RequestStepInstance, ServiceRequest } from '../types/trackit';

const HOUR_MS = 3_600_000;

export const REMIND_COOLDOWN_MS = 24 * HOUR_MS;

export function getActiveStep(req: ServiceRequest): RequestStepInstance {
  const active = req.steps.find(
    (s) => s.state === 'current' || s.state === 'needs_action' || s.state === 'escalated' || s.state === 'rejected'
  );
  return active ?? req.steps[req.steps.length - 1];
}

export function getActiveStepIndex(req: ServiceRequest): number {
  const idx = req.steps.findIndex(
    (s) => s.state === 'current' || s.state === 'needs_action' || s.state === 'escalated' || s.state === 'rejected'
  );
  return idx >= 0 ? idx : req.steps.length - 1;
}

export function isTerminalStatus(status: ServiceRequest['status']): boolean {
  return status === 'approved' || status === 'rejected';
}

export function getStepElapsedMs(step: RequestStepInstance, nowMs: number): number {
  if (!step.enteredAt) return 0;
  const end = step.completedAt ?? nowMs;
  return Math.max(0, end - step.enteredAt);
}

export function getStepSlaRemainingMs(step: RequestStepInstance, nowMs: number): number {
  const slaMs = step.slaHours * HOUR_MS;
  return slaMs - getStepElapsedMs(step, nowMs);
}

export function isStepSlaBreached(req: ServiceRequest, nowMs: number): boolean {
  if (isTerminalStatus(req.status)) return false;
  const step = getActiveStep(req);
  if (!step.enteredAt) return false;
  return getStepSlaRemainingMs(step, nowMs) < 0;
}

export function isBreachingSoon(req: ServiceRequest, nowMs: number): boolean {
  if (isTerminalStatus(req.status)) return false;
  const step = getActiveStep(req);
  if (!step.enteredAt) return false;
  const remaining = getStepSlaRemainingMs(step, nowMs);
  if (remaining < 0) return false;
  const threshold = Math.min(4 * HOUR_MS, step.slaHours * HOUR_MS * 0.25);
  return remaining <= threshold;
}

export function getExpectedCompletionMs(req: ServiceRequest, nowMs: number): number {
  if (isTerminalStatus(req.status)) {
    const last = req.steps[req.steps.length - 1];
    return last.completedAt ?? req.updatedAt;
  }
  const activeIdx = getActiveStepIndex(req);
  const activeStep = req.steps[activeIdx];
  const activeRemaining = Math.max(0, getStepSlaRemainingMs(activeStep, nowMs));
  const futureHours = req.steps
    .slice(activeIdx + 1)
    .reduce((sum, step) => sum + step.slaHours, 0);
  return nowMs + activeRemaining + futureHours * HOUR_MS;
}

export function getRemindCooldown(
  req: ServiceRequest,
  nowMs: number
): { canRemind: boolean; remainingMs: number; formattedCountdown: string } {
  if (isTerminalStatus(req.status)) {
    return { canRemind: false, remainingMs: 0, formattedCountdown: '' };
  }
  const step = getActiveStep(req);
  if (!step.lastRemindedAt) {
    return { canRemind: true, remainingMs: 0, formattedCountdown: '' };
  }
  const elapsedSinceRemind = nowMs - step.lastRemindedAt;
  const remainingMs = Math.max(0, REMIND_COOLDOWN_MS - elapsedSinceRemind);
  return {
    canRemind: remainingMs === 0,
    remainingMs,
    formattedCountdown: formatDurationCompact(remainingMs),
  };
}

export function canEscalateRequest(req: ServiceRequest, nowMs: number): boolean {
  if (isTerminalStatus(req.status) || req.status === 'escalated') return false;
  return isStepSlaBreached(req, nowMs);
}

export function formatDurationCompact(ms: number): string {
  const abs = Math.abs(ms);
  const totalMinutes = Math.floor(abs / 60_000);
  if (totalMinutes < 60) {
    return `${Math.max(1, totalMinutes)}m`;
  }
  const totalHours = Math.floor(abs / HOUR_MS);
  if (totalHours < 24) {
    const mins = totalMinutes % 60;
    return mins > 0 && totalHours < 6 ? `${totalHours}h ${mins}m` : `${totalHours}h`;
  }
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  return hours > 0 && days < 3 ? `${days}d ${hours}h` : `${days}d`;
}

export function formatDurationVerbose(ms: number): string {
  const abs = Math.abs(ms);
  const totalHours = Math.floor(abs / HOUR_MS);
  if (totalHours < 1) {
    const mins = Math.max(1, Math.floor(abs / 60_000));
    return `${mins} ${mins === 1 ? 'min' : 'mins'}`;
  }
  if (totalHours < 24) {
    return `${totalHours} ${totalHours === 1 ? 'hour' : 'hours'}`;
  }
  const days = Math.floor(totalHours / 24);
  return `${days} ${days === 1 ? 'day' : 'days'}`;
}

export function formatExpectedDate(epochMs: number): string {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date(epochMs));
}

export function formatTimestamp(epochMs: number): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(epochMs));
}

export function formatFieldLabel(key: string): string {
  return key.replace(/([a-z])([A-Z])/g, '$1 $2').trim();
}

export interface BottleneckDatum {
  role: string;
  avgHours: number;
  breachCount: number;
  sampleCount: number;
}

export function getBottleneckStats(requests: ServiceRequest[], nowMs: number): BottleneckDatum[] {
  const map = new Map<string, { totalHours: number; count: number; breaches: number }>();

  for (const req of requests) {
    for (const step of req.steps) {
      if (step.ownerRole === 'Student' || !step.enteredAt) continue;
      const elapsedHours = getStepElapsedMs(step, nowMs) / HOUR_MS;
      const prev = map.get(step.ownerRole) ?? { totalHours: 0, count: 0, breaches: 0 };
      prev.totalHours += elapsedHours;
      prev.count += 1;
      if (elapsedHours > step.slaHours) {
        prev.breaches += 1;
      }
      map.set(step.ownerRole, prev);
    }
  }

  return Array.from(map.entries())
    .map(([role, data]) => ({
      role,
      avgHours: Math.round((data.totalHours / data.count) * 10) / 10,
      breachCount: data.breaches,
      sampleCount: data.count,
    }))
    .sort((a, b) => b.avgHours - a.avgHours);
}

export function getAvgResolutionHours(requests: ServiceRequest[]): number {
  const completed = requests.filter((r) => r.status === 'approved');
  if (completed.length === 0) return 0;
  const totalMs = completed.reduce((sum, r) => sum + Math.max(0, r.updatedAt - r.createdAt), 0);
  return Math.round((totalMs / completed.length / HOUR_MS) * 10) / 10;
}

export function getScreenReaderSummary(req: ServiceRequest, nowMs: number): string {
  const step = getActiveStep(req);
  const elapsed = formatDurationVerbose(getStepElapsedMs(step, nowMs));
  const remaining = getStepSlaRemainingMs(step, nowMs);
  const slaText =
    remaining < 0
      ? `delayed by ${formatDurationVerbose(Math.abs(remaining))}`
      : `${formatDurationVerbose(remaining)} left`;

  const statusLabelMap: Record<ServiceRequest['status'], string> = {
    submitted: 'submitted',
    in_review: 'in review',
    needs_action: 'needs action from you',
    approved: 'approved',
    rejected: 'rejected',
    escalated: 'escalated',
  };

  if (isTerminalStatus(req.status)) {
    return `${req.title}, ${statusLabelMap[req.status]}, completed on ${formatExpectedDate(req.updatedAt)}`;
  }

  return `${req.title}, ${statusLabelMap[req.status]}, with ${step.ownerName}, ${elapsed} pending, ${slaText}`;
}
