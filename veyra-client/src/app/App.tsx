import React from 'react';
import { Providers } from './providers';
import { AppRouter } from './router';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { useKeepAlive } from '@/hooks/useKeepAlive';
import { useAuthInit } from '@/features/auth';

export const App: React.FC = () => {
  useKeepAlive();
  useAuthInit();

  return (
    <ErrorBoundary>
      <Providers>
        <AppRouter />
      </Providers>
    </ErrorBoundary>
  );
};

export default App;

