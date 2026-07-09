export const spacingScale = {
  0: '0px',
  1: '4px',
  2: '8px',
  3: '12px',
  4: '16px',
  5: '20px',
  6: '24px',
  7: '32px',
  8: '40px',
  9: '48px',
  10: '64px',
} as const;

export const colorTokens = {
  background: {
    DEFAULT: 'bg-background',
    subtle: 'bg-background-subtle',
    elevated: 'bg-background-elevated',
  },
  foreground: {
    DEFAULT: 'text-foreground',
    muted: 'text-foreground-muted',
    soft: 'text-foreground-soft',
  },
  brand: {
    DEFAULT: 'bg-brand-500',
    hover: 'bg-brand-600',
    foreground: 'text-brand-950',
  },
  border: 'border-border',
} as const;

export const typographyScale = {
  display: 'text-4xl font-semibold tracking-[-0.03em] sm:text-5xl',
  h1: 'text-3xl font-semibold tracking-[-0.025em]',
  h2: 'text-2xl font-semibold tracking-[-0.02em]',
  h3: 'text-xl font-semibold tracking-[-0.015em]',
  h4: 'text-lg font-semibold tracking-[-0.01em]',
  body: 'text-sm leading-6 text-foreground-muted',
  small: 'text-xs leading-5 text-foreground-muted',
  caption: 'text-[11px] uppercase tracking-[0.24em] text-foreground-soft',
} as const;
