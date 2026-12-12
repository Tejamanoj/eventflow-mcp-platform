import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Cpu,
  Globe,
  PlugZap,
  ShieldCheck,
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
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <PlugZap className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight">EventFlow</span>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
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
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700">
            <PlugZap className="h-3.5 w-3.5" />
            Powered by Customer Claude Subscriptions via MCP — Zero AI Inference Cost
          </div>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Manage your entire event operation through natural language.
          </h1>
          <p className="mt-5 text-lg text-slate-600">
            Let Claude handle the thinking, drafting, and planning while EventFlow handles database
            persistence, schedules, live public registration pages, and attendee analytics.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              Launch Organizer Workspace
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/e/buildfest-campus-2027"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              View Live Demo Event Page
              <Globe className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* How Claude + EventFlow works */}
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Cpu className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">1. Instruct Claude</h3>
            <p className="mt-2 text-sm text-slate-600">
              Connect your Claude account to EventFlow&apos;s remote Streamable HTTP MCP endpoint
              using a scoped token from Settings.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
              <CalendarDays className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">2. EventFlow Executes</h3>
            <p className="mt-2 text-sm text-slate-600">
              Claude calls validated MCP tools (`create_event`, `create_event_session`,
              `publish_event`) that write directly to PostgreSQL.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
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
      <section className="border-y border-slate-200 bg-white py-14">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Scoped Multi-Tenant Auth</h4>
              <p className="mt-1 text-xs text-slate-500">
                Organization isolation across JWT dashboard sessions and MCP Bearer tokens.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Schedule Builder</h4>
              <p className="mt-1 text-xs text-slate-500">
                Chronological multi-session timelines with speakers and agendas.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Users className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Capacity &amp; Dup Guards</h4>
              <p className="mt-1 text-xs text-slate-500">
                Automatic duplicate email blocking, deadline checks, and seat enforcement.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <PlugZap className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Official MCP SDK</h4>
              <p className="mt-1 text-xs text-slate-500">
                Streamable HTTP transport with 9+ production tools and zero embedded AI cost.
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
                  ? 'border-indigo-600 bg-white shadow-lg ring-1 ring-indigo-600'
                  : 'border-slate-200 bg-white shadow-sm'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-900">{tier.name}</h3>
                  {tier.highlight ? (
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                      Most Popular
                    </span>
                  ) : null}
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-slate-900">{tier.price}</span>
                  <span className="text-sm text-slate-500">{tier.period}</span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{tier.description}</p>

                <ul className="mt-6 space-y-3">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-600" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to="/register"
                className={`mt-8 block rounded-xl px-4 py-2.5 text-center text-sm font-semibold transition ${
                  tier.highlight
                    ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                    : 'border border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100'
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
