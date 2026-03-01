'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { ContractAnalysis, PipelineStage, ProgressEvent, RiskClause } from '@/lib/types';
import { subscribeToProgress, getAnalysis } from '@/lib/api';
import { AnalysisProgress } from '@/components/analysis/AnalysisProgress';
import { ClauseCard } from '@/components/analysis/ClauseCard';
import { RiskDashboard } from '@/components/analysis/RiskDashboard';

type PagePhase = 'loading' | 'complete' | 'error';

export default function AnalysisPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [phase, setPhase] = useState<PagePhase>('loading');
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState<PipelineStage | null>('parsing');
  const [message, setMessage] = useState('Connecting to analysis…');
  const [fileName, setFileName] = useState('contract');
  const [result, setResult] = useState<ContractAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [streamingClauses, setStreamingClauses] = useState<RiskClause[]>([]);

  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!id) return;

    const cleanup = subscribeToProgress(
      id,
      (event: ProgressEvent) => {
        if (event.event === 'progress') {
          setProgress(event.progress);
          setStage(event.stage);
          setMessage(event.message);
        } else if (event.event === 'clause' && event.clause) {
          setStreamingClauses((prev) => [...prev, event.clause!]);
        } else if (event.event === 'complete' && event.data) {
          setResult(event.data);
          setFileName(event.data.fileName);
          setPhase('complete');
        } else if (event.event === 'error') {
          setError(event.error ?? 'An unknown error occurred during analysis');
          setPhase('error');
        }
      },
      async () => {
        // SSE error — try fetching the result (cached by React Query)
        try {
          const analysis = await queryClient.fetchQuery({
            queryKey: ['analysis', id],
            queryFn: () => getAnalysis(id),
          });
          if (analysis.status === 'complete') {
            setResult(analysis);
            setFileName(analysis.fileName);
            setPhase('complete');
          } else if (analysis.status === 'failed') {
            setError(analysis.error ?? 'Analysis failed');
            setPhase('error');
          }
        } catch {
          setError('Unable to connect to the analysis server. Please try again.');
          setPhase('error');
        }
      },
    );

    cleanupRef.current = cleanup;
    return () => cleanup();
  }, [id]);

  if (phase === 'loading') {
    return (
      <div className="min-h-screen flex flex-col">
        {/* Nav */}
        <nav className="border-b border-[var(--color-border)] px-4 sm:px-6 py-4">
          <div className="max-w-6xl mx-auto">
            <span className="text-xl font-black gradient-text-blue tracking-tight">Leveld</span>
          </div>
        </nav>

        <main className="flex-1 px-4 py-12">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-10">
              <h1 className="text-2xl font-bold text-[var(--color-text-primary)] mb-2">
                Analysing Your Contract
              </h1>
              <p className="text-[var(--color-text-secondary)] text-sm">
                Our AI pipeline is reviewing every clause. This takes 30–90 seconds.
              </p>
            </div>

            <AnalysisProgress
              stage={stage}
              progress={progress}
              message={message}
              fileName={fileName}
            />

            {streamingClauses.length > 0 && (
              <div className="mt-10">
                <p className="text-sm text-[var(--color-text-secondary)] mb-4">
                  {streamingClauses.length} clause{streamingClauses.length !== 1 ? 's' : ''} analysed so far…
                </p>
                <div className="flex flex-col gap-4">
                  {streamingClauses.map((clause, i) => (
                    <ClauseCard key={clause.id} clause={clause} index={i} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  if (phase === 'error') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <div className="max-w-md text-center">
          <div className="text-6xl mb-6">⚠️</div>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)] mb-3">
            Analysis Failed
          </h1>
          <p className="text-[var(--color-text-secondary)] mb-6 text-sm leading-relaxed">
            {error}
          </p>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-3 rounded-xl bg-[var(--color-accent)] text-white font-semibold hover:bg-[var(--color-accent-hover)] transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'complete' && result) {
    return <RiskDashboard analysis={result} onReset={() => router.push('/')} />;
  }

  return null;
}
