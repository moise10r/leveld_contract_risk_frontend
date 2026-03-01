'use client';

import { useState } from 'react';
import { RiskClause, CLAUSE_TYPE_LABELS } from '@/lib/types';
import { SeverityBadge } from '@/components/ui/SeverityBadge';

interface Props {
  clause: RiskClause;
  index: number;
}

export function ClauseCard({ clause, index }: Props) {
  const [expanded, setExpanded] = useState(false);

  const leftBorderColor = {
    HIGH: 'border-l-[var(--color-high)]',
    MEDIUM: 'border-l-[var(--color-medium)]',
    LOW: 'border-l-[var(--color-low)]',
  }[clause.severity];

  const previewText =
    clause.text.length > 180 ? clause.text.slice(0, 180) + '…' : clause.text;

  return (
    <article
      className={[
        'glass-card glass-card-hover border-l-4 animate-slide-up',
        leftBorderColor,
      ].join(' ')}
      style={{ animationDelay: `${Math.min(index * 60, 400)}ms` }}
    >
      {/* Header — clicking toggles expand when clause text is long */}
      <div
        className={['p-5 pb-4', clause.text.length > 180 ? 'cursor-pointer select-none' : ''].join(' ')}
        onClick={clause.text.length > 180 ? () => setExpanded((v) => !v) : undefined}
      >
        <div className="flex flex-wrap items-start gap-3 mb-3">
          <SeverityBadge severity={clause.severity} />
          <span className="inline-flex items-center text-xs px-2.5 py-1 rounded-full bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] border border-[var(--color-border)]">
            {CLAUSE_TYPE_LABELS[clause.type]}
          </span>
          {clause.location && (
            <span className="text-xs text-[var(--color-text-muted)] ml-auto">
              {clause.location}
            </span>
          )}
        </div>

        <h3 className="text-base font-semibold text-[var(--color-text-primary)] mb-1">
          {clause.title}
        </h3>
      </div>

      {/* Clause text preview */}
      <div className="px-5 pb-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] mb-2">
          Original Clause
        </div>
        <blockquote
          className={[
            'text-xs text-[var(--color-text-secondary)] font-mono leading-relaxed',
            'bg-[var(--color-bg-base)] rounded-lg p-3 border-l-2 border-[var(--color-border)]',
            'transition-all duration-300',
          ].join(' ')}
        >
          {expanded ? clause.text : previewText}
        </blockquote>
        {clause.text.length > 180 && (
          <button
            onClick={() => setExpanded((v) => !v)}
            className="text-xs text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] mt-2 transition-colors"
          >
            {expanded ? '↑ Show less' : '↓ Show full clause'}
          </button>
        )}
      </div>

      {/* Risk explanation */}
      <div className="px-5 pb-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] mb-2">
          Why this is risky
        </div>
        <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
          {clause.explanation}
        </p>

        {/* Risk factors */}
        {clause.riskFactors.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {clause.riskFactors.map((factor, i) => (
              <span
                key={i}
                className="text-xs px-2 py-0.5 rounded bg-[var(--color-bg-elevated)] text-[var(--color-text-muted)] border border-[var(--color-border)] transition-colors duration-150 hover:border-border-hover hover:text-text-secondary select-none"
              >
                {factor}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Recommendation */}
      <div className="px-5 pb-5">
        <div className="rounded-lg p-4 bg-[var(--color-accent-muted)] border border-[rgba(59,130,246,0.2)]">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-base">💡</span>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent)]">
              Recommendation
            </span>
          </div>
          <p className="text-sm text-[var(--color-text-primary)] leading-relaxed">
            {clause.recommendation}
          </p>
        </div>
      </div>
    </article>
  );
}
