import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, PlugZap, Sparkles, Terminal } from 'lucide-react';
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
                className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm focus:border-[#B84A62] focus:outline-none focus:ring-2 focus:ring-[#B84A62]/20"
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
                className="mt-1 w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm focus:border-[#B84A62] focus:outline-none focus:ring-2 focus:ring-[#B84A62]/20"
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
                placeholder="Minimum 8 characters"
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
              {isSubmitting ? 'Creating workspace...' : 'Create workspace'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-[#9F3A52] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>

      {/* Right Floating 3D Workspace Preview */}
      <div className="bg-dot-grid relative hidden flex-col justify-center overflow-hidden bg-gradient-to-br from-[#FBE8ED] to-[#F4CED8] p-12 lg:flex">
        <div className="animate-blob pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-white/50 blur-3xl" />
        <div className="relative mx-auto max-w-md space-y-5">
          <div className="animate-float-reverse ml-auto w-fit rounded-2xl border border-rose-200 bg-white/95 px-4 py-2 text-xs font-bold text-[#9F3A52] shadow-[0_6px_0_0_#E6B8C4]">
            <Sparkles className="mr-1.5 inline h-3.5 w-3.5" />
            9 MCP Tools Included Free
          </div>

          <div className="animate-float-slow space-y-6 rounded-3xl border border-rose-200 bg-white/95 p-8 shadow-[10px_14px_0_0_#D88A9C]">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#B84A62] px-3 py-1 text-xs font-bold text-white">
              <span className="h-2 w-2 animate-ping rounded-full bg-emerald-300" />
              Free Forever Starter
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Launch your event workspace in 30 seconds.
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Built for college tech societies, hackathons, workshops, and startup communities.
            </p>
            <ul className="space-y-3 text-sm font-medium text-slate-700">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#B84A62]" />
                Free tier includes 10 events &amp; 500 seats/event
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#B84A62]" />
                Connect Claude.ai or Claude Desktop in 1 click
              </li>
              <li className="flex items-center gap-2.5">
                <Terminal className="h-4 w-4 text-[#B84A62]" />
                Streamable HTTP remote MCP endpoint ready
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
