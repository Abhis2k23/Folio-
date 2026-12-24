import React from 'react';
import { FIREBASE_CONSOLE_DATA_URL, isQuotaExceededMessage } from '../lib/firebase';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      const isQuota = isQuotaExceededMessage(this.state.errorMessage);
      let displayDetail = this.state.errorMessage;
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed && typeof parsed.error === 'string') {
          displayDetail = `${parsed.operationType || 'operation'} on ${parsed.path || 'database'}: ${parsed.error}`;
        }
      } catch {
        // plain error message
      }

      return (
        <div className="min-h-screen bg-[#F4F5F7] flex items-center justify-center p-6">
          <div className="w-full max-w-lg bg-white border border-[#E2E5EA] rounded-xl p-8">
            <h1 className="text-xl font-semibold text-[#111827] mb-2">
              {isQuota ? 'Daily database quota reached' : 'Something went wrong'}
            </h1>
            <p className="text-sm text-[#4B5563] leading-relaxed mb-4">
              {isQuota
                ? 'Your free-tier Firestore daily quota has been reached. Quota resets daily at midnight Pacific Time.'
                : 'Folio encountered an error while communicating with your workspace.'}
            </p>
            <div className="text-xs font-mono text-[#6B7280] bg-[#F4F5F7] border border-[#E2E5EA] rounded-lg p-3 mb-6 break-words">
              {displayDetail}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, errorMessage: '' });
                  window.location.reload();
                }}
                className="px-4 py-2 text-sm font-medium bg-[#0F3D3E] text-white rounded-lg hover:bg-[#0A2B2C] transition-colors"
              >
                Reload app
              </button>
              {isQuota && (
                <a
                  href={FIREBASE_CONSOLE_DATA_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 text-sm font-medium border border-[#CBD2DC] text-[#111827] rounded-lg hover:bg-[#F4F5F7] transition-colors"
                >
                  Open database console
                </a>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
