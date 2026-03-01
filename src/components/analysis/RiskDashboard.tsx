'use client';

import { useState } from 'react';
import { ContractAnalysis, RiskSeverity } from '@/lib/types';
import { OverallRiskIndicator } from '@/components/ui/SeverityBadge';
import { RiskSummary } from './RiskSummary';
import { ClauseCard } from './ClauseCard';

interface Props {
  analysis: ContractAnalysis;
  onReset: () => void;
}

type FilterSeverity = RiskSeverity | 'ALL';

export function RiskDashboard({ analysis, onReset }: Props) {
  const [filter, setFilter] = useState<FilterSeverity>('ALL');

  const { clauses, summary, fileName } = analysis;

  const counts = {
    HIGH: clauses.filter((c) => c.severity === 'HIGH').length,
    MEDIUM: clauses.filter((c) => c.severity === 'MEDIUM').length,
    LOW: clauses.filter((c) => c.severity === 'LOW').length,
  };

  const filteredClauses =
    filter === 'ALL' ? clauses : clauses.filter((c) => c.severity === filter);

  const sortedClauses = [...filteredClauses].sort((a, b) => {
    const order = { HIGH: 0, MEDIUM: 1, LOW: 2 };
    return order[a.severity] - order[b.severity];
  });

  return (
    <div className="min-h-screen">
      {/* Sticky header */}
      <header className="sticky top-0 z-20 bg-[var(--color-bg-base)]/90 backdrop-blur-md border-b border-[var(--color-border)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-lg font-bold gradient-text-blue tracking-tight shrink-0">
              Leveld
            </span>
            <span className="text-[var(--color-border-hover)] hidden sm:block">|</span>
            <span className="text-sm text-[var(--color-text-secondary)] truncate hidden sm:block">
              {fileName}
            </span>
          </div>
          <button
            onClick={onReset}
            className="shrink-0 text-sm px-4 py-2 rounded-lg border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-border-hover)] transition-all"
          >
            ← New Analysis
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Overall risk */}
        <div className="mb-6 animate-fade-in">
          {summary && (
            <OverallRiskIndicator severity={summary.overallRisk} />
          )}
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mb-8 animate-fade-in animate-delay-100">
          {(
            [
              { label: 'High Risk', severity: 'HIGH' as RiskSeverity, count: counts.HIGH, color: 'var(--color-high)', muted: 'var(--color-high-muted)', border: 'var(--color-high-border)' },
              { label: 'Medium Risk', severity: 'MEDIUM' as RiskSeverity, count: counts.MEDIUM, color: 'var(--color-medium)', muted: 'var(--color-medium-muted)', border: 'var(--color-medium-border)' },
              { label: 'Low Risk', severity: 'LOW' as RiskSeverity, count: counts.LOW, color: 'var(--color-low)', muted: 'var(--color-low-muted)', border: 'var(--color-low-border)' },
            ] as const
          ).map(({ label, severity, count, color, muted, border }) => (
            <button
              key={severity}
              onClick={() => setFilter(filter === severity ? 'ALL' : severity)}
              className={[
                'glass-card p-4 text-center transition-all duration-200 cursor-pointer',
                filter === severity
                  ? 'ring-2 scale-[1.02]'
                  : 'hover:border-[var(--color-border-hover)]',
              ].join(' ')}
              style={
                filter === severity
                  ? {
                      backgroundColor: muted,
                      ringColor: border,
                      borderColor: border,
                    }
                  : {}
              }
            >
              <div
                className="text-3xl font-black mb-1"
                style={{ color }}
              >
                {count}
              </div>
              <div className="text-xs text-[var(--color-text-muted)]">{label}</div>
            </button>
          ))}
        </div>

        {/* Two-column layout: summary left, clauses right */}
        <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6">
          {/* Summary panel */}
          {summary && (
            <div className="lg:sticky lg:top-20 lg:self-start animate-fade-in animate-delay-200">
              <RiskSummary
                summary={summary}
                fileName={fileName}
                clauseCount={clauses.length}
              />
            </div>
          )}

          {/* Clause list */}
          <div>
            {/* Filter bar */}
            <div className="flex items-center justify-between mb-4 animate-fade-in animate-delay-200">
              <div className="flex items-center gap-2">
                <span className="text-sm text-[var(--color-text-secondary)]">
                  Showing {sortedClauses.length} of {clauses.length} clauses
                </span>
                {filter !== 'ALL' && (
                  <button
                    onClick={() => setFilter('ALL')}
                    className="text-xs text-[var(--color-accent)] hover:underline"
                  >
                    Clear filter
                  </button>
                )}
              </div>
            </div>

            {sortedClauses.length === 0 ? (
              <div className="glass-card p-12 text-center animate-fade-in">
                <div className="text-4xl mb-4">🔍</div>
                <p className="text-[var(--color-text-secondary)]">
                  No {filter !== 'ALL' ? filter.toLowerCase() + ' risk' : ''} clauses found
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {sortedClauses.map((clause, i) => (
                  <ClauseCard key={clause.id} clause={clause} index={i} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
