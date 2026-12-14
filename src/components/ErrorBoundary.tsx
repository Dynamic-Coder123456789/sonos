import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = error.message || 'An unexpected application error occurred.';
    try {
      const parsed = JSON.parse(error.message) as {
        error?: string;
        operationType?: string;
        path?: string | null;
      };
      if (parsed && parsed.error) {
        readable = `Sync blocked (${parsed.operationType ?? 'read'} on ${parsed.path ?? 'data'}): ${parsed.error}`;
      }
    } catch {
      // Plain error message
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="helios-canvas min-h-svh w-full flex items-center justify-center p-6">
          <div className="helios-card max-w-md w-full rounded-[22px] p-6 text-center space-y-4">
            <h1 className="text-[18px] font-semibold text-[#F4EFF3]">
              Unable to Sync Habit Data
            </h1>
            <p className="text-[13px] leading-relaxed text-[#BFB5BD]">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="helios-cta-pill rounded-full px-6 py-2 text-[12.5px] font-medium text-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
            >
              Reload Dashboard
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
