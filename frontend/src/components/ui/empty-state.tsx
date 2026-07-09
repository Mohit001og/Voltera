import * as React from 'react';
import { Sparkles } from 'lucide-react';

export function EmptyState({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[28px] border border-dashed border-white/10 bg-background-subtle/60 px-8 py-16 text-center">
      <div className="mb-4 rounded-full border border-brand-500/20 bg-brand-500/10 p-3 text-brand-300">
        <Sparkles className="h-5 w-5" />
      </div>
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-foreground-muted">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
