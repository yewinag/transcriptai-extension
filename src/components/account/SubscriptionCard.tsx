interface SubscriptionCardProps {
  onViewPlans: () => void;
}

/**
 * The backend does not tell the extension the user's plan yet, so this card
 * links to the website instead of guessing it.
 */
export function SubscriptionCard({ onViewPlans }: SubscriptionCardProps) {
  return (
    <section
      aria-labelledby="subscription-heading"
      className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4"
    >
      <h2 id="subscription-heading" className="text-xs font-semibold uppercase tracking-wide text-muted">
        Subscription
      </h2>
      <p className="text-sm text-muted">See your plan and limits on the TranscriptAI website.</p>
      <button
        type="button"
        onClick={onViewPlans}
        className="w-full rounded-input bg-accent px-4 py-2.5 text-sm font-bold text-navy hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg"
      >
        View Plans
      </button>
    </section>
  );
}
