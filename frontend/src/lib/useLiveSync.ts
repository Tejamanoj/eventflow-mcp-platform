import { useEffect } from 'react';

export function useLiveSync(callback: () => void | Promise<void>, intervalMs = 5000) {
  useEffect(() => {
    const run = () => {
      if (document.visibilityState === 'visible') {
        void callback();
      }
    };

    const timer = window.setInterval(run, intervalMs);
    window.addEventListener('focus', run);
    document.addEventListener('visibilitychange', run);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', run);
      document.removeEventListener('visibilitychange', run);
    };
  }, [callback, intervalMs]);
}
