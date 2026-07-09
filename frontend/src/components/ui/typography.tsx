import * as React from 'react';
import { cn } from '@/lib/utils';
import { typographyScale } from '@/design-system/tokens';

export function Typography({ className, children, as: Component = 'p' }: { className?: string; children: React.ReactNode; as?: keyof JSX.IntrinsicElements }) {
  return <Component className={cn(typographyScale.body, className)}>{children}</Component>;
}

export function Heading({ className, children, level = 2 }: { className?: string; children: React.ReactNode; level?: 1 | 2 | 3 | 4 }) {
  const Component = `h${level}` as keyof JSX.IntrinsicElements;
  return <Component className={cn(level === 1 ? typographyScale.h1 : level === 2 ? typographyScale.h2 : level === 3 ? typographyScale.h3 : typographyScale.h4, className)}>{children}</Component>;
}
