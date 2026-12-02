import { useEffect, useState } from 'preact/hooks';

export function useResource(loader, dependencies = []) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ data: null, loading: true, error: null });

  useEffect(() => {
    const controller = new AbortController();
    setState({ data: null, loading: true, error: null });

    Promise.resolve()
      .then(() => loader(controller.signal))
      .then(
        (data) => {
          if (!controller.signal.aborted) setState({ data, loading: false, error: null });
        },
        (error) => {
          if (!controller.signal.aborted) setState({ data: null, loading: false, error });
        },
      );

    return () => controller.abort();
  }, [...dependencies, attempt]);

  return {
    ...state,
    retry: () => setAttempt((value) => value + 1),
    setData: (data) => setState({ data, loading: false, error: null }),
  };
}
