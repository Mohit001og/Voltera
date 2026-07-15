import * as React from 'react';
import { cn } from '@/lib/utils';

type HeroDriveSceneProps = {
  className?: string;
};

export function HeroDriveScene({ className }: HeroDriveSceneProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[32px] border border-white/8 shadow-[0_30px_80px_rgba(0,0,0,0.35)] bg-[linear-gradient(180deg,rgba(7,11,18,0.92),rgba(5,8,13,0.98))]',
        className
      )}
      style={{ backgroundColor: 'var(--voltera-bg-elevated)' }}
    >
      <div className="relative aspect-[1.02/1] min-h-[420px] w-full">
        <img
          src="/hero-cinematic-ev.svg"
          alt="Cinematic Indian EV driving on a night highway"
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_24%,rgba(33,212,253,0.14),transparent_36%),linear-gradient(180deg,transparent_56%,rgba(5,8,13,0.18)_78%,rgba(5,8,13,0.72)_100%)]" />

        <div className="absolute inset-x-0 top-0 flex items-center justify-between px-5 pt-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/60">Hero Motion Scene</p>
            <p className="mt-1 text-xs text-white/80">Cinematic Indian EV, dusk highway, teal and saffron accents</p>
          </div>
          <div className="rounded-full border border-white/10 bg-white/6 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/70">
            Night Highway
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between px-5 pb-5">
          <div className="max-w-[52%] rounded-2xl border border-white/8 bg-black/20 px-3 py-2 backdrop-blur-sm">
            <p className="text-[9px] uppercase tracking-[0.22em] text-white/50">Look</p>
            <p className="mt-1 text-xs text-white/75">Low-angle cinematic frame with depth, motion, and restrained glow</p>
          </div>
          <div className="rounded-2xl border border-white/8 bg-black/20 px-3 py-2 backdrop-blur-sm">
            <p className="text-[9px] uppercase tracking-[0.22em] text-white/50">Accent</p>
            <p className="mt-1 text-xs font-medium text-[color:var(--voltera-accent-electric)]">Teal first, saffron ambient</p>
          </div>
        </div>
      </div>
    </div>
  );
}
