import { useCallback, useEffect, useRef, useState } from 'react';

export type RequestState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string; httpStatus: number | null }
  | { status: 'ready'; data: T };

const statusOf = (error: unknown) =>
  typeof error === 'object' && error !== null && typeof (error as { status?: unknown }).status === 'number'
    ? (error as { status: number }).status
    : null;

/** The message of an expected failure (an Error from the service layer). */
const messageOf = (error: unknown, fallback: string) =>
  error instanceof Error && error.message ? error.message : fallback;

/**
 * Runs `load` when `run()` is called and tracks its state. Results that arrive
 * after the component unmounts (e.g. the user switched video) are dropped.
 */
export function useRequest<T>(load: () => Promise<T>, fallbackMessage: string) {
  const [state, setState] = useState<RequestState<T>>({ status: 'idle' });
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const run = useCallback(() => {
    setState({ status: 'loading' });
    load().then(
      (data) => mounted.current && setState({ status: 'ready', data }),
      (error: unknown) => {
        console.error('TranscriptAI:', fallbackMessage, error);
        if (mounted.current) {
          setState({ status: 'error', message: messageOf(error, fallbackMessage), httpStatus: statusOf(error) });
        }
      },
    );
  }, [load, fallbackMessage]);

  return { state, run };
}
