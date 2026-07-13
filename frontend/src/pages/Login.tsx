/**
 * Login — Voltera
 * Route: /login
 *
 * Styled to Voltera Kinetic System (DESIGN.md):
 *  - Solid #131314 background, no hero photo
 *  - Glass card container, Inter typography
 *  - Primary CTA: solid #00f0ff button
 *  - Delegates to existing useAuth().login hook
 */

import * as React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2, Zap, ArrowRight, Lock, Mail } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { ApiErrorBanner } from '@/components/ui/ApiErrorBanner';

const schema = z.object({
  email:    z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});
type FormData = z.infer<typeof schema>;

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-xs" style={{ color: 'var(--ev-error)' }}>{message}</p>;
}

export default function Login() {
  const { login } = useAuth();
  const navigate   = useNavigate();
  const [showPw, setShowPw] = React.useState(false);
  const [apiError, setApiError] = React.useState<unknown>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormData) => {
    setApiError(null);
    try {
      await login(values.email, values.password);
      navigate('/dashboard');
    } catch (err) {
      setApiError(err);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12"
      style={{ background: 'var(--ev-surface)' }}
    >
      {/* Ambient glow */}
      <div
        className="pointer-events-none fixed inset-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at 20% 20%, rgba(0,240,255,0.09), transparent 50%),' +
            'radial-gradient(circle at 80% 80%, rgba(195,244,0,0.04), transparent 50%)',
        }}
      />
      <div className="pointer-events-none fixed inset-0 surface-grid opacity-[0.10]" aria-hidden="true" />

      <div className="relative z-10 w-full max-w-4xl grid lg:grid-cols-2 gap-0 rounded-2xl overflow-hidden"
        style={{ border: '1px solid rgba(255,255,255,0.10)' }}>

        {/* Left branding panel */}
        <div
          className="hidden lg:flex flex-col justify-between p-10"
          style={{
            background: 'linear-gradient(135deg, rgba(0,240,255,0.10), rgba(195,244,0,0.05))',
            borderRight: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <div>
            <div className="flex items-center gap-3 mb-10">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl"
                style={{ background: 'var(--ev-primary)', boxShadow: '0 0 20px rgba(0,240,255,0.4)' }}
              >
                <Zap className="h-5 w-5" style={{ color: 'var(--ev-on-primary)' }} />
              </div>
              <span className="text-lg font-bold tracking-wider text-white font-inter">Voltera</span>
            </div>

            <h1
              className="font-inter font-bold leading-tight"
              style={{ fontSize: 36, letterSpacing: '-0.04em', color: 'var(--ev-text)' }}
            >
              Intelligence<br />in Motion.
            </h1>
            <p className="mt-4 text-sm leading-7" style={{ color: 'var(--ev-text-muted)' }}>
              India's premium EV ecosystem — real-time telemetry, smart charging, and seamless fleet management.
            </p>
          </div>

          <div className="space-y-3">
            {['Real-time battery telemetry', 'Smart route planning', 'Transparent charging costs'].map(f => (
              <div key={f} className="flex items-center gap-3 text-sm" style={{ color: 'var(--ev-text-muted)' }}>
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--ev-primary)' }} />
                {f}
              </div>
            ))}
          </div>
        </div>

        {/* Right form panel */}
        <div
          className="p-8 sm:p-10"
          style={{ background: 'rgba(26,28,30,0.70)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}
        >
          <div className="mb-8">
            <p className="ev-label-caps text-[11px] mb-2" style={{ color: 'var(--ev-primary)' }}>Secure Login</p>
            <h2 className="font-inter font-semibold text-2xl" style={{ letterSpacing: '-0.02em', color: 'var(--ev-text)' }}>
              Welcome back
            </h2>
            <p className="mt-1.5 text-sm" style={{ color: 'var(--ev-text-muted)' }}>
              Sign in to continue to your EV dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            <ApiErrorBanner error={apiError} />

            {/* Email */}
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium mb-2" style={{ color: 'var(--ev-text)' }}>
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: 'var(--ev-text-muted)' }} />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="arjun.sharma@voltera.in"
                  className="w-full rounded-lg pl-10 pr-4 py-3 text-sm outline-none transition-colors"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.10)',
                    color: 'var(--ev-text)',
                  }}
                  onFocus={e => (e.currentTarget.style.borderColor = 'var(--ev-primary)')}
                  onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.10)')}
                  {...register('email')}
                />
              </div>
              <FieldError message={errors.email?.message} />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="login-password" className="block text-sm font-medium mb-2" style={{ color: 'var(--ev-text)' }}>
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: 'var(--ev-text-muted)' }} />
                <input
                  id="login-password"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full rounded-lg pl-10 pr-11 py-3 text-sm outline-none transition-colors"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.10)',
                    color: 'var(--ev-text)',
                  }}
                  onFocus={e => (e.currentTarget.style.borderColor = 'var(--ev-primary)')}
                  onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.10)')}
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--ev-text-muted)' }}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <FieldError message={errors.password?.message} />
            </div>

            {/* Submit */}
            <button
              id="login-submit"
              type="submit"
              disabled={isSubmitting}
              className="ev-btn-primary w-full flex items-center justify-center gap-2 px-6 py-3 text-sm"
              style={{ marginTop: 24 }}
            >
              {isSubmitting ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Signing in…</>
              ) : (
                <><span>Sign in</span><ArrowRight className="h-4 w-4" /></>
              )}
            </button>

            <p className="text-center text-sm" style={{ color: 'var(--ev-text-muted)' }}>
              Don't have an account?{' '}
              <Link
                to="/register"
                role="button"
                className="font-semibold underline underline-offset-2"
                style={{ color: 'var(--ev-primary)' }}
              >
                Create one
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
