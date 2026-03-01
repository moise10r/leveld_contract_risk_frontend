'use client';

import { useCallback, useRef, useState } from 'react';

interface Props {
  onSubmit: (payload: { file?: File; text?: string }) => void;
  disabled?: boolean;
}

type InputMode = 'file' | 'text';

export function UploadZone({ onSubmit, disabled }: Props) {
  const [mode, setMode] = useState<InputMode>('file');
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    if (file.type !== 'application/pdf') {
      alert('Only PDF files are supported. Please upload a PDF.');
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      alert('File size must be under 20 MB.');
      return;
    }
    setSelectedFile(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const handleSubmit = () => {
    if (mode === 'file' && selectedFile) {
      onSubmit({ file: selectedFile });
    } else if (mode === 'text' && pastedText.trim()) {
      onSubmit({ text: pastedText.trim() });
    }
  };

  const isReady =
    (mode === 'file' && selectedFile !== null) ||
    (mode === 'text' && pastedText.trim().length > 100);

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Tab switcher */}
      <div className="flex mb-4 p-1 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)]">
        {(['file', 'text'] as InputMode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={[
              'flex-1 py-2.5 text-sm font-medium rounded-lg transition-all duration-200',
              mode === m
                ? 'bg-[var(--color-bg-card)] text-[var(--color-text-primary)] shadow-sm'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]',
            ].join(' ')}
          >
            {m === 'file' ? '📎 Upload PDF' : '📝 Paste Text'}
          </button>
        ))}
      </div>

      {mode === 'file' ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => !selectedFile && fileInputRef.current?.click()}
          className={[
            'relative rounded-2xl border-2 border-dashed p-12 text-center cursor-pointer',
            'transition-all duration-300',
            dragOver
              ? 'border-[var(--color-accent)] bg-[var(--color-accent-muted)] scale-[1.01]'
              : selectedFile
              ? 'border-[var(--color-low-border)] bg-[var(--color-low-muted)]'
              : 'border-[var(--color-border)] bg-[var(--color-bg-surface)] hover:border-[var(--color-border-hover)] hover:bg-[var(--color-bg-card)]',
          ].join(' ')}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />

          {selectedFile ? (
            <div className="animate-fade-in">
              <div className="text-5xl mb-4">📄</div>
              <p className="text-[var(--color-text-primary)] font-semibold text-lg mb-1">
                {selectedFile.name}
              </p>
              <p className="text-[var(--color-text-secondary)] text-sm mb-4">
                {(selectedFile.size / 1024).toFixed(0)} KB · PDF
              </p>
              <button
                onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }}
                className="text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)] underline transition-colors"
              >
                Remove file
              </button>
            </div>
          ) : (
            <div>
              <div className="text-6xl mb-5 opacity-60">☁️</div>
              <p className="text-[var(--color-text-primary)] font-semibold text-lg mb-2">
                Drop your contract here
              </p>
              <p className="text-[var(--color-text-secondary)] text-sm mb-4">
                or click to browse your files
              </p>
              <p className="text-[var(--color-text-muted)] text-xs">
                PDF format · Up to 20 MB · ~20 pages max
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="relative">
          <textarea
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
            placeholder="Paste your contract text here…"
            rows={12}
            className={[
              'w-full rounded-2xl p-5 text-sm font-mono leading-relaxed resize-y',
              'bg-[var(--color-bg-surface)] text-[var(--color-text-primary)]',
              'border border-[var(--color-border)]',
              'placeholder:text-[var(--color-text-muted)]',
              'focus:outline-none focus:border-[var(--color-accent)]',
              'transition-colors duration-200',
            ].join(' ')}
          />
          <div className="flex justify-between items-center mt-2 px-1">
            <span className="text-xs text-[var(--color-text-muted)]">
              {pastedText.length.toLocaleString()} characters
            </span>
            {pastedText.length > 0 && pastedText.length < 100 && (
              <span className="text-xs text-[var(--color-medium)]">
                Paste more text for accurate analysis
              </span>
            )}
          </div>
        </div>
      )}

      {/* Submit button */}
      <button
        onClick={handleSubmit}
        disabled={!isReady || disabled}
        className={[
          'mt-5 w-full py-4 rounded-xl font-semibold text-base',
          'transition-all duration-200',
          isReady && !disabled
            ? [
                'bg-[var(--color-accent)] text-white',
                'hover:bg-[var(--color-accent-hover)] hover:shadow-[var(--shadow-glow-accent)]',
                'active:scale-[0.99]',
              ].join(' ')
            : 'bg-[var(--color-bg-elevated)] text-[var(--color-text-muted)] cursor-not-allowed',
        ].join(' ')}
      >
        {disabled ? 'Analysing…' : 'Analyse Contract →'}
      </button>
    </div>
  );
}
