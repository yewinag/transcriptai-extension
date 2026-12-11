interface GuestStateProps {
  onSignIn: () => void;
  onRegister: () => void;
  onChat: () => void;
}

/** Guests see no transcript (product owner, 2026-12-11): sign in, or chat with support. */
export function GuestState({ onSignIn, onRegister, onChat }: GuestStateProps) {
  return (
    <section
      aria-labelledby="guest-title"
      className="flex flex-col items-center gap-3 rounded-card border border-line bg-surface px-6 py-8 text-center"
    >
      <h2 id="guest-title" className="text-lg font-bold">
        Sign in to see the transcript
      </h2>
      <p className="text-sm leading-relaxed text-muted">
        TranscriptAI shows the transcript of this video, with clickable timestamps and translation, once you are
        signed in on the TranscriptAI website.
      </p>
      <button
        type="button"
        onClick={onSignIn}
        className="mt-1 w-full rounded-input bg-accent px-4 py-2.5 text-sm font-bold text-navy hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg"
      >
        Sign in
      </button>
      <button
        type="button"
        onClick={onRegister}
        className="w-full rounded-input border border-line px-4 py-2.5 text-sm font-bold hover:bg-navy"
      >
        Create a free account
      </button>
      <p className="mt-2 text-sm text-muted">
        Questions?{' '}
        <button type="button" onClick={onChat} className="font-bold text-fg underline underline-offset-4">
          Chat with us
        </button>
      </p>
      <p className="text-xs text-muted">After signing in, come back to this tab.</p>
    </section>
  );
}
