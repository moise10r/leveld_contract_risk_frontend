'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { ContractAnalysis, PipelineStage, ProgressEvent } from '@/lib/types';
import { submitContract, subscribeToProgress } from '@/lib/api';

export type AnalysisPhase = 'idle' | 'uploading' | 'processing' | 'complete' | 'error';

interface AnalysisState {
  phase: AnalysisPhase;
  analysisId: string | null;
  progress: number;
  stage: PipelineStage | null;
  stageMessage: string;
  result: ContractAnalysis | null;
  error: string | null;
}

const INITIAL_STATE: AnalysisState = {
  phase: 'idle',
  analysisId: null,
  progress: 0,
  stage: null,
  stageMessage: '',
  result: null,
  error: null,
};

export function useAnalysis() {
  const [state, setState] = useState<AnalysisState>(INITIAL_STATE);
  const cleanupRef = useRef<(() => void) | null>(null);

  const submitMutation = useMutation({ mutationFn: submitContract });

  const reset = useCallback(() => {
    cleanupRef.current?.();
    setState(INITIAL_STATE);
  }, []);

  const analyse = useCallback(async (payload: { file?: File; text?: string }) => {
    setState({ ...INITIAL_STATE, phase: 'uploading', stageMessage: 'Uploading document…' });

    try {
      const { analysisId } = await submitMutation.mutateAsync(payload);

      setState((prev) => ({
        ...prev,
        phase: 'processing',
        analysisId,
        stage: 'parsing',
        stageMessage: 'Starting analysis…',
      }));

      const cleanup = subscribeToProgress(
        analysisId,
        (event: ProgressEvent) => {
          if (event.event === 'progress') {
            setState((prev) => ({
              ...prev,
              progress: event.progress,
              stage: event.stage,
              stageMessage: event.message,
            }));
          } else if (event.event === 'complete' && event.data) {
            setState((prev) => ({
              ...prev,
              phase: 'complete',
              progress: 100,
              stage: 'complete',
              stageMessage: 'Analysis complete',
              result: event.data!,
            }));
          } else if (event.event === 'error') {
            setState((prev) => ({
              ...prev,
              phase: 'error',
              error: event.error ?? 'An unknown error occurred during analysis',
            }));
          }
        },
        () => {
          // SSE connection error — try fetching the result directly
          setState((prev) => {
            if (prev.phase !== 'complete' && prev.analysisId) {
              return { ...prev, phase: 'error', error: 'Connection to server lost. Please try again.' };
            }
            return prev;
          });
        },
      );

      cleanupRef.current = cleanup;
    } catch (err) {
      setState({
        ...INITIAL_STATE,
        phase: 'error',
        error: err instanceof Error ? err.message : 'Failed to submit contract',
      });
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => () => cleanupRef.current?.(), []);

  return { state, analyse, reset };
}
