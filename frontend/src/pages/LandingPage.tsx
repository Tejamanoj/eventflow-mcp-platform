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
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#FAF9F6]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
              <PlugZap className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">EventFlow</span>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-stone-200/60"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-teal-700"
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
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-semibold text-teal-800">
              <PlugZap className="h-3.5 w-3.5 text-teal-600" />
              Powered by Customer Claude Subscriptions via MCP · Zero AI Cost
            </div>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:leading-[1.1]">
              Event operations, executed by{' '}
              <span className="text-teal-700">natural language.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">
              Let Claude handle the thinking, drafting, and planning while EventFlow handles
              PostgreSQL persistence, schedules, live public registration pages, and attendee
              analytics.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
              >
                Launch Organizer Workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/e/buildfest-campus-2027"
                className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-stone-50"
              >
                View Live Demo Event
                <Globe className="h-4 w-4 text-teal-600" />
              </Link>
            </div>
          </div>

          {/* Live MCP Workflow Preview Card */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#111418] p-6 text-slate-200 shadow-xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-teal-400">
                  <Terminal className="h-4 w-4" />
                  Remote MCP Execution Flow
                </div>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  Streamable HTTP
                </span>
              </div>

              <div className="mt-4 space-y-4 text-xs">
                <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                  <p className="font-semibold text-slate-400">1. Organizer prompt in Claude</p>
                  <p className="mt-1.5 text-slate-100">
                    &ldquo;Create InnovateX 2027 on March 15, capacity 200, fee ₹299 at SRM
                    University AP.&rdquo;
                  </p>
                </div>

                <div className="rounded-xl border border-teal-500/30 bg-teal-500/10 p-3.5">
                  <div className="flex items-center justify-between font-mono text-[11px] text-teal-300">
                    <span>MCP Tool: create_event</span>
                    <span>201 Created</span>
                  </div>
                  <p className="mt-1.5 text-slate-200">
                    Validated via Zod schema &rarr; persisted to PostgreSQL &rarr; synced to
                    dashboard.
                  </p>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5">
                  <span className="flex items-center gap-2 text-slate-300">
                    <Database className="h-4 w-4 text-teal-400" />
                    Public URL ready
                  </span>
                  <span className="font-mono text-[11px] text-teal-300">/e/innovatex-2027</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3-Step Strip */}
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Cpu className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">1. Instruct Claude</h3>
            <p className="mt-2 text-sm text-slate-600">
              Connect your Claude account to EventFlow&apos;s remote Streamable HTTP MCP endpoint
              using a scoped token from Settings.
            </p>
          </div>
          <div className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
              <CalendarDays className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">2. EventFlow Executes</h3>
            <p className="mt-2 text-sm text-slate-600">
              Claude calls validated MCP tools (`create_event`, `create_event_session`,
              `publish_event`) that write directly to PostgreSQL.
            </p>
          </div>
          <div className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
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
      <section className="border-y border-stone-200 bg-white py-14">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Scoped Multi-Tenant Auth</h4>
              <p className="mt-1 text-xs text-slate-500">
                Organization isolation across JWT dashboard sessions and MCP Bearer tokens.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Schedule Builder</h4>
              <p className="mt-1 text-xs text-slate-500">
                Chronological multi-session timelines with speakers and agendas.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Users className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Capacity &amp; Dup Guards</h4>
              <p className="mt-1 text-xs text-slate-500">
                Automatic duplicate email blocking, deadline checks, and seat enforcement.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <PlugZap className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Official MCP SDK</h4>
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
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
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
              className={`flex flex-col justify-between rounded-2xl border p-7 ${
                tier.highlight
                  ? 'border-teal-600 bg-white shadow-lg ring-1 ring-teal-600'
                  : 'border-stone-200 bg-white shadow-sm'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-900">{tier.name}</h3>
                  {tier.highlight ? (
                    <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700">
                      Most Popular
                    </span>
                  ) : null}
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold tabular-nums text-slate-900">
                    {tier.price}
                  </span>
                  <span className="text-sm text-slate-500">{tier.period}</span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{tier.description}</p>

                <ul className="mt-6 space-y-3">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to="/register"
                className={`mt-8 block rounded-xl px-4 py-2.5 text-center text-sm font-semibold transition ${
                  tier.highlight
                    ? 'bg-teal-600 text-white hover:bg-teal-700'
                    : 'border border-stone-300 bg-stone-50 text-slate-800 hover:bg-stone-100'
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
