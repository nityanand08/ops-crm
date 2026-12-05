import { Candidate } from '@/contexts/CandidateContext';

export type CandidateStatus = Candidate['status'];

export const STATUS_ORDER: CandidateStatus[] = [
  'New',
  'Screened',
  'Interviewed',
  'Hired',
  'Rejected',
];

export interface StatusStyle {
  label: CandidateStatus;
  badge: string;
  dot: string;
  bar: string;
  hex: string;
  columnAccent: string;
}

export const STATUS_STYLES: Record<CandidateStatus, StatusStyle> = {
  New: {
    label: 'New',
    badge:
      'bg-[#2563EB]/10 text-[#1D4ED8] dark:text-[#93C5FD] border-[#2563EB]/25',
    dot: 'bg-[#2563EB]',
    bar: 'bg-[#2563EB]',
    hex: '#2563EB',
    columnAccent: 'border-t-[#2563EB]',
  },
  Screened: {
    label: 'Screened',
    badge:
      'bg-[#B45309]/10 text-[#92400E] dark:text-[#FCD34D] border-[#B45309]/25',
    dot: 'bg-[#C26A1B]',
    bar: 'bg-[#C26A1B]',
    hex: '#C26A1B',
    columnAccent: 'border-t-[#C26A1B]',
  },
  Interviewed: {
    label: 'Interviewed',
    badge:
      'bg-[#D94E28]/10 text-[#B93C1A] dark:text-[#FDA487] border-[#D94E28]/25',
    dot: 'bg-[#D94E28]',
    bar: 'bg-[#D94E28]',
    hex: '#D94E28',
    columnAccent: 'border-t-[#D94E28]',
  },
  Hired: {
    label: 'Hired',
    badge:
      'bg-[#15803D]/10 text-[#166534] dark:text-[#86EFAC] border-[#15803D]/25',
    dot: 'bg-[#15803D]',
    bar: 'bg-[#15803D]',
    hex: '#15803D',
    columnAccent: 'border-t-[#15803D]',
  },
  Rejected: {
    label: 'Rejected',
    badge:
      'bg-zinc-500/10 text-zinc-700 dark:text-zinc-300 border-zinc-500/25',
    dot: 'bg-zinc-500',
    bar: 'bg-zinc-500',
    hex: '#71717A',
    columnAccent: 'border-t-zinc-500',
  },
};

export function getStatusStyle(status: string): StatusStyle {
  return (
    STATUS_STYLES[status as CandidateStatus] ?? {
      label: 'New',
      badge: 'bg-muted text-muted-foreground border-border',
      dot: 'bg-muted-foreground',
      bar: 'bg-muted-foreground',
      hex: '#71717A',
      columnAccent: 'border-t-muted-foreground',
    }
  );
}

const AVATAR_PALETTES = [
  'bg-stone-900 text-stone-50 dark:bg-stone-100 dark:text-stone-900 ring-border',
  'bg-[#D94E28]/12 text-[#B93C1A] dark:text-[#FDA487] ring-[#D94E28]/25',
  'bg-[#15803D]/12 text-[#166534] dark:text-[#86EFAC] ring-[#15803D]/25',
  'bg-[#2563EB]/12 text-[#1D4ED8] dark:text-[#93C5FD] ring-[#2563EB]/25',
  'bg-[#B45309]/12 text-[#92400E] dark:text-[#FCD34D] ring-[#B45309]/25',
  'bg-zinc-200/80 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100 ring-border',
];

export function getAvatarTone(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_PALETTES[Math.abs(hash) % AVATAR_PALETTES.length];
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? '')
    .join('');
}

export function computeMatchScore(candidate: Candidate): number {
  if (typeof candidate.matchScore === 'number') return candidate.matchScore;
  const skillScore = Math.min(candidate.skills.length * 6, 36);
  const expScore = candidate.workExperience.includes('5+')
    ? 24
    : candidate.workExperience.includes('3-5')
      ? 20
      : candidate.workExperience.includes('2-4')
        ? 17
        : 13;
  const statusBonus =
    candidate.status === 'Hired'
      ? 16
      : candidate.status === 'Interviewed'
        ? 12
        : candidate.status === 'Screened'
          ? 9
          : 6;
  const base = 24 + skillScore + expScore + statusBonus;
  return Math.max(64, Math.min(99, base));
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function exportCandidatesToCSV(
  candidates: Candidate[],
  filename = 'OpsCRM-crm-candidates.csv'
) {
  const headers = [
    'ID',
    'Name',
    'Email',
    'Phone',
    'Job Role',
    'Experience',
    'Status',
    'Location',
    'Education',
    'Skills',
    'Date Added',
    'Last Updated',
    'Notes',
  ];

  const escapeCsv = (val: string) =>
    `"${String(val ?? '').replace(/"/g, '""')}"`;

  const rows = candidates.map((c) =>
    [
      c.id,
      c.name,
      c.email,
      c.phone,
      c.jobRole,
      c.workExperience,
      c.status,
      c.location,
      c.education,
      c.skills.join('; '),
      c.dateAdded,
      c.lastUpdated,
      c.notes,
    ]
      .map(escapeCsv)
      .join(',')
  );

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadCandidateProfile(candidate: Candidate) {
  const lines = [
    `CANDIDATE DOSSIER — OpsCRM CRM v22`,
    `=======================================`,
    `Name:            ${candidate.name}`,
    `Role:            ${candidate.jobRole}`,
    `Status:          ${candidate.status}`,
    `Fit Index:       ${computeMatchScore(candidate)}%`,
    `Experience:      ${candidate.workExperience || 'N/A'}`,
    `Education:       ${candidate.education || 'N/A'}`,
    `Location:        ${candidate.location || 'N/A'}`,
    `Email:           ${candidate.email}`,
    `Phone:           ${candidate.phone}`,
    `Skills:          ${candidate.skills.join(', ') || 'N/A'}`,
    `Date Added:      ${candidate.dateAdded}`,
    `Last Updated:    ${candidate.lastUpdated}`,
    candidate.resumeUrl ? `Resume File:     ${candidate.resumeUrl}` : '',
    ``,
    `Notes:`,
    candidate.notes || 'No notes recorded.',
  ].filter((line) => line !== undefined);

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${candidate.name.toLowerCase().replace(/\s+/g, '-')}-profile.txt`;
  link.click();
  URL.revokeObjectURL(url);
}
