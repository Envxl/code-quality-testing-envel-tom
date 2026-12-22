import React from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProperties {
  children: ReactNode;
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
    console.log('Error caught:', error, errorInfo);
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          className="
            m-5 rounded border border-red-300 bg-red-50 p-5
            dark:border-red-800 dark:bg-red-950
          "
        >
          <h2>Something went wrong!</h2>
          <pre
            className="
              whitespace-pre-wrap text-red-700
              dark:text-red-200
            "
          >
            {this.state.error && this.state.error.toString()}
          </pre>
          <button
            className="
              mt-4 rounded bg-red-600 px-4 py-2 text-white
              hover:bg-red-700
            "
            onClick={() => location.reload()}
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
