import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, PlugZap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../lib/api';

const registerSchema = z.object({
  name: z.string().min(2, 'Your full name is required').max(100),
  organizationName: z.string().min(2, 'Organization or college club name is required').max(120),
  email: z.string().email('Valid email address is required'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

type RegisterValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterValues) => {
    setErrorMsg(null);
    try {
      await registerUser(values);
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : 'Unable to register. Please try again.');
    }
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
            Launch your event workspace in 30 seconds.
          </h2>
          <p className="text-sm leading-relaxed text-rose-100/80">
            Built for college tech societies, hackathons, workshops, and startup communities.
          </p>
          <ul className="space-y-3 text-sm text-white">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-rose-300" />
              Free tier includes 10 events &amp; 500 seats/event
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-rose-300" />
              Connect Claude.ai or Claude Desktop in 1 click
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
            Create organizer account
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Start free with 10 events and instant remote Claude MCP integration.
          </p>

          {errorMsg ? (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {errorMsg}
            </div>
          ) : null}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700">Full Name</label>
              <input
                type="text"
                {...register('name')}
                placeholder="Aarav Sharma"
                className="mt-1 w-full rounded-xl border-2 border-rose-100 px-3.5 py-2.5 text-sm focus:border-[#800020] focus:outline-none"
              />
              {errors.name ? (
                <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>
              ) : null}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700">
                Organization / Club
              </label>
              <input
                type="text"
                {...register('organizationName')}
                placeholder="SRM Tech Society"
                className="mt-1 w-full rounded-xl border-2 border-rose-100 px-3.5 py-2.5 text-sm focus:border-[#800020] focus:outline-none"
              />
              {errors.organizationName ? (
                <p className="mt-1 text-xs text-rose-600">{errors.organizationName.message}</p>
              ) : null}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700">Email</label>
              <input
                type="email"
                {...register('email')}
                placeholder="organizer@college.edu"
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
                placeholder="Minimum 8 characters"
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
              {isSubmitting ? 'Creating workspace...' : 'Create workspace'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-[#800020] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
