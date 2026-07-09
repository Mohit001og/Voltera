import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<React.PropsWithChildren, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-background px-6 py-20">
          <Card className="w-full max-w-lg p-8 text-center">
            <p className="text-xs uppercase tracking-[0.24em] text-foreground-soft">Error boundary</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-foreground">Something went wrong</h2>
            <p className="mt-3 text-sm text-foreground-muted">The application shell remains resilient and can recover gracefully when future modules fail.</p>
            <div className="mt-6 flex justify-center">
              <Button onClick={() => this.setState({ hasError: false })}>Try again</Button>
            </div>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
