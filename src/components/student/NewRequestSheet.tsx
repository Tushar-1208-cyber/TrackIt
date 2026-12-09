import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FilePlus2,
  Paperclip,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { REQUEST_TYPE_LIST, WORKFLOW_DEFINITIONS } from '../../lib/workflows';
import { formatExpectedDate, formatFieldLabel } from '../../lib/sla';
import { useTrackIt } from '../../lib/store';
import { REQUEST_TYPE_META, TypeIconPill } from '../ui/brandMeta';
import type { RequestType, ServiceRequest } from '../../types/trackit';

interface FieldDef {
  key: string;
  label: string;
  placeholder: string;
  required?: boolean;
  type?: 'text' | 'textarea' | 'select';
  options?: string[];
}

const DYNAMIC_FIELDS: Record<RequestType, { defaultTitle: string; fields: FieldDef[] }> = {
  certificate: {
    defaultTitle: 'Official Academic Transcript',
    fields: [
      { key: 'CertificateType', label: 'Certificate needed', placeholder: 'e.g. Official Transcript / Migration', required: true },
      { key: 'Purpose', label: 'Purpose', placeholder: 'e.g. Higher studies, Internship verification', required: true },
      { key: 'Copies', label: 'Format & copies', placeholder: 'e.g. Digital PDF + 2 sealed copies', required: true },
    ],
  },
  gate_pass: {
    defaultTitle: 'Campus Gate Pass',
    fields: [
      { key: 'OutDate', label: 'Date & time out', placeholder: 'e.g. Sat, 12 Dec • 10:00 AM', required: true },
      { key: 'ReturnDate', label: 'Expected return', placeholder: 'e.g. Sun, 13 Dec • 7:00 PM', required: true },
      { key: 'Destination', label: 'Destination', placeholder: 'e.g. Koramangala, Bengaluru', required: true },
      { key: 'Reason', label: 'Reason for travel', placeholder: 'Short note for warden approval', required: true, type: 'textarea' },
    ],
  },
  grievance: {
    defaultTitle: 'Campus Grievance Ticket',
    fields: [
      { key: 'Category', label: 'Category', placeholder: 'e.g. Hostel IT, Lab Equipment, Mess', required: true },
      { key: 'Location', label: 'Location / Block', placeholder: 'e.g. Kaveri Block 3rd Floor', required: true },
      { key: 'Impact', label: 'What happened?', placeholder: 'Describe the issue calmly and clearly', required: true, type: 'textarea' },
    ],
  },
  bonafide: {
    defaultTitle: 'Bonafide Student Letter',
    fields: [
      { key: 'Purpose', label: 'Purpose', placeholder: 'e.g. Education Loan, Passport, Internship', required: true },
      { key: 'AddressedTo', label: 'Addressed to', placeholder: 'e.g. Branch Manager, SBI Campus Branch', required: true },
      { key: 'AcademicYear', label: 'Academic year', placeholder: 'e.g. 2026–2027', required: true },
    ],
  },
  hostel: {
    defaultTitle: 'Hostel Service Request',
    fields: [
      { key: 'Room', label: 'Hostel & Room no.', placeholder: 'e.g. Kaveri Block • 312', required: true },
      { key: 'RequestKind', label: 'Request type', placeholder: 'e.g. Maintenance, Room Swap, Mess Rebate', required: true },
      { key: 'Notes', label: 'Details', placeholder: 'Any helpful details for caretaker', required: true, type: 'textarea' },
    ],
  },
  no_dues: {
    defaultTitle: 'No-Dues Clearance Request',
    fields: [
      { key: 'ClearanceType', label: 'Clearance reason', placeholder: 'e.g. Semester-end, Internship, Transfer', required: true },
      { key: 'Department', label: 'Department', placeholder: 'e.g. Computer Science & Engineering', required: true },
    ],
  },
};

export const NewRequestSheet: React.FC<{
  open: boolean;
  initialType?: RequestType | null;
  onClose: () => void;
}> = ({ open, initialType = null, onClose }) => {
  const navigate = useNavigate();
  const { createRequest, nowMs } = useTrackIt();

  const [step, setStep] = useState<'pick' | 'form' | 'review' | 'done'>('pick');
  const [selectedType, setSelectedType] = useState<RequestType>('certificate');
  const [title, setTitle] = useState('');
  const [fields, setFields] = useState<Record<string, string>>({});
  const [attachments, setAttachments] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [createdReq, setCreatedReq] = useState<ServiceRequest | null>(null);

  useEffect(() => {
    if (open) {
      if (initialType) {
        setSelectedType(initialType);
        setTitle(DYNAMIC_FIELDS[initialType].defaultTitle);
        setFields({});
        setAttachments([]);
        setErrors({});
        setCreatedReq(null);
        setStep('form');
      } else {
        setStep('pick');
        setFields({});
        setAttachments([]);
        setErrors({});
        setCreatedReq(null);
      }
    }
  }, [open, initialType]);

  const handleSelectType = (type: RequestType) => {
    setSelectedType(type);
    setTitle(DYNAMIC_FIELDS[type].defaultTitle);
    setFields({});
    setErrors({});
    setStep('form');
  };

  const validateForm = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!title.trim() || title.trim().length < 4) {
      nextErrors._title = 'Please enter a short descriptive title (at least 4 characters).';
    }
    for (const f of DYNAMIC_FIELDS[selectedType].fields) {
      if (f.required && !fields[f.key]?.trim()) {
        nextErrors[f.key] = `Please enter ${f.label.toLowerCase()}.`;
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNextToReview = () => {
    if (validateForm()) {
      setStep('review');
    }
  };

  const handleSubmit = () => {
    const created = createRequest({
      type: selectedType,
      title: title.trim(),
      details: fields,
      attachments,
    });
    setCreatedReq(created);
    setStep('done');
  };

  const handleAddSampleAttachment = () => {
    const sampleNames = ['Supporting_Document.pdf', 'Fee_Receipt_Sem5.pdf', 'ID_Card_Scan.png'];
    const next = sampleNames[attachments.length % sampleNames.length];
    if (!attachments.includes(next)) {
      setAttachments([...attachments, next]);
    }
  };

  const workflow = WORKFLOW_DEFINITIONS[selectedType];
  const totalSlaHours = workflow.steps.slice(1).reduce((s, st) => s + st.slaHours, 0);
  const expectedMs = nowMs + totalSlaHours * 3_600_000;

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="New campus service request"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            className="relative z-10 w-full sm:w-[390px] max-h-[90vh] sm:max-h-[790px] bg-[var(--bg-surface)] rounded-t-3xl sm:rounded-3xl border border-[var(--border-subtle)] shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-[var(--border-subtle)] shrink-0">
              <div className="flex items-center gap-2">
                {(step === 'form' || step === 'review') && (
                  <button
                    type="button"
                    onClick={() => setStep(step === 'review' ? 'form' : 'pick')}
                    aria-label="Go back"
                    className="min-w-[40px] min-h-[40px] -ml-2 rounded-xl flex items-center justify-center hover:bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] cursor-pointer"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                )}
                <div>
                  <h2 className="text-base font-bold text-[var(--text-primary)]">
                    {step === 'pick' && 'New Request'}
                    {step === 'form' && workflow.label}
                    {step === 'review' && 'Review & Approval Path'}
                    {step === 'done' && 'Request Submitted'}
                  </h2>
                  {step !== 'done' && (
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {step === 'pick' && 'Step 1 of 3 • Choose request type'}
                      {step === 'form' && 'Step 2 of 3 • Fill quick details'}
                      {step === 'review' && 'Step 3 of 3 • Confirm routing'}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close new request sheet"
                className="min-w-[44px] min-h-[44px] -mr-2 rounded-xl flex items-center justify-center hover:bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {step === 'pick' && (
                <div className="grid grid-cols-1 gap-2.5">
                  {REQUEST_TYPE_LIST.map((wf) => {
                    const meta = REQUEST_TYPE_META[wf.type];
                    return (
                      <button
                        key={wf.type}
                        type="button"
                        onClick={() => handleSelectType(wf.type)}
                        className="min-h-[64px] w-full text-left p-3.5 rounded-2xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] flex items-center gap-3 transition-colors cursor-pointer"
                      >
                        <TypeIconPill type={wf.type} size="md" />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-bold text-[var(--text-primary)]">
                            {meta.label}
                          </div>
                          <div className="text-xs text-[var(--text-muted)] truncate">
                            {wf.description}
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" aria-hidden />
                      </button>
                    );
                  })}
                </div>
              )}

              {step === 'form' && (
                <div className="space-y-3.5">
                  <div>
                    <label
                      htmlFor="req-title"
                      className="block text-xs font-semibold text-[var(--text-secondary)] mb-1"
                    >
                      Request title
                    </label>
                    <input
                      id="req-title"
                      type="text"
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value);
                        if (errors._title) setErrors((prev) => ({ ...prev, _title: '' }));
                      }}
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:border-[#003399]"
                    />
                    {errors._title && (
                      <p className="mt-1 text-xs font-medium text-[var(--digii-red-text)]">
                        {errors._title}
                      </p>
                    )}
                  </div>

                  {DYNAMIC_FIELDS[selectedType].fields.map((f) => (
                    <div key={f.key}>
                      <label
                        htmlFor={`field-${f.key}`}
                        className="block text-xs font-semibold text-[var(--text-secondary)] mb-1"
                      >
                        {f.label}
                      </label>
                      {f.type === 'textarea' ? (
                        <textarea
                          id={`field-${f.key}`}
                          rows={3}
                          placeholder={f.placeholder}
                          value={fields[f.key] ?? ''}
                          onChange={(e) => {
                            setFields((prev) => ({ ...prev, [f.key]: e.target.value }));
                            if (errors[f.key]) setErrors((prev) => ({ ...prev, [f.key]: '' }));
                          }}
                          className="w-full p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:border-[#003399]"
                        />
                      ) : (
                        <input
                          id={`field-${f.key}`}
                          type="text"
                          placeholder={f.placeholder}
                          value={fields[f.key] ?? ''}
                          onChange={(e) => {
                            setFields((prev) => ({ ...prev, [f.key]: e.target.value }));
                            if (errors[f.key]) setErrors((prev) => ({ ...prev, [f.key]: '' }));
                          }}
                          className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:border-[#003399]"
                        />
                      )}
                      {errors[f.key] && (
                        <p className="mt-1 text-xs font-medium text-[var(--digii-red-text)]">
                          {errors[f.key]}
                        </p>
                      )}
                    </div>
                  ))}

                  {/* Attachments placeholder */}
                  <div className="pt-1">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-[var(--text-secondary)]">
                        Attachments (optional)
                      </span>
                      <button
                        type="button"
                        onClick={handleAddSampleAttachment}
                        className="min-h-[36px] px-2.5 rounded-lg text-xs font-semibold text-[var(--text-royal)] hover:bg-[var(--bg-surface-subtle)] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <FilePlus2 className="w-3.5 h-3.5" aria-hidden />
                        Attach sample file
                      </button>
                    </div>
                    {attachments.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-[var(--border-strong)] p-3 text-center text-xs text-[var(--text-muted)]">
                        Tap “Attach sample file” to simulate adding a PDF or image
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {attachments.map((file) => (
                          <div
                            key={file}
                            className="flex items-center justify-between px-3 py-2 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs font-medium"
                          >
                            <span className="inline-flex items-center gap-2 truncate">
                              <Paperclip className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                              {file}
                            </span>
                            <button
                              type="button"
                              aria-label={`Remove ${file}`}
                              onClick={() => setAttachments(attachments.filter((a) => a !== file))}
                              className="p-1 text-[var(--text-muted)] hover:text-[var(--digii-red-text)] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {step === 'review' && (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] p-4">
                    <div className="flex items-center gap-2.5 mb-2">
                      <TypeIconPill type={selectedType} size="sm" />
                      <div className="text-sm font-bold text-[var(--text-primary)]">{title}</div>
                    </div>
                    <dl className="space-y-1.5 text-xs">
                      {Object.entries(fields).map(([k, v]) => (
                        <div key={k} className="flex justify-between gap-3">
                          <dt className="text-[var(--text-muted)]">{formatFieldLabel(k)}</dt>
                          <dd className="font-semibold text-[var(--text-primary)] text-right">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  {/* Exact Approval Path preview */}
                  <div className="rounded-2xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] p-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
                      Exact Approval Path
                    </h3>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                      {workflow.steps.map((s, idx) => (
                        <React.Fragment key={s.id}>
                          <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                            {idx === 0 ? 'You' : s.ownerRole}
                          </span>
                          {idx < workflow.steps.length - 1 && (
                            <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden />
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                    <p className="mt-3 text-xs text-[var(--text-secondary)]">
                      Expected completion: <strong>{formatExpectedDate(expectedMs)}</strong> (~{totalSlaHours}h total SLA)
                    </p>
                  </div>
                </div>
              )}

              {step === 'done' && createdReq && (
                <div className="py-4 text-center space-y-4">
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    className="w-16 h-16 mx-auto rounded-full bg-[#00D647]/20 text-[var(--text-green)] flex items-center justify-center"
                  >
                    <Check className="w-8 h-8 stroke-[2.8]" aria-hidden />
                  </motion.div>

                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Request ID • {createdReq.id}
                    </div>
                    <h3 className="text-lg font-extrabold text-[var(--text-primary)] mt-1">
                      You’re all set!
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Assigned to <strong>{createdReq.steps[1].ownerName}</strong> ({createdReq.steps[1].ownerRole}).
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] p-3.5 text-left text-xs space-y-1.5">
                    <div className="font-bold text-[var(--text-primary)]">Tracking Path</div>
                    <div className="text-[var(--text-secondary)]">
                      {workflow.steps.map((s, i) => (i === 0 ? 'You' : s.ownerRole)).join(' → ')}
                    </div>
                    <div className="text-[var(--text-muted)] pt-1">
                      Expected by <strong>{formatExpectedDate(expectedMs)}</strong>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer CTA */}
            <div className="p-4 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] shrink-0">
              {step === 'form' && (
                <button
                  type="button"
                  onClick={handleNextToReview}
                  className="w-full min-h-[48px] rounded-2xl bg-[#D60000] hover:bg-[#B80000] text-white text-sm font-bold cursor-pointer transition-colors"
                >
                  Review &amp; Check Path
                </button>
              )}
              {step === 'review' && (
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="w-full min-h-[48px] rounded-2xl bg-[#D60000] hover:bg-[#B80000] text-white text-sm font-bold cursor-pointer transition-colors"
                >
                  Submit Request
                </button>
              )}
              {step === 'done' && createdReq && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate(`/requests/${createdReq.id}`);
                  }}
                  className="w-full min-h-[48px] rounded-2xl bg-[#003399] hover:bg-[#00287A] text-white text-sm font-bold cursor-pointer transition-colors"
                >
                  Track {createdReq.id} Live
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
