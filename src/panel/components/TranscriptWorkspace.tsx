import { useCallback, useEffect, useRef, useState } from 'react';
import { transcriptToText } from '../../lib/format';
import { TRANSLATION_TARGETS, type LanguageChoice, type TranslationTarget } from '../../lib/languages';
import type { Transcript } from '../../types/video';
import type { PanelDeps } from '../deps';
import { useRequest, type RequestState } from '../use-request';
import { CopyTranscriptButton, type CopyMode } from './CopyTranscriptButton';
import { LanguageSelector } from './LanguageSelector';
import { EmptyMessage, Loading, RequestError } from './RequestStates';
import { TranscriptList } from './TranscriptList';

const FEEDBACK_MS = 2500;
const SEEK_FAILED = 'Could not move the video. Reload the YouTube page and try again.';

interface TranscriptWorkspaceProps {
  videoId: string;
  deps: PanelDeps;
  /** The website said the user is not signed in (any more). */
  onSignedOut: () => void;
}

type Translations = Partial<Record<TranslationTarget, RequestState<Transcript>>>;

const languageName = (code: TranslationTarget) =>
  TRANSLATION_TARGETS.find((target) => target.code === code)?.label ?? code;

/**
 * One video's transcript: loads the original when the video opens, and each
 * translation the first time it is chosen. Translations are kept beside the
 * original; the original is never replaced. Remounted for each video.
 */
export function TranscriptWorkspace({ videoId, deps, onSignedOut }: TranscriptWorkspaceProps) {
  const { getTranscript, getTranslation } = deps;
  const original = useRequest(
    useCallback(() => getTranscript(videoId), [getTranscript, videoId]),
    'Could not get the transcript. Please try again.',
  );
  const [choice, setChoice] = useState<LanguageChoice>('original');
  const [translations, setTranslations] = useState<Translations>({});
  const [notice, setNotice] = useState<string | null>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const mounted = useRef(true);

  const runOriginal = original.run;
  useEffect(() => {
    mounted.current = true;
    runOriginal();
    return () => {
      mounted.current = false;
      clearTimeout(noticeTimer.current);
    };
  }, [runOriginal]);

  const signedOut =
    (original.state.status === 'error' && original.state.httpStatus === 401) ||
    Object.values(translations).some((t) => t?.status === 'error' && t.httpStatus === 401);
  useEffect(() => {
    if (signedOut) onSignedOut();
  }, [signedOut, onSignedOut]);

  const flash = (text: string) => {
    setNotice(text);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), FEEDBACK_MS);
  };

  const translate = (to: TranslationTarget) => {
    setTranslations((all) => ({ ...all, [to]: { status: 'loading' } }));
    getTranslation(videoId, to).then(
      (data) => mounted.current && setTranslations((all) => ({ ...all, [to]: { status: 'ready', data } })),
      (error: unknown) => {
        console.error('TranscriptAI: translation failed', error);
        if (!mounted.current) return;
        const message = error instanceof Error && error.message ? error.message : 'Could not translate. Please try again.';
        const httpStatus = (error as { status?: unknown }).status;
        setTranslations((all) => ({
          ...all,
          [to]: { status: 'error', message, httpStatus: typeof httpStatus === 'number' ? httpStatus : null },
        }));
      },
    );
  };

  const choose = (next: LanguageChoice) => {
    setChoice(next);
    if (next === 'original') return;
    const existing = translations[next];
    if (!existing || existing.status === 'error') translate(next);
  };

  // What is on screen: the original, or the chosen translation.
  const shown: RequestState<Transcript> =
    choice === 'original' ? original.state : (translations[choice] ?? { status: 'idle' });
  const shownSegments = shown.status === 'ready' ? shown.data.segments : [];

  const copy = (mode: CopyMode) => {
    if (shownSegments.length === 0) return;
    deps.copyText(transcriptToText(shownSegments, mode === 'with')).then(
      () => flash('Copied'),
      (error: unknown) => {
        console.error('TranscriptAI: could not copy', error);
        flash('Could not copy. Please try again.');
      },
    );
  };

  const seek = (ms: number) => {
    deps.seek(ms / 1000).then(
      (ok) => !ok && flash(SEEK_FAILED),
      (error: unknown) => {
        console.error('TranscriptAI: could not seek', error);
        flash(SEEK_FAILED);
      },
    );
  };

  const originalData = original.state.status === 'ready' ? original.state.data : null;

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="flex items-center gap-2">
        <h2 className="flex items-center gap-1.5 rounded-input border border-accent/60 bg-accent/10 px-3 py-1.5 text-sm font-semibold text-fg">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4 text-accent" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="M7 10h4M13 10h4M7 14h10" />
          </svg>
          Transcript
        </h2>
      </div>

      {originalData && (
        <LanguageSelector
          originalLanguage={originalData.language}
          originalCode={originalData.languageCode}
          value={choice}
          onChange={choose}
          disabled={shown.status === 'loading'}
        />
      )}

      <div className="min-h-0 flex-1 overflow-y-auto rounded-card border border-line bg-surface px-4 py-4">
        {shown.status === 'loading' || shown.status === 'idle' ? (
          <Loading
            text={choice === 'original' ? 'Getting the transcript…' : `Translating to ${languageName(choice)}…`}
          />
        ) : shown.status === 'error' ? (
          shown.httpStatus === 401 ? null : (
            <RequestError
              message={shown.message}
              onRetry={choice === 'original' ? original.run : () => translate(choice)}
            />
          )
        ) : shownSegments.length === 0 ? (
          <EmptyMessage text="This video has no transcript text." />
        ) : (
          <TranscriptList
            segments={shownSegments}
            lang={choice === 'original' ? (originalData?.languageCode ?? 'und') : choice}
            onSeek={seek}
          />
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <CopyTranscriptButton onCopy={copy} disabled={shownSegments.length === 0} />
        <p role="status" className="min-h-4 text-center text-xs text-muted">
          {notice}
        </p>
      </div>
    </div>
  );
}
