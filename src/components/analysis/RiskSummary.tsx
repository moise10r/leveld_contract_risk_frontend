import { ContractSummary, RiskSeverity } from '@/lib/types';

interface Props {
  summary: ContractSummary;
  fileName: string;
  clauseCount: number;
}

const SIGNAL_CONFIG = {
  SIGN: { label: 'Safe to Sign', color: 'text-[var(--color-low)]', icon: '✅' },
  NEGOTIATE: { label: 'Negotiate First', color: 'text-[var(--color-medium)]', icon: '⚖️' },
  REJECT: { label: 'Do Not Sign', color: 'text-[var(--color-high)]', icon: '🚫' },
  REVIEW: { label: 'Legal Review Advised', color: 'text-[var(--color-accent)]', icon: '🔍' },
};

export function RiskSummary({ summary, fileName, clauseCount }: Props) {
  const signal = SIGNAL_CONFIG[summary.signalRecommendation];

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Executive summary */}
      <div className="glass-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-text-muted)] mb-1">
              Executive Summary
            </p>
            <h2 className="text-base font-semibold text-[var(--color-text-primary)] truncate max-w-sm">
              {fileName}
            </h2>
          </div>
          <div className="text-right">
            <div className={`text-xl mb-0.5 ${signal.color} font-bold`}>
              {signal.icon} {signal.label}
            </div>
            <p className="text-xs text-[var(--color-text-muted)]">{clauseCount} risk clauses identified</p>
          </div>
        </div>

        <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed border-t border-[var(--color-border)] pt-4">
          {summary.executiveSummary}
        </p>
      </div>

      {/* Key themes */}
      {summary.keyThemes.length > 0 && (
        <div className="glass-card p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-text-muted)] mb-3">
            Key Risk Themes
          </p>
          <div className="flex flex-wrap gap-2">
            {summary.keyThemes.map((theme, i) => (
              <span
                key={i}
                className="text-sm px-3 py-1.5 rounded-full bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] border border-[var(--color-border)] transition-all duration-150 hover:border-border-hover hover:text-text-primary hover:bg-bg-card select-none"
              >
                {theme}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Critical items */}
      {summary.criticalItems.length > 0 && (
        <div className="glass-card p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-text-muted)] mb-4">
            Priority Negotiation Points
          </p>
          <ol className="space-y-3">
            {summary.criticalItems.map((item, i) => (
              <li key={i} className="flex gap-4 rounded-lg px-2 py-1 -mx-2 transition-colors duration-150 hover:bg-bg-elevated">
                <span className="shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-[var(--color-accent-muted)] text-[var(--color-accent)] text-xs font-bold border border-[rgba(59,130,246,0.3)]">
                  {i + 1}
                </span>
                <div>
                  <p className="text-sm font-medium text-[var(--color-text-primary)] mb-0.5">
                    {item.item}
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)]">{item.action}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
