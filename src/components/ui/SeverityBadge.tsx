import { RiskSeverity } from '@/lib/types';

interface Props {
  severity: RiskSeverity;
  size?: 'sm' | 'md' | 'lg';
}

const SEVERITY_CONFIG = {
  HIGH: {
    label: 'High Risk',
    dot: 'bg-[var(--color-high)]',
    bg: 'bg-[var(--color-high-muted)]',
    text: 'text-[var(--color-high)]',
    border: 'border border-[var(--color-high-border)]',
    glow: 'shadow-[0_0_8px_rgba(239,68,68,0.3)]',
  },
  MEDIUM: {
    label: 'Medium Risk',
    dot: 'bg-[var(--color-medium)]',
    bg: 'bg-[var(--color-medium-muted)]',
    text: 'text-[var(--color-medium)]',
    border: 'border border-[var(--color-medium-border)]',
    glow: '',
  },
  LOW: {
    label: 'Low Risk',
    dot: 'bg-[var(--color-low)]',
    bg: 'bg-[var(--color-low-muted)]',
    text: 'text-[var(--color-low)]',
    border: 'border border-[var(--color-low-border)]',
    glow: '',
  },
};

const SIZE_CLASSES = {
  sm: 'text-xs px-2 py-0.5',
  md: 'text-xs px-2.5 py-1',
  lg: 'text-sm px-3 py-1.5',
};

export function SeverityBadge({ severity, size = 'md' }: Props) {
  const config = SEVERITY_CONFIG[severity];

  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full font-semibold tracking-wide',
        config.bg,
        config.text,
        config.border,
        config.glow,
        SIZE_CLASSES[size],
      ].join(' ')}
    >
      <span className={`inline-block w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

export function OverallRiskIndicator({ severity }: { severity: RiskSeverity }) {
  const config = SEVERITY_CONFIG[severity];

  const bgGradients = {
    HIGH: 'from-red-950/60 via-[var(--color-bg-card)] to-[var(--color-bg-card)]',
    MEDIUM: 'from-amber-950/60 via-[var(--color-bg-card)] to-[var(--color-bg-card)]',
    LOW: 'from-green-950/60 via-[var(--color-bg-card)] to-[var(--color-bg-card)]',
  };

  const labels = {
    HIGH: 'This contract carries significant risk and requires attention before signing.',
    MEDIUM: 'This contract contains clauses that warrant negotiation before signing.',
    LOW: 'This contract presents low risk. Review the details below before proceeding.',
  };

  return (
    <div
      className={`glass-card bg-gradient-to-r ${bgGradients[severity]} p-6 flex items-center gap-6`}
    >
      <div className={`shrink-0 text-5xl font-black ${config.text}`}>
        {severity}
      </div>
      <div>
        <div className={`text-xs font-semibold uppercase tracking-widest ${config.text} mb-1`}>
          Overall Risk Level
        </div>
        <p className="text-[var(--color-text-secondary)] text-sm">{labels[severity]}</p>
      </div>
    </div>
  );
}
