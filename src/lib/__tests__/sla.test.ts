import { describe, expect, it } from 'vitest';
import {
  canEscalateRequest,
  getActiveStep,
  getBottleneckStats,
  getExpectedCompletionMs,
  getRemindCooldown,
  getScreenReaderSummary,
  getStepElapsedMs,
  getStepSlaRemainingMs,
  isBreachingSoon,
  isStepSlaBreached,
  REMIND_COOLDOWN_MS,
} from '../sla';
import { createInitialSteps } from '../workflows';
import { buildSeedRequests } from '../../data/seedRequests';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

describe('Workflow Engine & SLA Calculations', () => {
  it('creates initial steps with step 0 completed and step 1 current', () => {
    const now = 1_700_000_000_000;
    const steps = createInitialSteps('certificate', now);
    expect(steps).toHaveLength(4);
    expect(steps[0].state).toBe('completed');
    expect(steps[1].state).toBe('current');
    expect(steps[1].enteredAt).toBe(now);
    expect(steps[2].state).toBe('upcoming');
    expect(steps[3].state).toBe('upcoming');
  });

  it('computes SLA breach and escalation eligibility accurately', () => {
    const baseNow = 1_700_000_000_000;
    const requests = buildSeedRequests(baseNow);
    const delayed = requests.find((r) => r.id === 'TRK-2041')!;
    const onTrack = requests.find((r) => r.id === 'TRK-2052')!;

    expect(isStepSlaBreached(delayed, baseNow)).toBe(true);
    expect(canEscalateRequest(delayed, baseNow)).toBe(true);

    expect(isStepSlaBreached(onTrack, baseNow)).toBe(false);
    expect(canEscalateRequest(onTrack, baseNow)).toBe(false);

    // Fast-forward 24 hours: onTrack (16h SLA, 6h elapsed -> 10h left) becomes breached!
    expect(isStepSlaBreached(onTrack, baseNow + 24 * HOUR)).toBe(true);
    expect(canEscalateRequest(onTrack, baseNow + 24 * HOUR)).toBe(true);
  });

  it('detects breaching soon requests within 25% or 4h of SLA', () => {
    const baseNow = 1_700_000_000_000;
    const requests = buildSeedRequests(baseNow);
    const gatePassSoon = requests.find((r) => r.id === 'TRK-2055')!;
    expect(isStepSlaBreached(gatePassSoon, baseNow)).toBe(false);
    expect(isBreachingSoon(gatePassSoon, baseNow)).toBe(true);
  });

  it('enforces 24h remind cooldown per step', () => {
    const baseNow = 1_700_000_000_000;
    const requests = buildSeedRequests(baseNow);
    const delayed = requests.find((r) => r.id === 'TRK-2041')!;

    // Seeded lastRemindedAt is 26h ago => unlocked
    expect(getRemindCooldown(delayed, baseNow).canRemind).toBe(true);

    // Simulate reminding now
    const step = getActiveStep(delayed);
    step.lastRemindedAt = baseNow;
    const cooldown = getRemindCooldown(delayed, baseNow + 2 * HOUR);
    expect(cooldown.canRemind).toBe(false);
    expect(cooldown.remainingMs).toBe(REMIND_COOLDOWN_MS - 2 * HOUR);

    // After 24h, remind unlocks again
    expect(getRemindCooldown(delayed, baseNow + DAY).canRemind).toBe(true);
  });

  it('computes expected completion date and step elapsed time', () => {
    const baseNow = 1_700_000_000_000;
    const requests = buildSeedRequests(baseNow);
    const onTrack = requests.find((r) => r.id === 'TRK-2052')!;
    const active = getActiveStep(onTrack);

    expect(getStepElapsedMs(active, baseNow)).toBe(6 * HOUR);
    expect(getStepSlaRemainingMs(active, baseNow)).toBe(10 * HOUR);
    // Remaining: 10h (current lab step) + 24h (accounts) = 34h
    expect(getExpectedCompletionMs(onTrack, baseNow)).toBe(baseNow + 34 * HOUR);
  });

  it('derives bottleneck stats and accessible screen reader summary', () => {
    const baseNow = 1_700_000_000_000;
    const requests = buildSeedRequests(baseNow);
    const bottlenecks = getBottleneckStats(requests, baseNow);
    expect(bottlenecks.length).toBeGreaterThan(0);
    // Sorted descending by avgHours
    expect(bottlenecks[0].avgHours).toBeGreaterThanOrEqual(bottlenecks[1].avgHours);

    const delayed = requests.find((r) => r.id === 'TRK-2041')!;
    const sr = getScreenReaderSummary(delayed, baseNow);
    expect(sr).toContain('Official Semester 1–4 Transcript');
    expect(sr).toContain('in review');
    expect(sr).toContain('Academic Office');
    expect(sr).toContain('delayed by');
  });
});
