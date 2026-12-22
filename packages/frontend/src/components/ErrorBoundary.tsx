import React from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProperties {
  children: ReactNode;
  fallback?: ReactNode;
}
interface ErrorBoundaryState {
  error: Error | null;
  hasError: boolean;
}

export default class ErrorBoundary extends React.Component<ErrorBoundaryProperties, ErrorBoundaryState> {
  constructor(properties: ErrorBoundaryProperties) {
    super(properties);
    this.state = { error: null, hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error, hasError: true };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div
          aria-live="assertive"
          className="
            m-5 rounded border border-red-300 bg-red-50 p-5
            dark:border-red-800 dark:bg-red-950
          "
          role="alert"
        >
          <h1>Une erreur est survenue</h1>
          <p
            className="
              mt-2 text-red-700
              dark:text-red-200
            "
          >
            L'application n'a pas pu afficher cette page. Rechargez-la pour réessayer.
          </p>
          <button
            className="
              mt-4 rounded bg-red-600 px-4 py-2 text-white
              hover:bg-red-700
            "
            onClick={() => window.location.reload()}
            type="button"
          >
            Recharger la page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
