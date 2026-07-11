/**
 * ApiErrorBanner
 *
 * Renders a typed, human-readable error message from any API call.
 * Supports all VolteraApiError subclasses and NetworkError.
 *
 * Usage:
 *   <ApiErrorBanner error={loginMutation.error} />
 */

import * as React from 'react';
import { WifiOff, ShieldAlert, AlertCircle, ServerCrash } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  isNetworkError,
  isAuthError,
  isValidationError,
  isApiError,
  type ValidationError,
} from '@/lib/api';

interface ApiErrorBannerProps {
  /** The error thrown by a mutation or query. Pass null/undefined to hide. */
  error: unknown;
  className?: string;
}

function getIcon(error: unknown): React.ReactNode {
  if (isNetworkError(error))   return <WifiOff className="h-4 w-4 shrink-0" />;
  if (isAuthError(error))      return <ShieldAlert className="h-4 w-4 shrink-0" />;
  if (isApiError(error) && error.status >= 500) return <ServerCrash className="h-4 w-4 shrink-0" />;
  return <AlertCircle className="h-4 w-4 shrink-0" />;
}

function getColor(error: unknown): string {
  if (isNetworkError(error))   return 'border-amber-500/30 bg-amber-500/10 text-amber-300';
  if (isAuthError(error))      return 'border-red-500/30 bg-red-500/10 text-red-300';
  if (isApiError(error) && error.status >= 500)
    return 'border-red-700/30 bg-red-700/10 text-red-400';
  return 'border-red-500/30 bg-red-500/10 text-red-300';
}

export function ApiErrorBanner({ error, className }: ApiErrorBannerProps) {
  if (!error) return null;

  // Collect all field-level messages for ValidationError (422)
  const fieldErrors: string[] = [];
  if (isValidationError(error)) {
    const ve = error as ValidationError;
    ve.fields.forEach((f) => fieldErrors.push(`${f.field}: ${f.message}`));
  }

  const message =
    error instanceof Error
      ? error.message
      : 'An unexpected error occurred. Please try again.';

  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col gap-2 rounded-2xl border px-4 py-3 text-sm',
        getColor(error),
        className,
      )}
    >
      <div className="flex items-start gap-2">
        {getIcon(error)}
        <span className="font-medium leading-5">{message}</span>
      </div>
      {fieldErrors.length > 0 && (
        <ul className="ml-6 list-disc space-y-0.5 text-xs opacity-80">
          {fieldErrors.map((msg, i) => (
            <li key={i}>{msg}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
