import * as React from 'react';
import { AppShell } from './AppShell';

interface AppShellRouteProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  isLoading?: boolean;
  isAuthenticated?: boolean;
  currentPath?: string;
}

export function AppShellRoute({ children, ...props }: AppShellRouteProps) {
  return <AppShell {...props}>{children}</AppShell>;
}
