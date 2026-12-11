import { useCallback, useEffect, useState } from 'react';
import { websiteLinks } from '../lib/website';
import type { Session } from '../types/session';
import type { VideoInfo } from '../types/video';
import { AccountView } from './components/AccountView';
import { GuestState } from './components/GuestState';
import { Logo } from './components/Logo';
import { PanelHeader } from './components/PanelHeader';
import { Loading, RequestError } from './components/RequestStates';
import { TranscriptWorkspace } from './components/TranscriptWorkspace';
import type { PanelDeps } from './deps';

type SessionState = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; session: Session };

interface AppProps {
  video: VideoInfo;
  deps: PanelDeps;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** The panel in YouTube's right-hand column, for one watch page. */
export function App({ video, deps, open, onOpenChange }: AppProps) {
  const [accountOpen, setAccountOpen] = useState(false);
  const [sessionState, setSessionState] = useState<SessionState>({ status: 'loading' });
  const { getSession, onPageFocus } = deps;

  /** Asks the website who is signed in. A failed re-check keeps a known session. */
  const checkSession = useCallback(() => {
    getSession().then(
      (session) => setSessionState({ status: 'ready', session }),
      (error: unknown) => {
        console.error('TranscriptAI: could not check the sign-in', error);
        const message = error instanceof Error && error.message ? error.message : 'Could not reach TranscriptAI.';
        setSessionState((current) => (current.status === 'ready' ? current : { status: 'error', message }));
      },
    );
  }, [getSession]);

  useEffect(checkSession, [checkSession]);
  // Users sign in on the website in another tab; check again when they come back.
  useEffect(() => onPageFocus(checkSession), [onPageFocus, checkSession]);

  const retrySession = () => {
    setSessionState({ status: 'loading' });
    checkSession();
  };

  const signedOut = useCallback(() => {
    setAccountOpen(false);
    setSessionState({ status: 'ready', session: { signedIn: false } });
  }, []);

  const go = (url: string) => {
    deps.openTab(url).catch((error: unknown) => console.error('TranscriptAI: could not open tab', error));
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => onOpenChange(true)}
        className="flex w-full items-center gap-2 rounded-card border border-line bg-navy px-4 py-3 text-left text-fg hover:bg-surface"
      >
        <Logo size={20} />
        <span className="font-bold tracking-tight">TranscriptAI</span>
        <span className="ml-auto text-sm text-muted">Show transcript</span>
      </button>
    );
  }

  const session = sessionState.status === 'ready' ? sessionState.session : null;

  return (
    <section
      aria-label="TranscriptAI"
      className="flex h-full flex-col overflow-hidden rounded-card border border-line bg-navy text-fg shadow-lg"
    >
      <PanelHeader
        accountOpen={session?.signedIn ? accountOpen : null}
        onToggleAccount={() => setAccountOpen((value) => !value)}
        onHide={() => onOpenChange(false)}
      />

      <div className="flex min-h-0 flex-1 flex-col p-4">
        {sessionState.status === 'loading' ? (
          <Loading text="Checking your sign-in…" />
        ) : sessionState.status === 'error' ? (
          <RequestError message={sessionState.message} onRetry={retrySession} />
        ) : !sessionState.session.signedIn ? (
          <div className="overflow-y-auto">
            <GuestState
              onSignIn={() => go(websiteLinks.login)}
              onRegister={() => go(websiteLinks.register)}
              onChat={() => go(websiteLinks.support)}
            />
          </div>
        ) : (
          <>
            {accountOpen && (
              <div className="overflow-y-auto">
                <AccountView
                  user={sessionState.session.user}
                  onViewPlans={() => go(websiteLinks.plans)}
                  onOpenAccount={() => go(websiteLinks.account)}
                />
              </div>
            )}
            {/* Kept mounted behind the account screen, so the transcript is not fetched again. key: a new video starts fresh. */}
            <div hidden={accountOpen} className="flex min-h-0 flex-1 flex-col">
              <TranscriptWorkspace key={video.videoId} videoId={video.videoId} deps={deps} onSignedOut={signedOut} />
            </div>
          </>
        )}
      </div>
    </section>
  );
}
