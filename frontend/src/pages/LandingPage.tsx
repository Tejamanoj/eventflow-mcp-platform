import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  Globe,
  PlugZap,
  ShieldCheck,
  Terminal,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PRICING_TIERS = [
  {
    name: 'Free',
    price: '₹0',
    period: '/month',
    description: 'Ideal for student clubs and small campus meetups getting started.',
    features: [
      'Up to 10 active events',
      'Up to 500 participants per event',
      'Public registration pages',
      'Remote Claude MCP access',
    ],
    cta: 'Start Free',
    highlight: false,
  },
  {
    name: 'Pro',
    price: '₹999',
    period: '/month',
    description: 'Built for college fests, hackathons, and recurring community workshops.',
    features: [
      'Up to 50 active events',
      'Up to 5,000 participants per event',
      'Full session schedule builder',
      'Registration analytics & CSV exports',
      'Priority MCP token management',
    ],
    cta: 'Choose Pro',
    highlight: true,
  },
  {
    name: 'Business',
    price: '₹2,999',
    period: '/month',
    description: 'For universities, corporate teams, and multi-track conference organizers.',
    features: [
      'Unlimited events & up to 50,000 seats',
      'Organization-wide activity audit logs',
      'Dedicated team workspaces',
      'Custom offline payment workflows',
    ],
    cta: 'Scale with Business',
    highlight: false,
  },
];

export function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#FFF9FA] text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b-2 border-rose-100 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border-b-4 border-rose-950 bg-[#800020] text-white shadow-sm">
              <PlugZap className="h-5 w-5" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-[#800020]">EventFlow</span>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <Link
                to="/dashboard"
                className="btn-3d-maroon inline-flex items-center gap-2 px-4 py-2 text-sm font-bold"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-3.5 py-2 text-sm font-semibold text-[#800020] hover:bg-rose-50"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="btn-3d-maroon inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border-2 border-rose-200 bg-white px-4 py-1.5 text-xs font-bold text-[#800020] shadow-[0_3px_0_0_#FECDD3]">
              <PlugZap className="h-3.5 w-3.5 text-[#800020]" />
              Powered by Claude MCP · Zero AI Cost Inside App
            </div>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:leading-[1.1]">
              Plan &amp; run events just by{' '}
              <span className="text-[#800020]">talking to Claude.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">
              Let Claude handle the thinking, drafting, and planning while EventFlow handles
              PostgreSQL persistence, schedules, live public registration pages, and attendee
              analytics.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/register"
                className="btn-3d-maroon inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold"
              >
                Launch Organizer Workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/e/buildfest-campus-2027"
                className="btn-3d-white inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold"
              >
                View Live Demo Event
                <Globe className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* 3D Tilted Floating Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border-2 border-rose-950 bg-[#6B0F2B] p-6 text-white shadow-[12px_14px_0_0_#F3D5DE] transition-transform duration-300 lg:[transform:perspective(1000px)_rotateY(-6deg)_rotateX(3deg)] lg:hover:[transform:perspective(1000px)_rotateY(-2deg)_rotateX(1deg)]">
              <div className="flex items-center justify-between border-b border-white/15 pb-3.5">
                <div className="flex items-center gap-2 text-xs font-bold text-rose-100">
                  <Terminal className="h-4 w-4" />
                  Live Claude &rarr; MCP Flow
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#800020]">
                  3D Live Sync
                </span>
              </div>

              <div className="mt-4 space-y-4 text-xs">
                <div className="rounded-2xl border border-white/20 bg-white/10 p-3.5 shadow-[0_4px_0_0_rgba(0,0,0,0.2)]">
                  <p className="font-semibold text-rose-200">1. You tell Claude</p>
                  <p className="mt-1.5 font-medium text-white">
                    &ldquo;Create InnovateX 2027 on March 15, capacity 200, fee ₹299 at SRM
                    University AP.&rdquo;
                  </p>
                </div>

                <div className="rounded-2xl border-2 border-rose-200 bg-white p-3.5 text-slate-900 shadow-[0_5px_0_0_#4C0519]">
                  <div className="flex items-center justify-between font-mono text-[11px] font-bold text-[#800020]">
                    <span>create_event (MCP)</span>
                    <span className="rounded bg-emerald-100 px-2 py-0.5 text-emerald-800">
                      201 Saved
                    </span>
                  </div>
                  <p className="mt-1.5 text-slate-600">
                    Saved in PostgreSQL and synced to your EventFlow dashboard instantly.
                  </p>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-white/20 bg-[#4E091E] px-3.5 py-2.5">
                  <span className="flex items-center gap-2 font-medium text-rose-100">
                    <Database className="h-4 w-4 text-white" />
                    Public Registration URL
                  </span>
                  <span className="font-mono text-[11px] font-bold text-white">
                    /e/innovatex-2027
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3D Step Cards */}
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          <div className="card-3d p-6 hover:-translate-y-1">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border-b-4 border-rose-950 bg-[#800020] text-white">
              <Cpu className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">1. Instruct Claude</h3>
            <p className="mt-2 text-sm text-slate-600">
              Connect your Claude account to EventFlow&apos;s remote Streamable HTTP MCP endpoint
              using a scoped token from Settings.
            </p>
          </div>
          <div className="card-3d p-6 hover:-translate-y-1">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border-b-4 border-rose-950 bg-[#800020] text-white">
              <CalendarDays className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">2. EventFlow Executes</h3>
            <p className="mt-2 text-sm text-slate-600">
              Claude calls validated MCP tools (`create_event`, `create_event_session`,
              `publish_event`) that write directly to PostgreSQL.
            </p>
          </div>
          <div className="card-3d p-6 hover:-translate-y-1">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border-b-4 border-rose-950 bg-[#800020] text-white">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">3. Publish &amp; Track</h3>
            <p className="mt-2 text-sm text-slate-600">
              Edit details anytime in the SaaS dashboard, share public registration pages, and ask
              Claude for real-time capacity and attendee analytics.
            </p>
          </div>
        </div>
      </section>

      {/* Capabilities Strip */}
      <section className="border-y-2 border-rose-100 bg-white py-14">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#800020]" />
            <div>
              <h4 className="text-sm font-bold text-slate-900">Scoped Multi-Tenant Auth</h4>
              <p className="mt-1 text-xs text-slate-500">
                Organization isolation across JWT dashboard sessions and MCP Bearer tokens.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#800020]" />
            <div>
              <h4 className="text-sm font-bold text-slate-900">Schedule Builder</h4>
              <p className="mt-1 text-xs text-slate-500">
                Chronological multi-session timelines with speakers and agendas.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Users className="mt-0.5 h-5 w-5 shrink-0 text-[#800020]" />
            <div>
              <h4 className="text-sm font-bold text-slate-900">Capacity &amp; Dup Guards</h4>
              <p className="mt-1 text-xs text-slate-500">
                Automatic duplicate email blocking, deadline checks, and seat enforcement.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <PlugZap className="mt-0.5 h-5 w-5 shrink-0 text-[#800020]" />
            <div>
              <h4 className="text-sm font-bold text-slate-900">Official MCP SDK</h4>
              <p className="mt-1 text-xs text-slate-500">
                Streamable HTTP transport with 9 production tools and zero embedded AI cost.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Simple, sustainable SaaS pricing
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Customers bring their own Claude subscription — keeping EventFlow infrastructure lean
            and margins healthy.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`flex flex-col justify-between rounded-2xl border-2 p-7 transition hover:-translate-y-1 ${
                tier.highlight
                  ? 'border-[#800020] bg-white shadow-[0_10px_0_0_#800020]'
                  : 'border-rose-100 bg-white shadow-[0_6px_0_0_#F3D5DE]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-extrabold text-slate-900">{tier.name}</h3>
                  {tier.highlight ? (
                    <span className="rounded-full bg-[#800020] px-3 py-0.5 text-xs font-bold text-white">
                      Most Popular
                    </span>
                  ) : null}
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold tabular-nums text-[#800020]">
                    {tier.price}
                  </span>
                  <span className="text-sm text-slate-500">{tier.period}</span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{tier.description}</p>

                <ul className="mt-6 space-y-3">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#800020]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to="/register"
                className={`mt-8 block px-4 py-2.5 text-center text-sm font-bold ${
                  tier.highlight ? 'btn-3d-maroon' : 'btn-3d-white'
                }`}
              >
                {tier.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
