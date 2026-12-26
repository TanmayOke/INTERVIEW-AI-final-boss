import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-navy-ground text-on-surface flex items-center justify-center p-gutter-lg">
          <div className="max-w-md w-full p-gutter-xl rounded-xl bg-surface-container/60 border border-outline-variant/50 flex flex-col gap-gutter-md text-center">
            <span className="material-symbols-outlined text-[32px] text-error mx-auto" aria-hidden="true">
              error
            </span>
            <h1 className="font-headline text-headline-md text-on-surface">
              Something went wrong
            </h1>
            <p className="font-body text-body-sm text-on-surface-variant">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-md bg-gradient-to-r from-primary to-secondary text-surface-dim font-label text-label-md"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
