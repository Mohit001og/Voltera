import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva('inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-[0.01em] shadow-[0_1px_0_rgba(255,255,255,0.04)_inset]', {
  variants: {
    variant: {
      default: 'border-brand-500/30 bg-brand-500/12 text-brand-300',
      muted: 'border-white/10 bg-white/6 text-foreground-muted',
      success: 'border-emerald-400/30 bg-emerald-500/12 text-emerald-300',
      warning: 'border-amber-400/30 bg-amber-500/12 text-amber-300',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
