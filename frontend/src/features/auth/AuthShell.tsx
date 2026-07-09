import * as React from 'react';
import { BatteryCharging, ShieldCheck } from 'lucide-react';

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  accentLabel?: string;
}

export default function AuthShell({ title, subtitle, children, footer, accentLabel }: AuthShellProps) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-background-elevated/70 p-8 shadow-[0_25px_90px_rgba(0,0,0,0.25)] sm:p-10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(52,168,140,0.18),_transparent_32%),radial-gradient(circle_at_85%_15%,_rgba(16,133,235,0.16),_transparent_30%)]" />
            <div className="relative">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500/15 text-brand-300">
                <BatteryCharging className="h-7 w-7" />
              </div>
              <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-400">{accentLabel ?? 'Voltera secure access'}</p>
              <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">Charge with confidence.</h1>
              <p className="mt-4 max-w-xl text-base leading-8 text-foreground-muted">
                Create accounts, verify emails, and complete your profile with a premium experience built for modern EV journeys.
              </p>

              <div className="mt-8 rounded-[24px] border border-white/10 bg-white/6 p-5">
                <div className="flex items-center gap-3 text-sm text-foreground-muted">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  <span>Protected by secure session handling and modern validation.</span>
                </div>
                <div className="mt-4 flex items-center gap-2 text-sm text-foreground-muted">
                  <span className="h-2.5 w-2.5 rounded-full bg-brand-500" />
                  <span>Optimized for desktop and mobile.</span>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[32px] border border-white/10 bg-background-elevated/80 p-6 shadow-[0_20px_90px_rgba(0,0,0,0.2)] sm:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-foreground">{title}</h2>
              <p className="mt-2 text-sm leading-7 text-foreground-muted">{subtitle}</p>
            </div>
            {children}
            {footer ? <div className="mt-6 border-t border-white/10 pt-4">{footer}</div> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
