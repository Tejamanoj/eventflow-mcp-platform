import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CalendarDays, CheckCircle2, MapPin, PlugZap, Terminal, Users } from 'lucide-react';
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
    <div className="grid min-h-screen bg-[#FFFDFD] lg:grid-cols-2">
      {/* Left Form */}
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

      {/* Right Interactive Floating 3D Workspace Preview */}
      <div className="bg-dot-grid relative hidden flex-col justify-center overflow-hidden bg-gradient-to-br from-[#FBE8ED] to-[#F4CED8] p-12 lg:flex">
        <div className="animate-blob pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-white/50 blur-3xl" />
        <div className="animate-blob pointer-events-none absolute -bottom-16 -left-16 h-72 w-72 rounded-full bg-[#B84A62]/20 blur-3xl" />

        <div className="relative mx-auto w-full max-w-md space-y-4">
          {/* Floating MCP Call Toast */}
          <div className="animate-float-reverse ml-auto w-fit rounded-2xl border border-rose-200 bg-white/95 px-4 py-2.5 shadow-[0_6px_0_0_#E6B8C4]">
            <div className="flex items-center gap-2 text-xs font-bold text-[#9F3A52]">
              <span className="h-2 w-2 animate-ping rounded-full bg-emerald-500" />
              <Terminal className="h-3.5 w-3.5" />
              <span>Claude MCP · create_event</span>
              <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] text-emerald-800">
                201 OK
              </span>
            </div>
          </div>

          {/* Main Floating Event Card */}
          <div className="animate-float-slow rounded-3xl border border-rose-200 bg-white/95 p-7 shadow-[10px_14px_0_0_#D88A9C] backdrop-blur-md">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#B84A62] px-3 py-1 text-xs font-bold text-white">
                <span className="h-2 w-2 rounded-full bg-emerald-300" />
                Live Sync Active
              </span>
              <span className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-extrabold text-[#9F3A52]">
                ₹299
              </span>
            </div>

            <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
              InnovateX 2027
            </h2>

            <div className="mt-3 space-y-1.5 text-xs text-slate-600">
              <p className="flex items-center gap-2">
                <CalendarDays className="h-3.5 w-3.5 text-[#B84A62]" />
                March 15, 2027 · 09:00 – 21:00
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#B84A62]" />
                SRM University AP
              </p>
            </div>

            <div className="mt-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-600">Registrations</span>
                <span className="text-[#9F3A52]">148 / 200 (74%)</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-rose-100">
                <div className="h-full w-[74%] rounded-full bg-gradient-to-r from-[#B84A62] to-rose-400" />
              </div>
            </div>

            <ul className="mt-5 space-y-2 border-t border-rose-100 pt-4 text-xs font-medium text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#B84A62]" />
                Instant edit &amp; PostgreSQL persistence
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#B84A62]" />
                One-click Claude.ai Custom Connector URL
              </li>
            </ul>
          </div>

          {/* Floating Registration Chip */}
          <div className="animate-float-delayed flex w-fit items-center gap-2.5 rounded-2xl border border-rose-200 bg-white/95 px-4 py-2.5 shadow-[0_6px_0_0_#E6B8C4]">
            <div className="rounded-lg bg-rose-100 p-1.5 text-[#9F3A52]">
              <Users className="h-3.5 w-3.5" />
            </div>
            <div className="text-xs">
              <p className="font-bold text-slate-800">Priya Nair registered</p>
              <p className="text-[10px] text-amber-700">Status: PAYMENT_PENDING</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
