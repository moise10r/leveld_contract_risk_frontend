'use client';

import { PipelineStage, PIPELINE_STAGES } from '@/lib/types';

interface Props {
  stage: PipelineStage | null;
  progress: number;
  message: string;
  fileName: string;
}

const ORDERED_STAGES: PipelineStage[] = [
  'parsing',
  'chunking',
  'identifying',
  'scoring',
  'recommending',
  'summarising',
  'complete',
];

function getStageStatus(
  stage: PipelineStage,
  currentStage: PipelineStage | null,
): 'done' | 'active' | 'pending' {
  if (!currentStage || currentStage === 'error') return 'pending';
  if (currentStage === 'complete') return 'done';

  const currentIdx = ORDERED_STAGES.indexOf(currentStage);
  const stageIdx = ORDERED_STAGES.indexOf(stage);

  if (stageIdx < currentIdx) return 'done';
  if (stageIdx === currentIdx) return 'active';
  return 'pending';
}

export function AnalysisProgress({ stage, progress, message, fileName }: Props) {
  return (
    <div className="w-full max-w-lg mx-auto animate-fade-in">
      {/* File name */}
      <div className="flex items-center gap-2 mb-8 justify-center">
        <span className="text-lg">📄</span>
        <span className="text-[var(--color-text-secondary)] text-sm truncate max-w-xs">
          {fileName}
        </span>
      </div>

      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-[var(--color-text-secondary)]">{message}</span>
          <span className="text-sm font-semibold text-[var(--color-accent)]">{progress}%</span>
        </div>
        <div className="h-1.5 bg-[var(--color-bg-elevated)] rounded-full overflow-hidden">
          <div
            className="h-full bg-[var(--color-accent)] rounded-full transition-all duration-700 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Pipeline stages */}
      <div className="space-y-3">
        {ORDERED_STAGES.filter((s) => s !== 'complete').map((s, i) => {
          const status = getStageStatus(s, stage);
          const config = PIPELINE_STAGES[s];

          return (
            <div
              key={s}
              className={[
                'flex items-center gap-4 p-4 rounded-xl border transition-all duration-500',
                status === 'active'
                  ? 'bg-[var(--color-accent-muted)] border-[rgba(59,130,246,0.3)]'
                  : status === 'done'
                  ? 'bg-[var(--color-bg-surface)] border-[var(--color-border)] opacity-60'
                  : 'bg-[var(--color-bg-surface)] border-[var(--color-border)] opacity-30',
              ].join(' ')}
              style={{ animationDelay: `${i * 60}ms` }}
            >
              {/* Status icon */}
              <div className="shrink-0 w-8 h-8 flex items-center justify-center">
                {status === 'done' ? (
                  <span className="text-[var(--color-low)] text-lg">✓</span>
                ) : status === 'active' ? (
                  <div className="relative">
                    <div className="w-3 h-3 rounded-full bg-[var(--color-accent)] animate-ping absolute" />
                    <div className="w-3 h-3 rounded-full bg-[var(--color-accent)]" />
                  </div>
                ) : (
                  <div className="w-3 h-3 rounded-full bg-[var(--color-bg-elevated)]" />
                )}
              </div>

              {/* Label */}
              <div className="flex-1 min-w-0">
                <p
                  className={[
                    'text-sm font-medium',
                    status === 'active'
                      ? 'text-[var(--color-text-primary)]'
                      : status === 'done'
                      ? 'text-[var(--color-text-secondary)]'
                      : 'text-[var(--color-text-muted)]',
                  ].join(' ')}
                >
                  {config.label}
                </p>
              </div>

              {/* Stage icon */}
              <span className="text-lg opacity-60">{config.icon}</span>
            </div>
          );
        })}
      </div>

      <p className="text-center text-xs text-[var(--color-text-muted)] mt-8">
        This typically takes 30–90 seconds depending on document length
      </p>
    </div>
  );
}
