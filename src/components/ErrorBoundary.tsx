import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    let readable = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string };
      if (parsed?.error) {
        readable = `Unable to complete database ${parsed.operationType || 'request'}: ${parsed.error}`;
      }
    } catch {
      // keep raw message
    }
    return { hasError: true, message: readable };
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFCFB] px-6 py-16">
        <div className="max-w-md w-full bg-white border border-[#DCE7E2] rounded-2xl p-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#FEF2F2] text-[#991B1B] flex items-center justify-center mx-auto mb-5">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-[#12352B] mb-2">Something interrupted this view</h1>
          <p className="text-sm text-[#45665B] leading-relaxed mb-6">{this.state.message}</p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false, message: '' });
              window.location.reload();
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#064E3B] text-white text-sm font-medium hover:bg-[#043927] transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            Reload page
          </button>
        </div>
      </div>
    );
  }
}
