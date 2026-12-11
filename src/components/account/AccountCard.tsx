import { initialsFor } from '../../lib/account-display';
import type { SessionUser } from '../../types/session';

interface AccountCardProps {
  user: SessionUser;
}

export function AccountCard({ user }: AccountCardProps) {
  return (
    <section className="flex items-center gap-3" aria-label="Account">
      <div
        aria-hidden="true"
        className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-lg font-bold text-navy"
      >
        {initialsFor(user.name, user.email)}
      </div>
      <div className="min-w-0">
        <h2 className="text-xl font-bold">Welcome Back</h2>
        <p className="truncate text-sm text-muted" title={user.email}>
          {user.name ?? user.email}
        </p>
      </div>
    </section>
  );
}
