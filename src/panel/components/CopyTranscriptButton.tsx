import { useEffect, useId, useRef, useState } from 'react';

export type CopyMode = 'with' | 'without';

const LABELS: Record<CopyMode, string> = {
  with: 'Copy with timestamp',
  without: 'Copy without timestamp',
};

interface CopyTranscriptButtonProps {
  onCopy: (mode: CopyMode) => void;
  disabled: boolean;
}

/** Big copy action; the ▾ menu chooses whether timestamps are included. */
export function CopyTranscriptButton({ onCopy, disabled }: CopyTranscriptButtonProps) {
  const [mode, setMode] = useState<CopyMode>('with');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !root.current?.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    // Events inside the shadow root are retargeted at document level, so listen on the root node.
    const scope = root.current?.getRootNode() ?? document;
    scope.addEventListener('pointerdown', close);
    scope.addEventListener('keydown', close);
    return () => {
      scope.removeEventListener('pointerdown', close);
      scope.removeEventListener('keydown', close);
    };
  }, [menuOpen]);

  const choose = (next: CopyMode) => {
    setMode(next);
    setMenuOpen(false);
    onCopy(next);
  };

  return (
    <div ref={root} className="relative flex">
      <button
        type="button"
        disabled={disabled}
        onClick={() => onCopy(mode)}
        className="flex flex-1 items-center justify-center gap-2 rounded-l-input bg-accent px-4 py-3 text-sm font-bold text-navy hover:bg-accent-hover disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4" aria-hidden="true">
          <rect x="9" y="9" width="11" height="11" rx="2" />
          <path d="M5 15V5a2 2 0 0 1 2-2h8" />
        </svg>
        {LABELS[mode]}
      </button>
      <button
        type="button"
        disabled={disabled}
        aria-label="Copy options"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-controls={menuOpen ? menuId : undefined}
        onClick={() => setMenuOpen((open) => !open)}
        className="flex w-11 items-center justify-center rounded-r-input border-l border-navy/30 bg-accent text-navy hover:bg-accent-hover disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="size-4" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {menuOpen && (
        <div
          id={menuId}
          role="menu"
          aria-label="Copy options"
          className="absolute right-0 bottom-full mb-2 w-60 overflow-hidden rounded-input border border-line bg-surface py-1 shadow-lg"
        >
          {(Object.keys(LABELS) as CopyMode[]).map((option) => (
            <button
              key={option}
              type="button"
              role="menuitemradio"
              aria-checked={mode === option}
              onClick={() => choose(option)}
              className="flex w-full items-center justify-between px-4 py-2 text-left text-sm hover:bg-navy"
            >
              {LABELS[option]}
              {mode === option && <span aria-hidden="true" className="text-accent">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
