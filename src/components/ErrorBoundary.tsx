import React, { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  private handleReset = () => {
    this.setState({ hasError: false });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#02050d] px-6 py-16 text-slate-100">
          <div className="w-full max-w-md rounded-2xl border border-white/12 bg-[#070b14] p-8 shadow-xl">
            <h2 className="font-display text-xl font-bold text-white">Something went wrong</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              An unexpected display issue occurred. Reload the view to continue exploring ANG Digital
              Agency.
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="mt-6 inline-flex items-center justify-center rounded-full bg-[#35c2ee] px-5 py-2.5 text-sm font-bold text-[#05070c] transition-colors hover:bg-[#52cef5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#35c2ee]"
            >
              Try again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
