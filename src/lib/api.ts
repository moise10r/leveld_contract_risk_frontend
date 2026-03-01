import { ContractAnalysis, ProgressEvent } from './types';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export async function submitContract(
  payload: { file?: File; text?: string },
): Promise<{ analysisId: string }> {
  const formData = new FormData();

  if (payload.file) {
    formData.append('file', payload.file);
  } else if (payload.text) {
    formData.append('text', payload.text);
    formData.append('fileName', 'pasted-contract.txt');
  } else {
    throw new Error('Provide a file or text');
  }

  const res = await fetch(`${BASE_URL}/contract/analyze`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? `Server error: ${res.status}`);
  }

  return res.json();
}

export async function getAnalysis(analysisId: string): Promise<ContractAnalysis> {
  const res = await fetch(`${BASE_URL}/contract/analysis/${analysisId}`);
  if (!res.ok) throw new Error(`Failed to fetch analysis: ${res.status}`);
  return res.json();
}

export function subscribeToProgress(
  analysisId: string,
  onEvent: (event: ProgressEvent) => void,
  onError?: (err: Event) => void,
): () => void {
  const url = `${BASE_URL}/contract/analysis/${analysisId}/stream`;
  const es = new EventSource(url);

  es.onmessage = (msg) => {
    try {
      const parsed = JSON.parse(msg.data) as ProgressEvent;
      onEvent(parsed);
      if (parsed.event === 'complete' || parsed.event === 'error') {
        es.close();
      }
    } catch {
      // ignore malformed messages
    }
  };

  es.onerror = (err) => {
    onError?.(err);
    es.close();
  };

  // Return cleanup function
  return () => es.close();
}
