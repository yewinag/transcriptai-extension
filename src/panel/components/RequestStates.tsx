export function Loading({ text }: { text: string }) {
  return (
    <p role="status" className="flex items-center gap-2 px-1 py-6 text-sm text-muted">
      <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-line border-t-accent" />
      {text}
    </p>
  );
}

export function RequestError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-2 rounded-card border border-line bg-surface p-4">
      <p className="text-sm">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="text-sm font-bold text-accent underline underline-offset-4">
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyMessage({ text }: { text: string }) {
  return <p className="rounded-card border border-line bg-surface p-4 text-sm text-muted">{text}</p>;
}
