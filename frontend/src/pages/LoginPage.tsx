import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, PlugZap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../lib/api';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginValues) => {
    setErrorMsg(null);
    try {
      await login(values.email, values.password);
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : 'Unable to sign in. Please try again.');
    }
  };

  const fillDemoCredentials = () => {
    setValue('email', 'demo@eventflow.in');
    setValue('password', 'EventFlow@2026');
  };

  return (
    <div className="grid min-h-screen bg-gradient-to-br from-[#FFF5F7] via-white to-[#FFF9FA] lg:grid-cols-2">
      {/* Left Form (Swapped position) */}
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="card-3d animate-enter w-full max-w-md p-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border-b-4 border-[#8F3247] bg-[#B84A62] text-white">
              <PlugZap className="h-5 w-5" />
            </div>
            <span className="text-lg font-extrabold text-[#9F3A52]">EventFlow</span>
          </Link>

          <h1 className="mt-6 text-2xl font-extrabold tracking-tight text-slate-900">
            Sign in to your workspace
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage events, schedules, registrations, and Claude MCP tokens.
          </p>

          {errorMsg ? (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {errorMsg}
            </div>
          ) : null}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700">Work Email</label>
              <input
                type="email"
                {...register('email')}
                placeholder="demo@eventflow.in"
                className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm focus:border-[#B84A62] focus:outline-none focus:ring-2 focus:ring-[#B84A62]/20"
              />
              {errors.email ? (
                <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
              ) : null}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700">Password</label>
              <input
                type="password"
                {...register('password')}
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm focus:border-[#B84A62] focus:outline-none focus:ring-2 focus:ring-[#B84A62]/20"
              />
              {errors.password ? (
                <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-3d-maroon w-full px-4 py-2.5 text-sm font-bold disabled:opacity-50"
            >
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <button
            type="button"
            onClick={fillDemoCredentials}
            className="btn-3d-white mt-3 w-full px-4 py-2 text-xs font-bold"
          >
            Fill Demo Organizer Credentials (demo@eventflow.in)
          </button>

          <p className="mt-6 text-center text-sm text-slate-600">
            Don&apos;t have an organization account?{' '}
            <Link to="/register" className="font-bold text-[#9F3A52] hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>

      {/* Right Light Maroon 3D Showcase */}
      <div className="relative hidden flex-col justify-center overflow-hidden bg-gradient-to-br from-[#FBE8ED] to-[#F5D0DA] p-12 lg:flex">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/40 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-[#B84A62]/15 blur-2xl" />
        <div className="animate-float-slow relative mx-auto max-w-md space-y-6 rounded-3xl border border-rose-200 bg-white/95 p-8 shadow-[10px_12px_0_0_#D88A9C]">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#B84A62] px-3 py-1 text-xs font-bold text-white">
            <span className="h-2 w-2 animate-ping rounded-full bg-emerald-300" />
            Claude + MCP Ready
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Manage events by talking to Claude.
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            Every event, session, and attendee registration syncs directly between your
            organizer dashboard and Claude&apos;s remote MCP tools.
          </p>
          <ul className="space-y-3 text-sm font-medium text-slate-700">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#B84A62]" />
              Real PostgreSQL persistence with audit logs
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#B84A62]" />
              Instant public registration pages (`/e/slug`)
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#B84A62]" />
              One-click Claude.ai Connector URL in Settings
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
