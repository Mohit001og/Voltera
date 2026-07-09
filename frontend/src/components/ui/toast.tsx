import * as React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ToastProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'success' | 'warning';
  title: string;
  description?: string;
}

export function Toast({ className, variant = 'default', title, description, ...props }: ToastProps) {
  const icons = {
    default: <AlertCircle className="h-4 w-4" />,
    success: <CheckCircle2 className="h-4 w-4" />,
    warning: <AlertCircle className="h-4 w-4" />,
  };

  return (
    <div
      className={cn(
        'flex max-w-md items-start gap-3 rounded-2xl border border-white/10 bg-background-elevated/90 p-4 shadow-[0_20px_70px_rgba(0,0,0,0.28)] backdrop-blur-xl',
        variant === 'success' && 'border-emerald-400/20',
        variant === 'warning' && 'border-amber-400/20',
        className,
      )}
      {...props}
    >
      <div className="mt-0.5 text-brand-300">{icons[variant]}</div>
      <div>
        <p className="text-sm font-semibold text-foreground">{title}</p>
        {description ? <p className="mt-1 text-sm text-foreground-muted">{description}</p> : null}
      </div>
    </div>
  );
}
