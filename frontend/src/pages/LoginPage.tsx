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
    <div className="grid min-h-screen bg-[#FFF9FA] lg:grid-cols-2">
      {/* Left Maroon 3D Panel */}
      <div className="hidden flex-col justify-between bg-[#5C0B22] p-12 text-rose-100 lg:flex">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border-b-4 border-rose-200 bg-white text-[#800020]">
            <PlugZap className="h-5 w-5" />
          </div>
          <span className="text-lg font-extrabold tracking-tight text-white">EventFlow</span>
        </Link>

        <div className="max-w-md space-y-6 rounded-3xl border-2 border-rose-300/25 bg-[#460719] p-8 shadow-[10px_12px_0_0_rgba(0,0,0,0.25)]">
          <h2 className="text-3xl font-extrabold tracking-tight text-white">
            Manage events by talking to Claude.
          </h2>
          <p className="text-sm leading-relaxed text-rose-100/80">
            Every event, session, and attendee registration syncs directly between your
            organizer dashboard and Claude&apos;s remote MCP tools.
          </p>
          <ul className="space-y-3 text-sm text-white">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-rose-300" />
              Real PostgreSQL persistence with audit logs
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-rose-300" />
              Instant public registration pages (`/e/slug`)
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-rose-300" />
              Scoped remote MCP tokens in Settings
            </li>
          </ul>
        </div>

        <p className="text-xs text-rose-200/70">Zero embedded AI · Powered by MCP</p>
      </div>

      {/* Right Form */}
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="card-3d w-full max-w-md p-8">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#800020] text-white">
              <PlugZap className="h-5 w-5" />
            </div>
            <span className="text-lg font-extrabold text-[#800020]">EventFlow</span>
          </div>

          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 lg:mt-0">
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
                className="mt-1 w-full rounded-xl border-2 border-rose-100 px-3.5 py-2.5 text-sm focus:border-[#800020] focus:outline-none"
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
                className="mt-1 w-full rounded-xl border-2 border-rose-100 px-3.5 py-2.5 text-sm focus:border-[#800020] focus:outline-none"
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
            <Link to="/register" className="font-bold text-[#800020] hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
