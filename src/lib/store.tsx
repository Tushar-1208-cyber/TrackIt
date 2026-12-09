import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  buildSeedNotifications,
  buildSeedRequests,
  CURRENT_STUDENT,
} from '../data/seedRequests';
import {
  canEscalateRequest,
  getActiveStepIndex,
  getRemindCooldown,
} from './sla';
import { createInitialSteps, WORKFLOW_DEFINITIONS } from './workflows';
import type {
  NotificationItem,
  RequestType,
  ServiceRequest,
} from '../types/trackit';

const STORAGE_KEY = 'trackit_state_v1';

interface PersistedState {
  baseNow: number;
  timeOffsetMs: number;
  requests: ServiceRequest[];
  notifications: NotificationItem[];
  muteLowPriority: boolean;
  darkMode: boolean;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed && Array.isArray(parsed.requests) && parsed.requests.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  const now = Date.now();
  return {
    baseNow: now,
    timeOffsetMs: 0,
    requests: buildSeedRequests(now),
    notifications: buildSeedNotifications(now),
    muteLowPriority: false,
    darkMode: false,
  };
}

export interface NewRequestInput {
  type: RequestType;
  title: string;
  details: Record<string, string>;
  attachments: string[];
}

interface TrackItContextValue {
  requests: ServiceRequest[];
  studentRequests: ServiceRequest[];
  notifications: NotificationItem[];
  nowMs: number;
  timeOffsetMs: number;
  muteLowPriority: boolean;
  darkMode: boolean;
  isOffline: boolean;
  simulateError: boolean;
  setDarkMode: (val: boolean) => void;
  setMuteLowPriority: (val: boolean) => void;
  setIsOffline: (val: boolean) => void;
  setSimulateError: (val: boolean) => void;
  fastForwardHours: (hours: number) => void;
  resetDemoData: () => void;
  createRequest: (input: NewRequestInput) => ServiceRequest;
  remindRequest: (id: string) => { ok: boolean; message: string };
  escalateRequest: (id: string, reason: string) => { ok: boolean; message: string };
  submitStudentInfo: (id: string, text: string, attachmentName?: string) => void;
  cancelRequest: (id: string) => void;
  reopenRequest: (id: string) => ServiceRequest | null;
  sendMessage: (id: string, text: string, role?: 'student' | 'staff', senderName?: string) => void;
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: () => void;
  adminApproveStep: (id: string, note?: string) => void;
  adminRejectRequest: (id: string, reason: string) => void;
  adminAskForInfo: (id: string, question: string) => void;
  adminReassignStep: (id: string, newOwnerName: string) => void;
  adminAddInternalNote: (id: string, text: string) => void;
}

const TrackItContext = createContext<TrackItContextValue | null>(null);

export const TrackItProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [tickNow, setTickNow] = useState<number>(() => Date.now());
  const [isOffline, setIsOffline] = useState(false);
  const [simulateError, setSimulateError] = useState(false);

  // Keep live clock ticking every 30s for countdowns
  useEffect(() => {
    const timer = window.setInterval(() => setTickNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  // Cross-tab live sync (so /admin in another tab updates student view immediately)
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as PersistedState;
          setState(parsed);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const nowMs = tickNow + state.timeOffsetMs;

  const studentRequests = useMemo(
    () => state.requests.filter((r) => r.student.id === CURRENT_STUDENT.id),
    [state.requests]
  );

  const fastForwardHours = (hours: number) => {
    setState((prev) => ({
      ...prev,
      timeOffsetMs: prev.timeOffsetMs + hours * 3_600_000,
    }));
  };

  const resetDemoData = () => {
    const freshNow = Date.now();
    setIsOffline(false);
    setSimulateError(false);
    setState((prev) => ({
      baseNow: freshNow,
      timeOffsetMs: 0,
      requests: buildSeedRequests(freshNow),
      notifications: buildSeedNotifications(freshNow),
      muteLowPriority: false,
      darkMode: prev.darkMode,
    }));
  };

  const setDarkMode = (val: boolean) => setState((prev) => ({ ...prev, darkMode: val }));
  const setMuteLowPriority = (val: boolean) =>
    setState((prev) => ({ ...prev, muteLowPriority: val }));

  const createRequest = (input: NewRequestInput): ServiceRequest => {
    const currentNow = Date.now() + state.timeOffsetMs;
    const idNum = 2060 + state.requests.length;
    const newReq: ServiceRequest = {
      id: `TRK-${idNum}`,
      type: input.type,
      title: input.title.trim(),
      status: 'submitted',
      student: CURRENT_STUDENT,
      createdAt: currentNow,
      updatedAt: currentNow,
      details: input.details,
      attachments: input.attachments,
      steps: createInitialSteps(input.type, currentNow),
      messages: [],
      internalNotes: [],
    };

    const newNotif: NotificationItem = {
      id: `notif-${currentNow}`,
      requestId: newReq.id,
      requestTitle: newReq.title,
      requestType: newReq.type,
      title: 'Request submitted & routed',
      body: `Assigned to ${newReq.steps[1].ownerName} (${newReq.steps[1].ownerRole}).`,
      timestamp: currentNow,
      read: false,
      actionable: false,
      priority: 'normal',
    };

    setState((prev) => ({
      ...prev,
      requests: [newReq, ...prev.requests],
      notifications: [newNotif, ...prev.notifications],
    }));

    return newReq;
  };

  const remindRequest = (id: string): { ok: boolean; message: string } => {
    const req = state.requests.find((r) => r.id === id);
    if (!req) return { ok: false, message: 'Request not found.' };
    const currentNow = Date.now() + state.timeOffsetMs;
    const cooldown = getRemindCooldown(req, currentNow);
    if (!cooldown.canRemind) {
      return {
        ok: false,
        message: `Reminder already sent. Try again in ${cooldown.formattedCountdown}.`,
      };
    }

    const activeIdx = getActiveStepIndex(req);
    const activeStep = req.steps[activeIdx];

    setState((prev) => {
      const updatedRequests = prev.requests.map((r) => {
        if (r.id !== id) return r;
        const steps = r.steps.map((s, idx) =>
          idx === activeIdx ? { ...s, lastRemindedAt: currentNow } : s
        );
        return {
          ...r,
          updatedAt: currentNow,
          steps,
          messages: [
            ...r.messages,
            {
              id: `msg-${currentNow}`,
              senderRole: 'system' as const,
              senderName: 'TrackIt Reminder',
              text: `Gentle reminder sent to ${activeStep.ownerName} (${activeStep.ownerRole}).`,
              timestamp: currentNow,
            },
          ],
        };
      });

      // Collapse repeated reminders into one notification instead of spamming
      const existingIdx = prev.notifications.findIndex(
        (n) => n.requestId === id && n.title.includes('Reminder sent')
      );
      let updatedNotifs = [...prev.notifications];
      if (existingIdx >= 0) {
        const existing = updatedNotifs[existingIdx];
        updatedNotifs[existingIdx] = {
          ...existing,
          timestamp: currentNow,
          collapsedCount: (existing.collapsedCount ?? 1) + 1,
          body: `Reminder nudged ${activeStep.ownerName} (${(existing.collapsedCount ?? 1) + 1}x total, collapsed).`,
        };
      } else {
        updatedNotifs = [
          {
            id: `notif-rem-${currentNow}`,
            requestId: id,
            requestTitle: req.title,
            requestType: req.type,
            title: `Reminder sent to ${activeStep.ownerName}`,
            body: `Gentle nudge delivered for ${req.id}. Next reminder unlocks in 24h.`,
            timestamp: currentNow,
            read: true,
            actionable: false,
            priority: 'low',
            collapsedCount: 1,
          },
          ...updatedNotifs,
        ];
      }

      return { ...prev, requests: updatedRequests, notifications: updatedNotifs };
    });

    return { ok: true, message: `Gentle reminder sent to ${activeStep.ownerName}.` };
  };

  const escalateRequest = (id: string, reason: string): { ok: boolean; message: string } => {
    const req = state.requests.find((r) => r.id === id);
    if (!req) return { ok: false, message: 'Request not found.' };
    const currentNow = Date.now() + state.timeOffsetMs;
    if (!canEscalateRequest(req, currentNow)) {
      return { ok: false, message: 'Escalation unlocks only after the current step SLA is crossed.' };
    }

    const def = WORKFLOW_DEFINITIONS[req.type];
    const activeIdx = getActiveStepIndex(req);

    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((r) => {
        if (r.id !== id) return r;
        const steps = r.steps.map((s, idx) =>
          idx === activeIdx
            ? { ...s, state: 'escalated' as const, note: `Escalated: ${reason}` }
            : s
        );
        return {
          ...r,
          status: 'escalated',
          updatedAt: currentNow,
          escalatedTo: def.escalationTarget,
          escalationReason: reason,
          steps,
          messages: [
            ...r.messages,
            {
              id: `msg-esc-${currentNow}`,
              senderRole: 'system',
              senderName: 'TrackIt Escalation',
              text: `Escalated to ${def.escalationTarget}. Reason: "${reason}"`,
              timestamp: currentNow,
            },
          ],
        };
      }),
      notifications: [
        {
          id: `notif-esc-${currentNow}`,
          requestId: id,
          requestTitle: req.title,
          requestType: req.type,
          title: `Escalated to ${def.escalationTarget}`,
          body: `Your SLA breach escalation for ${req.id} has been flagged for priority review.`,
          timestamp: currentNow,
          read: false,
          actionable: false,
          priority: 'high',
        },
        ...prev.notifications,
      ],
    }));

    return { ok: true, message: `Escalated to ${def.escalationTarget}.` };
  };

  const submitStudentInfo = (id: string, text: string, attachmentName?: string) => {
    const currentNow = Date.now() + state.timeOffsetMs;
    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((r) => {
        if (r.id !== id) return r;
        const activeIdx = getActiveStepIndex(r);
        const steps = r.steps.map((s, idx) =>
          idx === activeIdx
            ? {
                ...s,
                state: 'current' as const,
                enteredAt: currentNow,
                note: 'Student provided requested info.',
              }
            : s
        );
        return {
          ...r,
          status: 'in_review',
          updatedAt: currentNow,
          attachments: attachmentName ? [...r.attachments, attachmentName] : r.attachments,
          steps,
          messages: [
            ...r.messages,
            {
              id: `msg-info-${currentNow}`,
              senderRole: 'student',
              senderName: r.student.name,
              text: attachmentName ? `${text} (Attached: ${attachmentName})` : text,
              timestamp: currentNow,
            },
          ],
        };
      }),
      notifications: prev.notifications.map((n) =>
        n.requestId === id && n.actionable ? { ...n, read: true, actionable: false } : n
      ),
    }));
  };

  const cancelRequest = (id: string) => {
    const currentNow = Date.now() + state.timeOffsetMs;
    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((r) => {
        if (r.id !== id) return r;
        const activeIdx = getActiveStepIndex(r);
        const steps = r.steps.map((s, idx) =>
          idx === activeIdx
            ? { ...s, state: 'rejected' as const, completedAt: currentNow, note: 'Cancelled by student.' }
            : s
        );
        return {
          ...r,
          status: 'rejected',
          rejectionReason: 'Cancelled by student before completion.',
          updatedAt: currentNow,
          steps,
        };
      }),
    }));
  };

  const reopenRequest = (id: string): ServiceRequest | null => {
    const orig = state.requests.find((r) => r.id === id);
    if (!orig) return null;
    return createRequest({
      type: orig.type,
      title: orig.title,
      details: { ...orig.details, ReopenedFrom: orig.id },
      attachments: [...orig.attachments],
    });
  };

  const sendMessage = (
    id: string,
    text: string,
    role: 'student' | 'staff' = 'student',
    senderName?: string
  ) => {
    const currentNow = Date.now() + state.timeOffsetMs;
    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((r) => {
        if (r.id !== id) return r;
        return {
          ...r,
          updatedAt: currentNow,
          messages: [
            ...r.messages,
            {
              id: `msg-${currentNow}-${Math.random().toString(36).slice(2, 6)}`,
              senderRole: role,
              senderName: senderName ?? (role === 'student' ? r.student.name : 'Campus Office'),
              text,
              timestamp: currentNow,
            },
          ],
        };
      }),
    }));
  };

  const markNotificationRead = (notifId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notifId ? { ...n, read: true } : n
      ),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const adminApproveStep = (id: string, note?: string) => {
    const currentNow = Date.now() + state.timeOffsetMs;
    setState((prev) => {
      let notifToAdd: NotificationItem | null = null;
      const requests = prev.requests.map((r) => {
        if (r.id !== id) return r;
        const activeIdx = getActiveStepIndex(r);
        const isLastStep = activeIdx >= r.steps.length - 1;
        const currentStep = r.steps[activeIdx];
        const nextStep = !isLastStep ? r.steps[activeIdx + 1] : null;

        const steps = r.steps.map((s, idx) => {
          if (idx === activeIdx) {
            return {
              ...s,
              state: 'completed' as const,
              completedAt: currentNow,
              note: note?.trim() || s.note || 'Approved by office',
            };
          }
          if (!isLastStep && idx === activeIdx + 1) {
            return {
              ...s,
              state: 'current' as const,
              enteredAt: currentNow,
            };
          }
          return s;
        });

        const newStatus = isLastStep ? ('approved' as const) : ('in_review' as const);
        const qrPassCode =
          isLastStep && r.type === 'gate_pass' ? `DG-PASS-${r.id.replace('TRK-', '')}-VERIFIED` : r.qrPassCode;
        const certificateDownloadReady =
          isLastStep && (r.type === 'certificate' || r.type === 'bonafide')
            ? true
            : r.certificateDownloadReady;

        if (r.student.id === CURRENT_STUDENT.id) {
          notifToAdd = {
            id: `notif-adm-${currentNow}`,
            requestId: r.id,
            requestTitle: r.title,
            requestType: r.type,
            title: isLastStep
              ? `${WORKFLOW_DEFINITIONS[r.type].shortLabel} approved & ready`
              : `${currentStep.label} approved`,
            body: isLastStep
              ? `${currentStep.ownerName} completed final approval for ${r.id}.`
              : `Moved to ${nextStep?.ownerName} (${nextStep?.ownerRole}).`,
            timestamp: currentNow,
            read: false,
            actionable: false,
            priority: isLastStep ? 'high' : 'normal',
          };
        }

        return {
          ...r,
          status: newStatus,
          updatedAt: currentNow,
          steps,
          qrPassCode,
          certificateDownloadReady,
          messages: [
            ...r.messages,
            {
              id: `msg-adm-${currentNow}`,
              senderRole: 'staff' as const,
              senderName: currentStep.ownerName,
              text: note?.trim()
                ? `Approved: ${note.trim()}`
                : isLastStep
                  ? 'Final approval completed. Your document/pass is ready!'
                  : `Step approved. Forwarded to ${nextStep?.ownerName}.`,
              timestamp: currentNow,
            },
          ],
        };
      });

      return {
        ...prev,
        requests,
        notifications: notifToAdd ? [notifToAdd, ...prev.notifications] : prev.notifications,
      };
    });
  };

  const adminRejectRequest = (id: string, reason: string) => {
    const currentNow = Date.now() + state.timeOffsetMs;
    setState((prev) => {
      let notifToAdd: NotificationItem | null = null;
      const requests = prev.requests.map((r) => {
        if (r.id !== id) return r;
        const activeIdx = getActiveStepIndex(r);
        const currentStep = r.steps[activeIdx];
        const steps = r.steps.map((s, idx) =>
          idx === activeIdx
            ? { ...s, state: 'rejected' as const, completedAt: currentNow, note: reason }
            : s
        );

        if (r.student.id === CURRENT_STUDENT.id) {
          notifToAdd = {
            id: `notif-rej-${currentNow}`,
            requestId: r.id,
            requestTitle: r.title,
            requestType: r.type,
            title: 'Request declined with reason',
            body: `${currentStep.ownerName}: ${reason}`,
            timestamp: currentNow,
            read: false,
            actionable: true,
            priority: 'high',
          };
        }

        return {
          ...r,
          status: 'rejected' as const,
          rejectionReason: reason,
          updatedAt: currentNow,
          steps,
          messages: [
            ...r.messages,
            {
              id: `msg-rej-${currentNow}`,
              senderRole: 'staff' as const,
              senderName: currentStep.ownerName,
              text: `Request rejected: ${reason}`,
              timestamp: currentNow,
            },
          ],
        };
      });

      return {
        ...prev,
        requests,
        notifications: notifToAdd ? [notifToAdd, ...prev.notifications] : prev.notifications,
      };
    });
  };

  const adminAskForInfo = (id: string, question: string) => {
    const currentNow = Date.now() + state.timeOffsetMs;
    setState((prev) => {
      let notifToAdd: NotificationItem | null = null;
      const requests = prev.requests.map((r) => {
        if (r.id !== id) return r;
        const activeIdx = getActiveStepIndex(r);
        const currentStep = r.steps[activeIdx];
        const steps = r.steps.map((s, idx) =>
          idx === activeIdx
            ? { ...s, state: 'needs_action' as const, note: question }
            : s
        );

        if (r.student.id === CURRENT_STUDENT.id) {
          notifToAdd = {
            id: `notif-ask-${currentNow}`,
            requestId: r.id,
            requestTitle: r.title,
            requestType: r.type,
            title: 'Action needed on your request',
            body: `${currentStep.ownerName}: ${question}`,
            timestamp: currentNow,
            read: false,
            actionable: true,
            priority: 'high',
          };
        }

        return {
          ...r,
          status: 'needs_action' as const,
          updatedAt: currentNow,
          steps,
          messages: [
            ...r.messages,
            {
              id: `msg-ask-${currentNow}`,
              senderRole: 'staff' as const,
              senderName: currentStep.ownerName,
              text: question,
              timestamp: currentNow,
            },
          ],
        };
      });

      return {
        ...prev,
        requests,
        notifications: notifToAdd ? [notifToAdd, ...prev.notifications] : prev.notifications,
      };
    });
  };

  const adminReassignStep = (id: string, newOwnerName: string) => {
    const currentNow = Date.now() + state.timeOffsetMs;
    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((r) => {
        if (r.id !== id) return r;
        const activeIdx = getActiveStepIndex(r);
        const steps = r.steps.map((s, idx) =>
          idx === activeIdx ? { ...s, ownerName: newOwnerName } : s
        );
        return {
          ...r,
          updatedAt: currentNow,
          steps,
          messages: [
            ...r.messages,
            {
              id: `msg-reas-${currentNow}`,
              senderRole: 'system' as const,
              senderName: 'TrackIt Routing',
              text: `Reassigned current step to ${newOwnerName}.`,
              timestamp: currentNow,
            },
          ],
        };
      }),
    }));
  };

  const adminAddInternalNote = (id: string, text: string) => {
    const currentNow = Date.now() + state.timeOffsetMs;
    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((r) => {
        if (r.id !== id) return r;
        return {
          ...r,
          internalNotes: [
            ...r.internalNotes,
            {
              id: `in-${currentNow}`,
              author: 'Admin Desk',
              text,
              timestamp: currentNow,
            },
          ],
        };
      }),
    }));
  };

  return (
    <TrackItContext.Provider
      value={{
        requests: state.requests,
        studentRequests,
        notifications: state.notifications,
        nowMs,
        timeOffsetMs: state.timeOffsetMs,
        muteLowPriority: state.muteLowPriority,
        darkMode: state.darkMode,
        isOffline,
        simulateError,
        setDarkMode,
        setMuteLowPriority,
        setIsOffline,
        setSimulateError,
        fastForwardHours,
        resetDemoData,
        createRequest,
        remindRequest,
        escalateRequest,
        submitStudentInfo,
        cancelRequest,
        reopenRequest,
        sendMessage,
        markNotificationRead,
        markAllNotificationsRead,
        adminApproveStep,
        adminRejectRequest,
        adminAskForInfo,
        adminReassignStep,
        adminAddInternalNote,
      }}
    >
      {children}
    </TrackItContext.Provider>
  );
};

export function useTrackIt(): TrackItContextValue {
  const ctx = useContext(TrackItContext);
  if (!ctx) throw new Error('useTrackIt must be used inside TrackItProvider');
  return ctx;
}
