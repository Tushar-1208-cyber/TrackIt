import React from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Send,
  XCircle,
} from 'lucide-react';
import { motion } from 'framer-motion';
import type { RequestStatus } from '../../types/trackit';

interface StatusConfig {
  label: string;
  bgClass: string;
  textStyle: string;
  borderClass: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

export const STATUS_CONFIG: Record<RequestStatus, StatusConfig> = {
  submitted: {
    label: 'Submitted',
    bgClass: 'bg-[#0098FF]/14 dark:bg-[#0098FF]/22',
    textStyle: 'var(--text-blue)',
    borderClass: 'border-[#0098FF]/30',
    icon: Send,
  },
  in_review: {
    label: 'In review',
    // Yellow fill with dark text for WCAG AA (>= 4.5:1)
    bgClass: 'bg-[#FFBC00] dark:bg-[#FFBC00]',
    textStyle: '#1A1400',
    borderClass: 'border-[#E0A500]',
    icon: Clock,
  },
  needs_action: {
    label: 'Needs action from you',
    bgClass: 'bg-[#FF5500]/14 dark:bg-[#FF5500]/22',
    textStyle: 'var(--text-orange)',
    borderClass: 'border-[#FF5500]/35',
    icon: AlertCircle,
  },
  approved: {
    label: 'Approved',
    bgClass: 'bg-[#00D647]/18 dark:bg-[#00D647]/22',
    textStyle: 'var(--text-green)',
    borderClass: 'border-[#00D647]/40',
    icon: CheckCircle2,
  },
  rejected: {
    label: 'Rejected',
    bgClass: 'bg-[#FF0000]/12 dark:bg-[#FF0000]/22',
    textStyle: 'var(--digii-red-text)',
    borderClass: 'border-[#FF0000]/30',
    icon: XCircle,
  },
  escalated: {
    label: 'Escalated',
    bgClass: 'bg-[#8A40FF]/14 dark:bg-[#8A40FF]/24',
    textStyle: 'var(--text-purple)',
    borderClass: 'border-[#8A40FF]/35',
    icon: ArrowUpRight,
  },
};

export const StatusChip: React.FC<{
  status: RequestStatus;
  compact?: boolean;
}> = ({ status, compact = false }) => {
  const cfg = STATUS_CONFIG[status];
  const Icon = cfg.icon;

  return (
    <motion.span
      key={status}
      initial={{ scale: 0.94, opacity: 0.85 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.2 }}
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold leading-none whitespace-nowrap ${
        compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
      } ${cfg.bgClass} ${cfg.borderClass}`}
      style={{ color: cfg.textStyle }}
    >
      <Icon className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} aria-hidden />
      <span>{cfg.label}</span>
    </motion.span>
  );
};
