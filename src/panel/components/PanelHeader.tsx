import { Logo } from './Logo';

interface PanelHeaderProps {
  /** null hides the Account button (guests have no account screen). */
  accountOpen: boolean | null;
  onToggleAccount: () => void;
  onHide: () => void;
}

const quietButton =
  'rounded-input text-muted hover:bg-surface hover:text-fg focus-visible:outline-2 focus-visible:outline-accent';

export function PanelHeader({ accountOpen, onToggleAccount, onHide }: PanelHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
      <div className="flex items-center gap-2">
        <Logo size={22} />
        <span className="text-base font-bold tracking-tight">TranscriptAI</span>
      </div>
      <div className="flex items-center gap-1">
        {accountOpen !== null && (
          <button
            type="button"
            onClick={onToggleAccount}
            aria-expanded={accountOpen}
            className={`${quietButton} px-3 py-1.5 text-sm font-medium`}
          >
            {accountOpen ? 'Back to transcript' : 'Account'}
          </button>
        )}
        <button
          type="button"
          onClick={onHide}
          aria-label="Hide TranscriptAI"
          title="Hide TranscriptAI"
          className={`${quietButton} flex size-8 items-center justify-center`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    </header>
  );
}
