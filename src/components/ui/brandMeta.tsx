import React from 'react';
import {
  Award,
  BedDouble,
  CheckSquare,
  FileCheck2,
  MessageSquareWarning,
  QrCode,
} from 'lucide-react';
import type { RequestType } from '../../types/trackit';

export interface TypeMeta {
  label: string;
  shortLabel: string;
  accentHex: string;
  textCssVar: string;
  softBgClass: string;
  borderClass: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

export const REQUEST_TYPE_META: Record<RequestType, TypeMeta> = {
  certificate: {
    label: 'Certificate',
    shortLabel: 'Certificate',
    accentHex: '#0098FF',
    textCssVar: 'var(--text-blue)',
    softBgClass: 'bg-[#0098FF]/12 dark:bg-[#0098FF]/20',
    borderClass: 'border-[#0098FF]/30',
    icon: Award,
  },
  gate_pass: {
    label: 'Gate Pass',
    shortLabel: 'Gate Pass',
    accentHex: '#8A40FF',
    textCssVar: 'var(--text-purple)',
    softBgClass: 'bg-[#8A40FF]/12 dark:bg-[#8A40FF]/20',
    borderClass: 'border-[#8A40FF]/30',
    icon: QrCode,
  },
  grievance: {
    label: 'Grievance',
    shortLabel: 'Grievance',
    accentHex: '#FF5500',
    textCssVar: 'var(--text-orange)',
    softBgClass: 'bg-[#FF5500]/12 dark:bg-[#FF5500]/20',
    borderClass: 'border-[#FF5500]/30',
    icon: MessageSquareWarning,
  },
  bonafide: {
    label: 'Bonafide / Letters',
    shortLabel: 'Bonafide',
    accentHex: '#003399',
    textCssVar: 'var(--text-royal)',
    softBgClass: 'bg-[#003399]/10 dark:bg-[#8AB4FF]/15',
    borderClass: 'border-[#003399]/25 dark:border-[#8AB4FF]/30',
    icon: FileCheck2,
  },
  hostel: {
    label: 'Hostel',
    shortLabel: 'Hostel',
    accentHex: '#FF0086',
    textCssVar: 'var(--text-pink)',
    softBgClass: 'bg-[#FF0086]/12 dark:bg-[#FF0086]/20',
    borderClass: 'border-[#FF0086]/30',
    icon: BedDouble,
  },
  no_dues: {
    label: 'No-Dues',
    shortLabel: 'No-Dues',
    accentHex: '#00D647',
    textCssVar: 'var(--text-green)',
    softBgClass: 'bg-[#00D647]/15 dark:bg-[#00D647]/20',
    borderClass: 'border-[#00D647]/35',
    icon: CheckSquare,
  },
};

export const TypeIconPill: React.FC<{
  type: RequestType;
  size?: 'sm' | 'md' | 'lg';
}> = ({ type, size = 'md' }) => {
  const meta = REQUEST_TYPE_META[type];
  const Icon = meta.icon;
  const sizeClass =
    size === 'sm' ? 'w-8 h-8 rounded-lg' : size === 'lg' ? 'w-11 h-11 rounded-2xl' : 'w-10 h-10 rounded-xl';
  const iconSize = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-5 h-5' : 'w-[18px] h-[18px]';

  return (
    <div
      className={`${sizeClass} ${meta.softBgClass} border ${meta.borderClass} flex items-center justify-center shrink-0`}
      style={{ color: meta.textCssVar }}
    >
      <Icon className={iconSize} aria-hidden />
    </div>
  );
};
