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

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Fatal UI error boundary fallback', { error, info });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-background px-6 py-20">
          <div className="pointer-events-none fixed inset-0 surface-grid opacity-[0.14]" aria-hidden="true" />
          <Card className="relative w-full max-w-lg overflow-hidden border-white/10 bg-background-elevated/85 p-8 text-center shadow-[0_30px_120px_-40px_rgba(0,0,0,0.65)] backdrop-blur-2xl">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(52,168,140,0.14),transparent_52%)]" />
            <div className="relative">
              <p className="text-xs uppercase tracking-[0.24em] text-foreground-soft">Error boundary</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-foreground">We hit a UI issue</h2>
              <p className="mt-3 text-sm leading-7 text-foreground-muted">The rest of the app is safe. Reload this screen to continue from a clean state.</p>
              <div className="mt-6 flex justify-center">
                <Button onClick={() => this.setState({ hasError: false })}>Reload UI</Button>
              </div>
            </div>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
