/**
 * OfflineBanner — non-intrusive indicator when the browser loses network connectivity.
 */
import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export const OfflineBanner: React.FC = () => {
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="px-4 py-2 text-fluid-xs font-medium flex items-center justify-center gap-2 border-b"
      style={{
        background: 'var(--color-primary-soft)',
        color: 'var(--color-primary)',
        borderColor: 'var(--color-border)',
      }}
    >
      <WifiOff size={14} />
      <span>You are currently offline. Changes may not sync until connection is restored.</span>
    </div>
  );
};

