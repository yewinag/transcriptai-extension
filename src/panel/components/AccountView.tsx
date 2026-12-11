import { AccountCard } from '../../components/account/AccountCard';
import { SubscriptionCard } from '../../components/account/SubscriptionCard';
import type { SessionUser } from '../../types/session';

interface AccountViewProps {
  user: SessionUser;
  onViewPlans: () => void;
  onOpenAccount: () => void;
}

/** The Phase 1 account screen, with the signed-in user. */
export function AccountView({ user, onViewPlans, onOpenAccount }: AccountViewProps) {
  return (
    <div className="flex flex-col gap-5">
      <AccountCard user={user} />
      <SubscriptionCard onViewPlans={onViewPlans} />
      <button
        type="button"
        onClick={onOpenAccount}
        className="text-sm font-medium text-muted underline underline-offset-4 hover:text-fg"
      >
        Account settings
      </button>
    </div>
  );
}
