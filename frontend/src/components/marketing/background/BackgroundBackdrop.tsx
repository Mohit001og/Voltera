import * as React from 'react';

export function BackgroundBackdrop() {
  return (
    <div className="absolute inset-0">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(33,212,253,0.14),transparent_28%),radial-gradient(circle_at_80%_20%,rgba(245,158,11,0.09),transparent_25%),linear-gradient(180deg,rgba(5,8,14,0.98)_0%,rgba(7,11,18,1)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:84px_84px] opacity-30" />
      <div className="absolute inset-x-0 top-0 h-[42vh] bg-[radial-gradient(circle_at_50%_20%,rgba(33,212,253,0.08),transparent_45%)]" />
    </div>
  );
}
