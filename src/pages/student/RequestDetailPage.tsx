import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  BellRing,
  CheckCircle2,
  Clock,
  Download,
  FilePlus2,
  Paperclip,
  QrCode,
  RotateCcw,
  Send,
  ShieldAlert,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  canEscalateRequest,
  formatDurationCompact,
  formatDurationVerbose,
  formatExpectedDate,
  formatFieldLabel,
  formatTimestamp,
  getActiveStep,
  getExpectedCompletionMs,
  getRemindCooldown,
  getStepElapsedMs,
  getStepSlaRemainingMs,
  isStepSlaBreached,
  isTerminalStatus,
} from '../../lib/sla';
import { useTrackIt } from '../../lib/store';
import { WORKFLOW_DEFINITIONS } from '../../lib/workflows';
import { REQUEST_TYPE_META, TypeIconPill } from '../../components/ui/brandMeta';
import { StatusChip } from '../../components/ui/StatusChip';

const QUICK_REPLIES = [
  'Any update on this?',
  'I have uploaded the document.',
  'Thank you!',
];

export const RequestDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    requests,
    nowMs,
    remindRequest,
    escalateRequest,
    submitStudentInfo,
    cancelRequest,
    reopenRequest,
    sendMessage,
  } = useTrackIt();

  const request = requests.find((r) => r.id === id);

  const [toast, setToast] = useState<string | null>(null);
  const [escalateOpen, setEscalateOpen] = useState(false);
  const [escalateReason, setEscalateReason] = useState('');
  const [infoOpen, setInfoOpen] = useState(false);
  const [infoText, setInfoText] = useState('');
  const [infoFile, setInfoFile] = useState<string | undefined>(undefined);
  const [chatInput, setChatInput] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  if (!request) {
    return (
      <div className="p-6 text-center space-y-3">
        <h1 className="text-base font-bold text-[var(--text-primary)]">Request not found</h1>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="min-h-[44px] px-4 rounded-xl bg-[#003399] text-white text-xs font-bold cursor-pointer"
        >
          Back to Requests
        </button>
      </div>
    );
  }

  const activeStep = getActiveStep(request);
  const breached = isStepSlaBreached(request, nowMs);
  const elapsedMs = getStepElapsedMs(activeStep, nowMs);
  const remainingMs = getStepSlaRemainingMs(activeStep, nowMs);
  const slaTotalMs = activeStep.slaHours * 3_600_000;
  const slaPct = Math.min(100, Math.round((elapsedMs / slaTotalMs) * 100));
  const terminal = isTerminalStatus(request.status);
  const remindState = getRemindCooldown(request, nowMs);
  const escalateUnlocked = canEscalateRequest(request, nowMs);
  const workflow = WORKFLOW_DEFINITIONS[request.type];
  const typeMeta = REQUEST_TYPE_META[request.type];

  const handleRemind = () => {
    const res = remindRequest(request.id);
    showToast(res.message);
  };

  const handleEscalateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!escalateReason.trim()) return;
    const res = escalateRequest(request.id, escalateReason.trim());
    setEscalateOpen(false);
    setEscalateReason('');
    showToast(res.message);
  };

  const handleInfoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!infoText.trim() && !infoFile) return;
    submitStudentInfo(request.id, infoText.trim() || 'Uploaded requested document', infoFile);
    setInfoOpen(false);
    setInfoText('');
    setInfoFile(undefined);
    showToast('Info submitted! Request is back in review.');
  };

  const handleSendChat = (text: string) => {
    if (!text.trim()) return;
    sendMessage(request.id, text.trim(), 'student', request.student.name);
    setChatInput('');
  };

  const handleReopen = () => {
    const created = reopenRequest(request.id);
    if (created) {
      showToast(`Reopened as ${created.id}`);
      navigate(`/requests/${created.id}`);
    }
  };

  return (
    <div className="pb-8">
      {/* Sticky Top Bar */}
      <div className="sticky top-0 z-20 bg-[var(--bg-surface)]/95 backdrop-blur-md border-b border-[var(--border-subtle)] px-3 py-2.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate('/')}
          aria-label="Back to requests"
          className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center hover:bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="text-[11px] font-bold" style={{ color: typeMeta.textCssVar }}>
            {typeMeta.label} • {request.id}
          </div>
          <h1 className="text-sm font-extrabold text-[var(--text-primary)] truncate">
            {request.title}
          </h1>
        </div>
        <StatusChip status={request.status} compact />
      </div>

      {/* Toast Feedback */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            role="status"
            className="mx-4 mt-3 px-3.5 py-2.5 rounded-xl bg-[#101423] text-white text-xs font-semibold shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="px-4 pt-4 space-y-4">
        {/* Hero Card: Where it is now */}
        {!terminal ? (
          <section
            aria-label="Current request location and SLA"
            className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 shadow-sm space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Where it is now
                </span>
                <div className="flex items-center gap-2 mt-1">
                  <UserCheck className="w-4 h-4 text-[var(--text-royal)] shrink-0" aria-hidden />
                  <span className="text-base font-extrabold text-[var(--text-primary)]">
                    {activeStep.ownerName}
                  </span>
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {activeStep.ownerRole} • Pending for{' '}
                  <strong>{formatDurationVerbose(elapsedMs)}</strong>
                </div>
              </div>
              <TypeIconPill type={request.type} size="md" />
            </div>

            {/* SLA Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span
                  style={{
                    color: breached ? 'var(--text-orange)' : 'var(--text-secondary)',
                  }}
                >
                  {breached
                    ? `Delayed by ${formatDurationVerbose(Math.abs(remainingMs))}`
                    : `${formatDurationVerbose(remainingMs)} left in step SLA`}
                </span>
                <span className="text-[var(--text-muted)]">SLA: {activeStep.slaHours}h</span>
              </div>
              <div className="h-2 w-full rounded-full bg-[var(--bg-surface-subtle)] overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${slaPct}%` }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                  className={`h-full rounded-full ${
                    breached
                      ? 'bg-[#FF5500]'
                      : slaPct > 75
                        ? 'bg-[#FFBC00]'
                        : 'bg-[#00D647]'
                  }`}
                />
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">
                Expected overall completion:{' '}
                <strong>{formatExpectedDate(getExpectedCompletionMs(request, nowMs))}</strong>
              </div>
            </div>

            {/* Needs Action prompt */}
            {request.status === 'needs_action' && (
              <div className="rounded-xl bg-[#FF5500]/12 border border-[#FF5500]/30 p-3 space-y-2">
                <div
                  className="flex items-center gap-1.5 text-xs font-bold"
                  style={{ color: 'var(--text-orange)' }}
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden />
                  Action required from you
                </div>
                <p className="text-xs text-[var(--text-primary)]">
                  {activeStep.note || 'Please provide the requested information to continue.'}
                </p>
                <button
                  type="button"
                  onClick={() => setInfoOpen(true)}
                  className="w-full min-h-[44px] rounded-xl bg-[#FF5500] hover:bg-[#E04B00] text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  Add info / Upload document
                </button>
              </div>
            )}

            {/* Smart Actions: Remind & Escalate */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={handleRemind}
                disabled={!remindState.canRemind}
                className={`min-h-[44px] px-3 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                  remindState.canRemind
                    ? 'bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] border-[var(--border-subtle)] text-[var(--text-primary)] cursor-pointer'
                    : 'bg-[var(--bg-surface-subtle)]/60 border-[var(--border-subtle)] text-[var(--text-muted)] cursor-not-allowed'
                }`}
              >
                <BellRing className="w-3.5 h-3.5 shrink-0" aria-hidden />
                {remindState.canRemind ? 'Remind' : `Wait ${remindState.formattedCountdown}`}
              </button>

              <button
                type="button"
                onClick={() => setEscalateOpen(true)}
                disabled={!escalateUnlocked}
                className={`min-h-[44px] px-3 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                  escalateUnlocked
                    ? 'bg-[#8A40FF] hover:bg-[#752AE8] border-[#8A40FF] text-white cursor-pointer'
                    : 'bg-[var(--bg-surface-subtle)]/60 border-[var(--border-subtle)] text-[var(--text-muted)] cursor-not-allowed'
                }`}
              >
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden />
                {request.status === 'escalated' ? 'Escalated' : 'Escalate'}
              </button>
            </div>

            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
              {!remindState.canRemind
                ? `Remind is rate-limited to once every 24h per step (${remindState.formattedCountdown} left). `
                : 'Remind sends one gentle nudge (24h cooldown). '}
              {escalateUnlocked
                ? `SLA crossed — Escalate routes this to ${workflow.escalationTarget}.`
                : 'Escalate unlocks automatically if the current step crosses its SLA.'}
            </p>
          </section>
        ) : (
          /* Terminal State Hero Cards */
          <section className="space-y-3">
            {request.status === 'approved' && request.qrPassCode && (
              <div className="rounded-2xl bg-[var(--bg-surface)] border-2 border-[#00D647]/50 p-4 text-center space-y-3 shadow-sm">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-[#00D647]/18 text-[var(--text-green)]">
                  <QrCode className="w-3.5 h-3.5" aria-hidden />
                  Active QR Gate Pass
                </div>
                {/* Crisp stylized QR SVG */}
                <div className="w-36 h-36 mx-auto p-3 rounded-2xl bg-white border border-[#E3E7F0] flex items-center justify-center">
                  <svg viewBox="0 0 100 100" className="w-full h-full text-[#101423]" aria-label="Gate pass QR code">
                    <rect x="6" y="6" width="26" height="26" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
                    <rect x="14" y="14" width="10" height="10" fill="currentColor" />
                    <rect x="68" y="6" width="26" height="26" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
                    <rect x="76" y="14" width="10" height="10" fill="currentColor" />
                    <rect x="6" y="68" width="26" height="26" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
                    <rect x="14" y="76" width="10" height="10" fill="currentColor" />
                    <rect x="42" y="10" width="8" height="8" fill="currentColor" />
                    <rect x="52" y="20" width="8" height="8" fill="currentColor" />
                    <rect x="42" y="34" width="16" height="8" fill="currentColor" />
                    <rect x="12" y="44" width="14" height="8" fill="currentColor" />
                    <rect x="34" y="48" width="10" height="10" fill="currentColor" />
                    <rect x="54" y="46" width="16" height="8" fill="currentColor" />
                    <rect x="78" y="44" width="12" height="12" fill="currentColor" />
                    <rect x="44" y="66" width="12" height="12" fill="currentColor" />
                    <rect x="64" y="66" width="10" height="8" fill="currentColor" />
                    <rect x="80" y="68" width="12" height="22" fill="currentColor" />
                    <rect x="44" y="84" width="24" height="8" fill="currentColor" />
                  </svg>
                </div>
                <div className="font-mono text-xs font-bold tracking-wider text-[var(--text-primary)]">
                  {request.qrPassCode}
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  Show at Main Gate &amp; Hostel Security • {request.details.OutDate}
                </p>
              </div>
            )}

            {request.status === 'approved' && request.certificateDownloadReady && (
              <div className="rounded-2xl bg-[var(--bg-surface)] border border-[#00D647]/40 p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-[var(--text-green)]">
                    Digitally Signed PDF Ready
                  </div>
                  <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Verified with Registrar seal • {request.id}.pdf
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => showToast(`Downloaded ${request.id}_Signed.pdf`)}
                  className="min-h-[44px] px-4 rounded-xl bg-[#003399] hover:bg-[#00287A] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Download className="w-4 h-4" aria-hidden />
                  Download
                </button>
              </div>
            )}

            {request.status === 'rejected' && (
              <div className="rounded-2xl bg-[#FF0000]/8 border border-[#FF0000]/25 p-4 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--digii-red-text)]">
                  <XCircle className="w-4 h-4 shrink-0" aria-hidden />
                  Reason for decline
                </div>
                <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                  {request.rejectionReason || 'Declined by reviewing office.'}
                </p>
                <button
                  type="button"
                  onClick={handleReopen}
                  className="min-h-[44px] px-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden />
                  Reopen / Raise again
                </button>
              </div>
            )}

            {request.status === 'approved' && (
              <button
                type="button"
                onClick={handleReopen}
                className="w-full min-h-[44px] rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-secondary)] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden />
                Raise a similar request
              </button>
            )}
          </section>
        )}

        {/* Parcel-Style Vertical Timeline */}
        <section
          aria-label="Approval timeline"
          className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4"
        >
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-4">
            Tracking Timeline
          </h2>
          <ol className="space-y-0">
            {request.steps.map((step, idx) => {
              const isLast = idx === request.steps.length - 1;
              const stepElapsed = step.enteredAt ? getStepElapsedMs(step, nowMs) : 0;

              let dotClass = 'bg-[var(--bg-surface-subtle)] border-[var(--border-strong)] text-[var(--text-muted)]';
              if (step.state === 'completed') dotClass = 'bg-[#00D647] border-[#00D647] text-[#0A2E16]';
              else if (step.state === 'current') dotClass = breached ? 'bg-[#FF5500] border-[#FF5500] text-white' : 'bg-[#FFBC00] border-[#FFBC00] text-[#1A1400]';
              else if (step.state === 'needs_action') dotClass = 'bg-[#FF5500] border-[#FF5500] text-white';
              else if (step.state === 'escalated') dotClass = 'bg-[#8A40FF] border-[#8A40FF] text-white';
              else if (step.state === 'rejected') dotClass = 'bg-[#FF0000] border-[#FF0000] text-white';

              return (
                <motion.li
                  key={step.id}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.06 }}
                  className="relative flex gap-3 pb-5 last:pb-0"
                >
                  {!isLast && (
                    <div
                      aria-hidden="true"
                      className={`absolute left-[13px] top-7 bottom-0 w-0.5 ${
                        step.state === 'completed' ? 'bg-[#00D647]' : 'bg-[var(--border-subtle)]'
                      }`}
                    />
                  )}
                  <div
                    className={`relative z-10 w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 ${dotClass}`}
                  >
                    {step.state === 'completed' ? (
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden />
                    ) : step.state === 'rejected' ? (
                      <XCircle className="w-3.5 h-3.5" aria-hidden />
                    ) : step.state === 'escalated' ? (
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden />
                    ) : (
                      <Clock className="w-3.5 h-3.5" aria-hidden />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 pt-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[var(--text-primary)]">
                        {step.label}
                      </span>
                      {step.enteredAt && (
                        <span className="text-[11px] font-medium text-[var(--text-muted)] shrink-0">
                          {formatDurationCompact(stepElapsed)}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {step.ownerName}
                      {step.ownerRole !== step.ownerName && (
                        <> • <span className="text-[var(--text-muted)]">{step.ownerRole}</span></>
                      )}
                    </div>
                    {step.enteredAt && (
                      <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                        {step.completedAt
                          ? `Completed ${formatTimestamp(step.completedAt)}`
                          : `Arrived ${formatTimestamp(step.enteredAt)}`}
                      </div>
                    )}
                    {step.note && (
                      <p className="mt-1.5 text-xs text-[var(--text-primary)] bg-[var(--bg-surface-subtle)] rounded-lg px-2.5 py-1.5">
                        {step.note}
                      </p>
                    )}
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </section>

        {/* Request Details & Attachments */}
        <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 space-y-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Submitted Details
          </h2>
          <dl className="space-y-1.5 text-xs">
            {Object.entries(request.details).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3">
                <dt className="text-[var(--text-muted)]">{formatFieldLabel(k)}</dt>
                <dd className="font-semibold text-[var(--text-primary)] text-right">{v}</dd>
              </div>
            ))}
          </dl>
          {request.attachments.length > 0 && (
            <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap gap-1.5">
              {request.attachments.map((file) => (
                <span
                  key={file}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--bg-surface-subtle)] text-[11px] font-medium text-[var(--text-secondary)]"
                >
                  <Paperclip className="w-3 h-3" aria-hidden />
                  {file}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Message Thread */}
        <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Messages with {activeStep.ownerName}
          </h2>

          {request.messages.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              No messages yet. Use a quick reply below if you need to clarify something.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {request.messages.map((m) => {
                const isStudent = m.senderRole === 'student';
                const isSystem = m.senderRole === 'system';
                if (isSystem) {
                  return (
                    <div
                      key={m.id}
                      className="text-center text-[11px] text-[var(--text-muted)] bg-[var(--bg-surface-subtle)] rounded-lg px-2.5 py-1.5"
                    >
                      {m.text}
                    </div>
                  );
                }
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${isStudent ? 'items-end' : 'items-start'}`}
                  >
                    <span className="text-[10px] text-[var(--text-muted)] mb-0.5">
                      {m.senderName} • {formatTimestamp(m.timestamp)}
                    </span>
                    <div
                      className={`max-w-[85%] px-3 py-2 rounded-2xl text-xs leading-relaxed ${
                        isStudent
                          ? 'bg-[#003399] text-white rounded-br-sm'
                          : 'bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] rounded-bl-sm'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Canned quick replies */}
          <div className="flex flex-wrap gap-1.5">
            {QUICK_REPLIES.map((qr) => (
              <button
                key={qr}
                type="button"
                onClick={() => handleSendChat(qr)}
                className="min-h-[32px] px-2.5 rounded-full bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-secondary)] cursor-pointer"
              >
                {qr}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendChat(chatInput);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={`Message ${activeStep.ownerName}...`}
              aria-label="Message current owner"
              className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="min-w-[44px] min-h-[44px] rounded-xl bg-[#003399] hover:bg-[#00287A] text-white flex items-center justify-center cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>

        {/* Cancel Request (only when active) */}
        {!terminal && (
          <button
            type="button"
            onClick={() => {
              cancelRequest(request.id);
              showToast('Request cancelled.');
            }}
            className="w-full min-h-[44px] rounded-xl border border-[var(--border-subtle)] text-xs font-semibold text-[var(--digii-red-text)] hover:bg-[#FF0000]/8 cursor-pointer transition-colors"
          >
            Cancel request
          </button>
        )}
      </div>

      {/* Escalate Sheet */}
      <AnimatePresence>
        {escalateOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Escalate request"
          >
            <div
              onClick={() => setEscalateOpen(false)}
              className="fixed inset-0 bg-black/50"
            />
            <motion.form
              onSubmit={handleEscalateSubmit}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              className="relative z-10 w-full sm:w-[370px] rounded-t-3xl sm:rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                  <ShieldAlert className="w-4 h-4 text-[var(--text-purple)]" aria-hidden />
                  Escalate {request.id}
                </div>
                <button
                  type="button"
                  onClick={() => setEscalateOpen(false)}
                  aria-label="Close escalate modal"
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[var(--text-muted)]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Because the step SLA was crossed, this will notify{' '}
                <strong>{workflow.escalationTarget}</strong> for priority review.
              </p>
              <textarea
                required
                rows={3}
                value={escalateReason}
                onChange={(e) => setEscalateReason(e.target.value)}
                placeholder="Briefly explain the urgency (e.g. internship deadline tomorrow)..."
                className="w-full p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
              />
              <button
                type="submit"
                className="w-full min-h-[44px] rounded-xl bg-[#8A40FF] hover:bg-[#752AE8] text-white text-xs font-bold cursor-pointer"
              >
                Confirm Escalation
              </button>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* Add Info / Upload Document Sheet */}
      <AnimatePresence>
        {infoOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Add requested info"
          >
            <div onClick={() => setInfoOpen(false)} className="fixed inset-0 bg-black/50" />
            <motion.form
              onSubmit={handleInfoSubmit}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              className="relative z-10 w-full sm:w-[370px] rounded-t-3xl sm:rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Respond to {activeStep.ownerName}
                </h3>
                <button
                  type="button"
                  onClick={() => setInfoOpen(false)}
                  aria-label="Close"
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[var(--text-muted)]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <textarea
                rows={3}
                value={infoText}
                onChange={(e) => setInfoText(e.target.value)}
                placeholder="Write a reply or attach your document..."
                className="w-full p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
              />
              <button
                type="button"
                onClick={() => setInfoFile('Sem5_Fee_Receipt_UPI.pdf')}
                className="w-full min-h-[40px] rounded-xl border border-dashed border-[var(--border-strong)] text-xs font-semibold text-[var(--text-royal)] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FilePlus2 className="w-4 h-4" aria-hidden />
                {infoFile ? `Attached: ${infoFile}` : 'Attach Sem5_Fee_Receipt_UPI.pdf'}
              </button>
              <button
                type="submit"
                className="w-full min-h-[44px] rounded-xl bg-[#D60000] hover:bg-[#B80000] text-white text-xs font-bold cursor-pointer"
              >
                Send &amp; Resume Review
              </button>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
