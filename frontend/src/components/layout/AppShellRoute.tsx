import * as React from 'react';
import { AppShell } from './AppShell';

interface AppShellRouteProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  isLoading?: boolean;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function AppShellRoute({ children, ...props }: AppShellRouteProps) {
  return <AppShell {...props}>{children}</AppShell>;
}
