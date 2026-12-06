import React from 'react';
import { RefreshCw } from 'lucide-react';
import { IqraPulseLogo } from './IslamicDecor';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAF8F5] dark:bg-[#0B132B] px-6 text-center">
          <div className="max-w-sm w-full rounded-3xl bg-white dark:bg-[#101A3A] border border-slate-200 dark:border-slate-700/70 p-8 space-y-5 shadow-sm">
            <IqraPulseLogo className="w-12 h-12 mx-auto" />
            <div className="space-y-2">
              <h1 className="font-display text-xl font-bold text-[#0B132B] dark:text-[#F8FAFC]">
                Something interrupted reading
              </h1>
              <p className="text-sm text-[#475569] dark:text-slate-300 font-prose">
                Your bookmarks, Hifz progress, and Tadabbur notes remain safely saved on your device.
              </p>
            </div>
            <button
              type="button"
              onClick={this.handleReload}
              className="w-full min-h-[48px] px-5 rounded-xl bg-[#0D9469] hover:bg-[#0B7C57] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#0B132B] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reload IqraPulse</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
