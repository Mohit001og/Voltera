/**
 * Register — Voltera
 * Route: /register
 * Styled to Voltera Kinetic System (DESIGN.md)
 */

import * as React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2, Zap, ArrowRight, UserPlus, MailCheck } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { ApiErrorBanner } from '@/components/ui/ApiErrorBanner';

const schema = z
  .object({
    firstName:       z.string().trim().min(1, 'First name is required.'),
    lastName:        z.string().trim().min(1, 'Last name is required.'),
    email:           z.string().trim().email('Please enter a valid email address.'),
    password:        z.string().min(8, 'Password must be at least 8 characters.'),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
  })
  .refine(d => d.password === d.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

type FormData = z.infer<typeof schema>;

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-xs" style={{ color: 'var(--ev-error)' }}>{message}</p>;
}

function InputField({
  id, label, type = 'text', placeholder, autoComplete, error,
  register, onFocus, onBlur,
}: {
  id: string; label: string; type?: string; placeholder?: string;
  autoComplete?: string; error?: string;
  register: ReturnType<typeof useForm<FormData>['register']>;
  onFocus?: React.FocusEventHandler<HTMLInputElement>;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium mb-2" style={{ color: 'var(--ev-text)' }}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        className="w-full rounded-lg px-4 py-3 text-sm outline-none transition-colors"
        style={{
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.10)',
          color: 'var(--ev-text)',
        }}
        onFocus={e => { e.currentTarget.style.borderColor = 'var(--ev-primary)'; onFocus?.(e); }}
        onBlur={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.10)'; onBlur?.(e); }}
        {...register}
      />
      <FieldError message={error} />
    </div>
  );
}

export default function Register() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [showPw, setShowPw] = React.useState(false);
  const [apiError, setApiError] = React.useState<unknown>(null);
  const [done, setDone] = React.useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormData) => {
    setApiError(null);
    try {
      await registerUser({
        email: values.email,
        password: values.password,
        first_name: values.firstName,
        last_name: values.lastName,
        role: 'DRIVER',
      });
      setDone(true);
    } catch (err) {
      setApiError(err);
    }
  };

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'var(--ev-surface)' }}>
        <div
          className="max-w-md w-full text-center rounded-2xl p-10"
          style={{
            background: 'rgba(26,28,30,0.70)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(0,240,255,0.20)',
          }}
        >
          <div
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-full mb-6"
            style={{ background: 'rgba(0,240,255,0.12)', border: '1px solid rgba(0,240,255,0.25)' }}
          >
            <MailCheck className="h-8 w-8" style={{ color: 'var(--ev-primary)' }} />
          </div>
          <h2 className="font-inter font-semibold text-2xl mb-2" style={{ color: 'var(--ev-text)' }}>
            Check your email
          </h2>
          <p className="text-sm leading-7 mb-6" style={{ color: 'var(--ev-text-muted)' }}>
            We've sent a verification link to your email. Click it to activate your account, then sign in.
          </p>
          <Link
            id="verify-continue"
            role="button"
            to="/login"
            className="ev-btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm"
          >
            Continue to sign in <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12"
      style={{ background: 'var(--ev-surface)' }}
    >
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

      <div
        className="relative z-10 w-full max-w-lg rounded-2xl p-8 sm:p-10"
        style={{
          background: 'rgba(26,28,30,0.70)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.10)',
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={{ background: 'var(--ev-primary)' }}
          >
            <Zap className="h-4 w-4" style={{ color: 'var(--ev-on-primary)' }} />
          </div>
          <span className="font-inter font-bold tracking-wider text-white">Voltera</span>
        </div>

        <div className="mb-7">
          <p className="ev-label-caps text-[11px] mb-2" style={{ color: 'var(--ev-primary)' }}>New Account</p>
          <h1 className="font-inter font-semibold text-2xl" style={{ letterSpacing: '-0.02em', color: 'var(--ev-text)' }}>
            Create your account
          </h1>
          <p className="mt-1.5 text-sm" style={{ color: 'var(--ev-text-muted)' }}>
            Join India's premium EV charging network.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <ApiErrorBanner error={apiError} />

          {/* Name row */}
          <div className="grid grid-cols-2 gap-4">
            <InputField
              id="reg-first" label="First name" placeholder="Arjun"
              autoComplete="given-name" error={errors.firstName?.message}
              register={register('firstName')}
            />
            <InputField
              id="reg-last" label="Last name" placeholder="Sharma"
              autoComplete="family-name" error={errors.lastName?.message}
              register={register('lastName')}
            />
          </div>

          <InputField
            id="reg-email" label="Email address" type="email"
            placeholder="arjun.sharma@voltera.in" autoComplete="email"
            error={errors.email?.message} register={register('email')}
          />

          {/* Password */}
          <div>
            <label htmlFor="reg-password" className="block text-sm font-medium mb-2" style={{ color: 'var(--ev-text)' }}>
              Password
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPw ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Min. 8 characters"
                className="w-full rounded-lg px-4 pr-11 py-3 text-sm outline-none transition-colors"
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
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <FieldError message={errors.password?.message} />
          </div>

          {/* Confirm password */}
          <div>
            <label htmlFor="reg-confirm" className="block text-sm font-medium mb-2" style={{ color: 'var(--ev-text)' }}>
              Confirm password
            </label>
            <input
              id="reg-confirm"
              type={showPw ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Re-enter password"
              className="w-full rounded-lg px-4 py-3 text-sm outline-none transition-colors"
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.10)',
                color: 'var(--ev-text)',
              }}
              onFocus={e => (e.currentTarget.style.borderColor = 'var(--ev-primary)')}
              onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.10)')}
              {...register('confirmPassword')}
            />
            <FieldError message={errors.confirmPassword?.message} />
          </div>

          <button
            id="register-submit"
            type="submit"
            disabled={isSubmitting}
            className="ev-btn-primary w-full flex items-center justify-center gap-2 px-6 py-3 text-sm"
            style={{ marginTop: 8 }}
          >
            {isSubmitting ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Creating account…</>
            ) : (
              <><UserPlus className="h-4 w-4" /><span>Create account</span></>
            )}
          </button>

          <p className="text-center text-sm" style={{ color: 'var(--ev-text-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" role="button" className="font-semibold underline underline-offset-2" style={{ color: 'var(--ev-primary)' }}>
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
