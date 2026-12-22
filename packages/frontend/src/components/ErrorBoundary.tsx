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
          style={{
            backgroundColor: '#ffebee',
            border: '1px solid #ff0000',
            borderRadius: '4px',
            margin: '20px',
            padding: '20px'
          }}
        >
          <h2>Something went wrong!</h2>
          <pre
            style={{
              color: '#ff0000',
              whiteSpace: 'pre-wrap'
            }}
          >
            {this.state.error && this.state.error.toString()}
          </pre>
          <button
            onClick={() => location.reload()}
            style={{
              backgroundColor: '#f44336',
              border: 'none',
              borderRadius: '4px',
              color: 'white',
              cursor: 'pointer',
              padding: '8px 16px'
            }}
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
