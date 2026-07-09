import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Loader2, MailCheck, Lock, UserPlus, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AuthShell from './AuthShell';
import { loginSchema, registerSchema, forgotPasswordSchema, resetPasswordSchema, profileCompletionSchema } from './authSchemas';

const API_URL = import.meta.env.VITE_API_URL || '/api/v1';

type AuthView = 'login' | 'register' | 'forgot' | 'reset' | 'verify' | 'profile';

export default function AuthPages() {
  const [view, setView] = React.useState<AuthView>('login');
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword] = React.useState(false);
  const [status, setStatus] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const loginForm = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });
  const registerForm = useForm({ resolver: zodResolver(registerSchema), defaultValues: { firstName: '', lastName: '', email: '', password: '', confirmPassword: '' } });
  const forgotForm = useForm({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: '' } });
  const resetForm = useForm({ resolver: zodResolver(resetPasswordSchema), defaultValues: { password: '', confirmPassword: '' } });
  const profileForm = useForm({ resolver: zodResolver(profileCompletionSchema), defaultValues: { phone: '', company: '', role: '', preferences: [] } });

  const handleLogin = async (values: { email: string; password: string }) => {
    setIsSubmitting(true);
    setStatus(null);
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        body: new URLSearchParams({ username: values.email, password: values.password }),
      });
      if (!response.ok) throw new Error('Unable to sign in.');
      const data = await response.json();
      localStorage.setItem('voltera_token', data.access_token);
      setStatus('Signed in successfully.');
      setView('profile');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Authentication failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (values: { firstName: string; lastName: string; email: string; password: string }) => {
    setIsSubmitting(true);
    setStatus(null);
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: values.email, password: values.password, first_name: values.firstName, last_name: values.lastName, role: 'DRIVER' }),
      });
      if (!response.ok) throw new Error('Could not create your account.');
      setStatus('Account created. Please verify your email.');
      setView('verify');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgot = async (values: { email: string }) => {
    setIsSubmitting(true);
    setStatus(null);
    try {
      const response = await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: values.email }),
      });
      if (!response.ok) throw new Error('We could not send the reset link.');
      setStatus('Reset instructions sent.');
      setView('reset');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Reset request failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = async (values: { password: string }) => {
    setIsSubmitting(true);
    setStatus(null);
    try {
      const response = await fetch(`${API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: values.password }),
      });
      if (!response.ok) throw new Error('We could not reset the password.');
      setStatus('Password updated successfully.');
      setView('login');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Password reset failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleProfile = async (values: { phone: string; company: string; role: string; preferences?: string[] }) => {
    setIsSubmitting(true);
    setStatus(null);
    try {
      const token = localStorage.getItem('voltera_token');
      const response = await fetch(`${API_URL}/users/me`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ first_name: values.company, last_name: values.role }),
      });
      if (!response.ok) throw new Error('Profile completion failed.');
      setStatus('Profile completed. Welcome to Voltera.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Profile update failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderLogin = () => (
    <AuthShell title="Welcome back" subtitle="Sign in to continue planning premium charging experiences." accentLabel="Secure login">
      <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
        <div>
          <label className="mb-2 block text-sm font-medium text-foreground">Email</label>
          <div className="relative">
            <MailCheck className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted" />
            <Input type="email" className="pl-11" {...loginForm.register('email')} />
          </div>
          {loginForm.formState.errors.email ? <p className="mt-1 text-sm text-red-400">{loginForm.formState.errors.email.message}</p> : null}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-foreground">Password</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted" />
            <Input type={showPassword ? 'text' : 'password'} className="pl-11 pr-11" {...loginForm.register('password')} />
            <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground-muted">
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {loginForm.formState.errors.password ? <p className="mt-1 text-sm text-red-400">{loginForm.formState.errors.password.message}</p> : null}
        </div>

        <Button type="submit" className="w-full gap-2" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </AuthShell>
  );

  const renderRegister = () => (
    <AuthShell title="Create your account" subtitle="Join the premium EV charging network with a fast, modern onboarding flow." accentLabel="New account">
      <form onSubmit={registerForm.handleSubmit(handleRegister)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">First name</label>
            <Input {...registerForm.register('firstName')} />
            {registerForm.formState.errors.firstName ? <p className="mt-1 text-sm text-red-400">{registerForm.formState.errors.firstName.message}</p> : null}
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">Last name</label>
            <Input {...registerForm.register('lastName')} />
            {registerForm.formState.errors.lastName ? <p className="mt-1 text-sm text-red-400">{registerForm.formState.errors.lastName.message}</p> : null}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-foreground">Email</label>
          <Input type="email" {...registerForm.register('email')} />
          {registerForm.formState.errors.email ? <p className="mt-1 text-sm text-red-400">{registerForm.formState.errors.email.message}</p> : null}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-foreground">Password</label>
          <Input type={showPassword ? 'text' : 'password'} {...registerForm.register('password')} />
          {registerForm.formState.errors.password ? <p className="mt-1 text-sm text-red-400">{registerForm.formState.errors.password.message}</p> : null}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-foreground">Confirm password</label>
          <Input type={showConfirmPassword ? 'text' : 'password'} {...registerForm.register('confirmPassword')} />
          {registerForm.formState.errors.confirmPassword ? <p className="mt-1 text-sm text-red-400">{registerForm.formState.errors.confirmPassword.message}</p> : null}
        </div>

        <Button type="submit" className="w-full gap-2" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </AuthShell>
  );

  const renderForgot = () => (
    <AuthShell title="Recover your account" subtitle="We’ll send a reset link to your inbox if the address exists." accentLabel="Password recovery">
      <form onSubmit={forgotForm.handleSubmit(handleForgot)} className="space-y-4">
        <div>
          <label className="mb-2 block text-sm font-medium text-foreground">Email</label>
          <Input type="email" {...forgotForm.register('email')} />
          {forgotForm.formState.errors.email ? <p className="mt-1 text-sm text-red-400">{forgotForm.formState.errors.email.message}</p> : null}
        </div>
        <Button type="submit" className="w-full gap-2" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <MailCheck className="h-4 w-4" />}
          {isSubmitting ? 'Sending link…' : 'Send reset link'}
        </Button>
      </form>
    </AuthShell>
  );

  const renderReset = () => (
    <AuthShell title="Reset password" subtitle="Choose a new password for your account." accentLabel="Password reset">
      <form onSubmit={resetForm.handleSubmit(handleReset)} className="space-y-4">
        <div>
          <label className="mb-2 block text-sm font-medium text-foreground">New password</label>
          <Input type={showPassword ? 'text' : 'password'} {...resetForm.register('password')} />
          {resetForm.formState.errors.password ? <p className="mt-1 text-sm text-red-400">{resetForm.formState.errors.password.message}</p> : null}
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-foreground">Confirm password</label>
          <Input type={showConfirmPassword ? 'text' : 'password'} {...resetForm.register('confirmPassword')} />
          {resetForm.formState.errors.confirmPassword ? <p className="mt-1 text-sm text-red-400">{resetForm.formState.errors.confirmPassword.message}</p> : null}
        </div>
        <Button type="submit" className="w-full gap-2" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
          {isSubmitting ? 'Updating password…' : 'Update password'}
        </Button>
      </form>
    </AuthShell>
  );

  const renderVerify = () => (
    <AuthShell title="Check your email" subtitle="We sent a verification link to confirm your account." accentLabel="Email verification">
      <div className="rounded-[24px] border border-emerald-400/20 bg-emerald-500/10 p-6 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
          <MailCheck className="h-7 w-7" />
        </div>
        <h3 className="mt-4 text-xl font-semibold text-foreground">Almost there</h3>
        <p className="mt-2 text-sm leading-7 text-foreground-muted">Open your inbox and confirm the email address to complete setup.</p>
        <Button className="mt-6 gap-2" onClick={() => setView('profile')}>
          <ArrowRight className="h-4 w-4" />
          Continue to profile setup
        </Button>
      </div>
    </AuthShell>
  );

  const renderProfile = () => (
    <AuthShell title="Complete your profile" subtitle="Add a few details so your EV experience feels tailored from day one." accentLabel="Profile setup">
      <form onSubmit={profileForm.handleSubmit(handleProfile)} className="space-y-4">
        <div>
          <label className="mb-2 block text-sm font-medium text-foreground">Phone number</label>
          <Input {...profileForm.register('phone')} />
          {profileForm.formState.errors.phone ? <p className="mt-1 text-sm text-red-400">{profileForm.formState.errors.phone.message}</p> : null}
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-foreground">Company</label>
          <Input {...profileForm.register('company')} />
          {profileForm.formState.errors.company ? <p className="mt-1 text-sm text-red-400">{profileForm.formState.errors.company.message}</p> : null}
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-foreground">Primary role</label>
          <select {...profileForm.register('role')} className="w-full rounded-2xl border border-white/10 bg-background-subtle px-4 py-3 text-sm text-foreground outline-none">
            <option value="">Select role</option>
            <option value="driver">Driver</option>
            <option value="fleet">Fleet manager</option>
            <option value="operator">Operator</option>
          </select>
          {profileForm.formState.errors.role ? <p className="mt-1 text-sm text-red-400">{profileForm.formState.errors.role.message}</p> : null}
        </div>
        <Button type="submit" className="w-full gap-2" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
          {isSubmitting ? 'Saving profile…' : 'Finish setup'}
        </Button>
      </form>
    </AuthShell>
  );

  const viewMap: Record<AuthView, React.ReactNode> = {
    login: renderLogin(),
    register: renderRegister(),
    forgot: renderForgot(),
    reset: renderReset(),
    verify: renderVerify(),
    profile: renderProfile(),
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex max-w-5xl flex-wrap justify-end gap-2 px-4 pt-6 sm:px-6 lg:px-8">
        <Button variant="ghost" onClick={() => setView('login')}>Login</Button>
        <Button variant="ghost" onClick={() => setView('register')}>Register</Button>
        <Button variant="ghost" onClick={() => setView('forgot')}>Forgot password</Button>
        <Button variant="ghost" onClick={() => setView('verify')}>Email verification</Button>
        <Button variant="ghost" onClick={() => setView('profile')}>Profile completion</Button>
      </div>
      {status ? <div className="mx-auto mt-4 max-w-5xl rounded-2xl border border-brand-500/20 bg-brand-500/10 px-4 py-3 text-sm text-brand-300 sm:px-6 lg:px-8">{status}</div> : null}
      <div className="transition-all duration-300 ease-out">{viewMap[view]}</div>
    </div>
  );
}
