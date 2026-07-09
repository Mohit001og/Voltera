import * as React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Drawer({ open, children }: { open: boolean; children: React.ReactNode }) {
  if (!open) return null;
  return <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">{children}</div>;
}

export function DrawerContent({ className, children, onClose }: { className?: string; children: React.ReactNode; onClose?: () => void }) {
  return (
    <div className={cn('h-full w-full max-w-md border-l border-white/10 bg-background-elevated p-6 shadow-[0_20px_80px_rgba(0,0,0,0.35)]', className)}>
      {onClose ? (
        <button onClick={onClose} className="mb-4 rounded-full border border-white/10 bg-white/6 p-2 text-foreground-soft transition hover:text-foreground">
          <X className="h-4 w-4" />
        </button>
      ) : null}
      {children}
    </div>
  );
}
