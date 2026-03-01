'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { UploadZone } from '@/components/upload/UploadZone';
import { submitContract } from '@/lib/api';

const FEATURES = [
  {
    icon: '🔍',
    title: 'Multi-Step AI Pipeline',
    desc: 'Six-stage analysis: parse, chunk, identify, score, recommend, and summarise — not a single mega-prompt.',
  },
  {
    icon: '⚖️',
    title: 'Contextual Risk Scoring',
    desc: 'Severity is assessed in context. A £1,000 liability cap on a £500k project scores HIGH — keyword matching misses that.',
  },
  {
    icon: '💡',
    title: 'Actionable Recommendations',
    desc: 'Every risk clause comes with a specific, negotiable amendment — not generic legal disclaimers.',
  },
];

const CLAUSE_TYPES = [
  'Liability caps', 'IP ownership', 'Termination rights',
  'Payment penalties', 'Change control', 'Indemnification',
  'Confidentiality', 'Warranty exclusions',
];

export default function HomePage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(
    async (payload: { file?: File; text?: string }) => {
      setSubmitting(true);
      setError(null);
      try {
        const { analysisId } = await submitContract(payload);
        router.push(`/analysis/${analysisId}`);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
        setSubmitting(false);
      }
    },
    [router],
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="border-b border-[var(--color-border)] px-4 sm:px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl font-black gradient-text-blue tracking-tight">Leveld</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--color-accent-muted)] text-[var(--color-accent)] border border-[rgba(59,130,246,0.3)] font-medium">
              AI
            </span>
          </div>
          <span className="text-xs text-[var(--color-text-muted)] hidden sm:block">
            Contract Risk Analyser
          </span>
        </div>
      </nav>

      {/* Hero */}
      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-12 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--color-accent-muted)] border border-[rgba(59,130,246,0.3)] text-[var(--color-accent)] text-xs font-semibold mb-6 animate-fade-in">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] animate-pulse" />
            AI-Powered · Live Analysis Pipeline
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight mb-5 animate-fade-in animate-delay-100">
            <span className="gradient-text">Know your contract risks</span>
            <br />
            <span className="text-[var(--color-text-secondary)]">before you sign</span>
          </h1>

          <p className="text-[var(--color-text-secondary)] text-lg max-w-xl mx-auto mb-4 animate-fade-in animate-delay-200">
            Upload a contract PDF or paste the text. Our AI pipeline identifies risky clauses,
            scores their severity, and gives you specific recommendations — in under two minutes.
          </p>

          {/* Clause type chips */}
          <div className="flex flex-wrap justify-center gap-2 mb-10 animate-fade-in animate-delay-300">
            {CLAUSE_TYPES.map((t) => (
              <span
                key={t}
                className="text-xs px-2.5 py-1 rounded-full bg-[var(--color-bg-surface)] border border-[var(--color-border)] text-[var(--color-text-muted)]"
              >
                {t}
              </span>
            ))}
          </div>

          {/* Upload zone */}
          <div className="animate-fade-in animate-delay-300">
            <UploadZone onSubmit={handleSubmit} disabled={submitting} />
          </div>

          {error && (
            <div className="mt-4 max-w-md mx-auto p-4 rounded-xl bg-[var(--color-high-muted)] border border-[var(--color-high-border)] text-[var(--color-high)] text-sm animate-fade-in">
              {error}
            </div>
          )}
        </section>

        {/* Features */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {FEATURES.map((f, i) => (
              <div
                key={f.title}
                className="glass-card p-6 animate-slide-up"
                style={{ animationDelay: `${400 + i * 80}ms` }}
              >
                <div className="text-3xl mb-4">{f.icon}</div>
                <h3 className="text-sm font-semibold text-[var(--color-text-primary)] mb-2">
                  {f.title}
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--color-border)] px-4 sm:px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <span className="text-xs text-[var(--color-text-muted)]">
            Powered by Claude (Anthropic)
          </span>
          <span className="text-xs text-[var(--color-text-muted)]">
            Not a substitute for legal advice
          </span>
        </div>
      </footer>
    </div>
  );
}
