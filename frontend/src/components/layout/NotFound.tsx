import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 py-20">
      <Card className="w-full max-w-lg p-8 text-center">
        <p className="text-xs uppercase tracking-[0.24em] text-foreground-soft">404</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-foreground">This page is still on the roadmap</h1>
        <p className="mt-3 text-sm text-foreground-muted">The structure is ready; future routes can drop in here without changing the layout system.</p>
        <div className="mt-6 flex justify-center">
          <Button>Back to overview</Button>
        </div>
      </Card>
    </div>
  );
}
