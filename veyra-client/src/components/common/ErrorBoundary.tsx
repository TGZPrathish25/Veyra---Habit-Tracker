/**
 * ErrorBoundary — catches unexpected render errors and provides a clean recovery UI.
 */
import React from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('Uncaught application error:', error, errorInfo);
  }

  handleReload = (): void => {
    window.location.reload();
  };

  handleGoHome = (): void => {
    window.location.href = '/';
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-screen flex items-center justify-center p-4"
          style={{ background: 'var(--color-bg)', color: 'var(--color-text)' }}
        >
          <div
            className="max-w-md w-full p-6 sm:p-8 rounded-2xl border text-center space-y-5 shadow-lg"
            style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
          >
            <div className="flex justify-center">
              <BrandLogo size="xl" />
            </div>

            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-red-500/10 text-red-500 mx-auto">
              <AlertTriangle size={24} />
            </div>

            <div className="space-y-1.5">
              <h1 className="text-fluid-xl font-bold" style={{ color: 'var(--color-text)' }}>
                Something went wrong
              </h1>
              <p className="text-fluid-sm" style={{ color: 'var(--color-text-muted)' }}>
                {this.state.errorMessage || 'An unexpected rendering issue occurred.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-fluid-sm transition-opacity hover:opacity-90"
                style={{
                  background: 'var(--color-primary)',
                  color: 'var(--color-text-on-primary)',
                }}
              >
                <RotateCcw size={16} />
                <span>Reload Page</span>
              </button>
              <button
                type="button"
                onClick={this.handleGoHome}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-fluid-sm border transition-colors"
                style={{
                  background: 'var(--color-surface-hover)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text)',
                }}
              >
                <Home size={16} />
                <span>Go Home</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

