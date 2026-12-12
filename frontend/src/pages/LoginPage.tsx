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
    <div className="grid min-h-screen bg-[#FAF9F6] lg:grid-cols-2">
      {/* Left Brand Panel */}
      <div className="hidden flex-col justify-between bg-[#111418] p-12 text-slate-200 lg:flex">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white">
            <PlugZap className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white">EventFlow</span>
        </Link>

        <div className="max-w-md space-y-6">
          <h2 className="text-3xl font-bold tracking-tight text-white">
            Manage events by talking to Claude.
          </h2>
          <p className="text-sm leading-relaxed text-slate-400">
            Every event, session, and attendee registration syncs directly between your
            organizer dashboard and Claude&apos;s remote MCP tools.
          </p>
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-teal-400" />
              Real PostgreSQL persistence with audit logs
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-teal-400" />
              Instant public registration pages (`/e/slug`)
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-teal-400" />
              Scoped remote MCP tokens in Settings
            </li>
          </ul>
        </div>

        <p className="text-xs text-slate-500">Zero embedded AI · Powered by MCP</p>
      </div>

      {/* Right Form */}
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white">
              <PlugZap className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold text-slate-900">EventFlow</span>
          </div>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 lg:mt-0">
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
              <label className="block text-sm font-medium text-slate-700">Work Email</label>
              <input
                type="email"
                {...register('email')}
                placeholder="demo@eventflow.in"
                className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
              {errors.email ? (
                <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
              ) : null}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Password</label>
              <input
                type="password"
                {...register('password')}
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
              {errors.password ? (
                <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 disabled:opacity-50"
            >
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <button
            type="button"
            onClick={fillDemoCredentials}
            className="mt-3 w-full rounded-xl border border-teal-200 bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-800 hover:bg-teal-100"
          >
            Fill Demo Organizer Credentials (demo@eventflow.in)
          </button>

          <p className="mt-6 text-center text-sm text-slate-600">
            Don&apos;t have an organization account?{' '}
            <Link to="/register" className="font-semibold text-teal-700 hover:text-teal-800">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
