/**
 * AuthPages
 *
 * Full authentication flow connected to the FastAPI backend via useAuth hooks.
 *
 * Views:
 *  login    → POST /auth/login (URLEncoded form, returns JWT pair)
 *  register → POST /auth/register (JSON, creates account + sends mock verify email)
 *  verify   → Email verification confirmation screen (informational)
 *
 * Auth lifecycle:
 *  - Login success  → tokens stored in tokenStore → AuthProvider fetches /users/me
 *                     → App receives isAuthenticated=true → shows dashboard
 *  - Register success → redirects to verify screen (does NOT auto-login)
 *  - Session restore → AuthProvider reads tokenStore on mount → auto-loads profile
 *
 * Error display:
 *  - All API errors surface through <ApiErrorBanner> — never raw console.log
 *  - Zod validation errors surface inline under each field via react-hook-form
 */

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Eye,
  EyeOff,
  Loader2,
  MailCheck,
  Lock,
  UserPlus,
  CheckCircle2,
  LogIn,
} from 'lucide-react';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ApiErrorBanner } from '@/components/ui/ApiErrorBanner';
import AuthShell from './AuthShell';
import { useAuth } from '@/hooks/useAuth';

// ─── Schemas ──────────────────────────────────────────────────────────────

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});

const registerSchema = z
  .object({
    firstName: z.string().trim().min(1, 'First name is required.'),
    lastName: z.string().trim().min(1, 'Last name is required.'),
    email: z.string().trim().email('Please enter a valid email address.'),
    password: z.string().min(8, 'Password must be at least 8 characters.'),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

type LoginForm    = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;
type AuthView     = 'login' | 'register' | 'verify';

// ─── Field Error helper ────────────────────────────────────────────────────

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-xs text-red-400">{message}</p>;
}

// ─── Login Form ────────────────────────────────────────────────────────────

function LoginForm({ onSwitchToRegister }: { onSwitchToRegister: () => void }) {
  const { login } = useAuth();
  const [showPw, setShowPw] = React.useState(false);
  const [apiError, setApiError] = React.useState<unknown>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values: LoginForm) => {
    setApiError(null);
    try {
      await login(values.email, values.password);
      // On success, AuthProvider sets isAuthenticated=true → App re-renders
    } catch (err) {
      setApiError(err);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue planning premium charging experiences across India."
      accentLabel="Secure login"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {/* API Error */}
        <ApiErrorBanner error={apiError} />

        {/* Email */}
        <div>
          <label htmlFor="login-email" className="mb-2 block text-sm font-medium text-foreground">
            Email
          </label>
          <div className="relative">
            <MailCheck className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted" />
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              className="pl-11"
              placeholder="arjun.sharma@voltera.in"
              {...register('email')}
            />
          </div>
          <FieldError message={errors.email?.message} />
        </div>

        {/* Password */}
        <div>
          <label htmlFor="login-password" className="mb-2 block text-sm font-medium text-foreground">
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted" />
            <Input
              id="login-password"
              type={showPw ? 'text' : 'password'}
              autoComplete="current-password"
              className="pl-11 pr-11"
              placeholder="••••••••"
              {...register('password')}
            />
          <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              className="absolute right-3 top-1/2 flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-xl text-foreground-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              aria-label={showPw ? 'Hide password' : 'Show password'}
            >
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <FieldError message={errors.password?.message} />
        </div>

        {/* Submit */}
        <Button id="login-submit" type="submit" className="w-full gap-2" disabled={isSubmitting}>
          {isSubmitting ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Signing in…</>
          ) : (
            <><LogIn className="h-4 w-4" /> Sign in</>
          )}
        </Button>

        {/* Switch to register */}
        <p className="text-center text-sm text-foreground-muted">
          Don't have an account?{' '}
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="min-h-11 rounded-lg px-2 font-semibold text-brand-300 underline underline-offset-2 hover:text-brand-200 focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Create one
          </button>
        </p>
      </form>
    </AuthShell>
  );
}

// ─── Register Form ─────────────────────────────────────────────────────────

function RegisterForm({
  onSwitchToLogin,
  onSuccess,
}: {
  onSwitchToLogin: () => void;
  onSuccess: () => void;
}) {
  const { register: registerUser } = useAuth();
  const [showPw, setShowPw] = React.useState(false);
  const [apiError, setApiError] = React.useState<unknown>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (values: RegisterForm) => {
    setApiError(null);
    try {
      await registerUser({
        email: values.email,
        password: values.password,
        first_name: values.firstName,
        last_name: values.lastName,
        role: 'DRIVER',
      });
      onSuccess();
    } catch (err) {
      setApiError(err);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join India's premium EV charging network."
      accentLabel="New account"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {/* API Error */}
        <ApiErrorBanner error={apiError} />

        {/* Name row */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-first" className="mb-2 block text-sm font-medium text-foreground">
              First name
            </label>
            <Input id="reg-first" autoComplete="given-name" placeholder="Arjun" {...register('firstName')} />
            <FieldError message={errors.firstName?.message} />
          </div>
          <div>
            <label htmlFor="reg-last" className="mb-2 block text-sm font-medium text-foreground">
              Last name
            </label>
            <Input id="reg-last" autoComplete="family-name" placeholder="Sharma" {...register('lastName')} />
            <FieldError message={errors.lastName?.message} />
          </div>
        </div>

        {/* Email */}
        <div>
          <label htmlFor="reg-email" className="mb-2 block text-sm font-medium text-foreground">
            Email
          </label>
          <Input
            id="reg-email"
            type="email"
            autoComplete="email"
            placeholder="arjun.sharma@voltera.in"
            {...register('email')}
          />
          <FieldError message={errors.email?.message} />
        </div>

        {/* Password */}
        <div>
          <label htmlFor="reg-password" className="mb-2 block text-sm font-medium text-foreground">
            Password
          </label>
          <div className="relative">
            <Input
              id="reg-password"
              type={showPw ? 'text' : 'password'}
              autoComplete="new-password"
              className="pr-11"
              placeholder="Min. 8 characters"
              {...register('password')}
            />
          <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              className="absolute right-3 top-1/2 flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-xl text-foreground-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              aria-label={showPw ? 'Hide password' : 'Show password'}
            >
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <FieldError message={errors.password?.message} />
        </div>

        {/* Confirm password */}
        <div>
          <label htmlFor="reg-confirm" className="mb-2 block text-sm font-medium text-foreground">
            Confirm password
          </label>
          <Input
            id="reg-confirm"
            type={showPw ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Re-enter password"
            {...register('confirmPassword')}
          />
          <FieldError message={errors.confirmPassword?.message} />
        </div>

        {/* Submit */}
        <Button id="register-submit" type="submit" className="w-full gap-2" disabled={isSubmitting}>
          {isSubmitting ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Creating account…</>
          ) : (
            <><UserPlus className="h-4 w-4" /> Create account</>
          )}
        </Button>

        {/* Switch to login */}
        <p className="text-center text-sm text-foreground-muted">
          Already have an account?{' '}
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="min-h-11 rounded-lg px-2 font-semibold text-brand-300 underline underline-offset-2 hover:text-brand-200 focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Sign in
          </button>
        </p>
      </form>
    </AuthShell>
  );
}

// ─── Verify Screen ─────────────────────────────────────────────────────────

function VerifyScreen({ onBackToLogin }: { onBackToLogin: () => void }) {
  return (
    <AuthShell
      title="Check your email"
      subtitle="We sent a verification link to confirm your account."
      accentLabel="Email verification"
    >
      <div className="rounded-[24px] border border-emerald-400/20 bg-emerald-500/10 p-6 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
          <MailCheck className="h-7 w-7" />
        </div>
        <h3 className="mt-4 text-xl font-semibold text-foreground">Almost there</h3>
        <p className="mt-2 text-sm leading-7 text-foreground-muted">
          Open your inbox and click the confirmation link to complete setup. Then sign in below.
        </p>
        <Button id="verify-continue" className="mt-6 gap-2 w-full" onClick={onBackToLogin}>
          <CheckCircle2 className="h-4 w-4" />
          Continue to sign in
        </Button>
      </div>
    </AuthShell>
  );
}

// ─── Root Orchestrator ─────────────────────────────────────────────────────

export default function AuthPages() {
  const [view, setView] = React.useState<AuthView>('login');

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* View transition wrapper */}
      <div className="animate-in fade-in duration-300">
        {view === 'login' && (
          <LoginForm onSwitchToRegister={() => setView('register')} />
        )}
        {view === 'register' && (
          <RegisterForm
            onSwitchToLogin={() => setView('login')}
            onSuccess={() => setView('verify')}
          />
        )}
        {view === 'verify' && (
          <VerifyScreen onBackToLogin={() => setView('login')} />
        )}
      </div>
    </div>
  );
}
