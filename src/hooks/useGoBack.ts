import { useNavigate } from 'react-router-dom';

/** Back to the previous screen, or to `fallback` when the app was opened directly on this one. */
export function useGoBack(fallback: string): () => void {
  const navigate = useNavigate();
  return () => {
    if ((window.history.state as { idx?: number } | null)?.idx) navigate(-1);
    else navigate(fallback, { replace: true });
  };
}
