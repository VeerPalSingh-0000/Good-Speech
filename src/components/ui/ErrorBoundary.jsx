import React from 'react';
import Mascot from './Mascot';
import Button from './Button';
import Card from './Card';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-bg text-text flex items-center justify-center p-4">
          <Card className="max-w-md w-full p-8 text-center space-y-5">
            <Mascot mood="sleepy" size={88} className="mx-auto" />
            <div className="space-y-2">
              <h1 className="text-[26px] font-bold font-display text-text">
                This page didn&apos;t load
              </h1>
              <p className="text-[15px] text-muted">Your records are safe.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button variant="primary" onClick={() => window.location.reload()}>
                Refresh
              </Button>
              <Button variant="secondary" onClick={() => (window.location.href = '/')}>
                Go home
              </Button>
            </div>
            {import.meta.env.DEV && this.state.error && (
              <pre className="mt-4 text-left bg-surface-soft p-3 rounded-control overflow-x-auto text-[12px] text-danger">
                {this.state.error.toString()}
              </pre>
            )}
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
