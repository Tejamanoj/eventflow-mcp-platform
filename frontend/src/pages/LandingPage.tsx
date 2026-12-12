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
    <div className="min-h-screen bg-gradient-to-b from-[#FFF5F7] via-white to-[#FFF9FA] text-slate-800">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-rose-200/70 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border-b-4 border-[#8F3247] bg-[#B84A62] text-white shadow-sm">
              <PlugZap className="h-5 w-5" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-[#9F3A52]">EventFlow</span>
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
                  className="rounded-xl px-3.5 py-2 text-sm font-semibold text-[#9F3A52] hover:bg-rose-50"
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

      {/* Centered Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-14 text-center sm:px-6 lg:px-8 lg:pt-20">
        <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white px-4 py-1.5 text-xs font-bold text-[#9F3A52] shadow-[0_3px_0_0_#F7DCE3]">
          <PlugZap className="h-3.5 w-3.5 text-[#B84A62]" />
          Claude Runs the Thinking · EventFlow Executes in PostgreSQL
        </div>

        <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:leading-[1.12]">
          Run your entire event just by{' '}
          <span className="text-[#B84A62]">chatting with Claude.</span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
          No forms to wrestle with. Connect your own Claude subscription over MCP to create events,
          schedules, public registration pages, and live analytics in seconds.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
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

        {/* Moving MCP Tools Marquee */}
        <div className="mx-auto mt-10 max-w-4xl overflow-hidden rounded-2xl border border-rose-200/80 bg-white/80 py-2.5 shadow-sm">
          <div className="animate-marquee items-center gap-4 px-4">
            {[
              'create_event',
              'get_events',
              'get_event_details',
              'update_event',
              'publish_event',
              'delete_event',
              'create_event_session',
              'get_event_registrations',
              'get_event_analytics',
              'create_event',
              'get_events',
              'get_event_details',
              'update_event',
              'publish_event',
              'delete_event',
              'create_event_session',
              'get_event_registrations',
              'get_event_analytics',
            ].map((tool, idx) => (
              <span
                key={`${tool}-${idx}`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-rose-200 bg-[#FFF7F9] px-3 py-1 font-mono text-[11px] font-bold text-[#9F3A52]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#B84A62]" />
                {tool}
              </span>
            ))}
          </div>
        </div>

        {/* Wide 3D Staggered Workflow Deck */}
        <div className="mt-12 grid gap-6 text-left md:grid-cols-3">
          <div className="card-3d animate-float-slow p-6 md:-rotate-1 md:hover:rotate-0">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-[#9F3A52]">
                <Cpu className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-[#9F3A52]">
                Step 1
              </span>
            </div>
            <h3 className="mt-4 text-base font-extrabold text-slate-900">Tell Claude</h3>
            <p className="mt-2 rounded-xl border border-rose-100 bg-[#FFF7F9] p-3 text-xs font-medium text-slate-700">
              &ldquo;Create InnovateX 2027 on March 15, 200 seats, ₹299 fee at SRM University
              AP.&rdquo;
            </p>
          </div>

          <div className="card-3d animate-float-delayed border-[#D87A8E] bg-gradient-to-b from-white to-[#FFF7F9] p-6 md:-translate-y-3">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border-b-4 border-[#8F3247] bg-[#B84A62] text-white">
                <Terminal className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-[#B84A62] px-2.5 py-0.5 text-[11px] font-bold text-white">
                Step 2 · MCP
              </span>
            </div>
            <h3 className="mt-4 text-base font-extrabold text-slate-900">EventFlow Saves</h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Claude calls <code className="font-bold text-[#9F3A52]">create_event</code> over
              Streamable HTTP. Zod validates inputs and saves directly to PostgreSQL.
            </p>
          </div>

          <div className="card-3d animate-float-slow p-6 md:rotate-1 md:hover:rotate-0">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <Database className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                Step 3 · Live
              </span>
            </div>
            <h3 className="mt-4 text-base font-extrabold text-slate-900">Publish &amp; Edit</h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Edit details anytime in your Light Maroon &amp; White dashboard, publish your{' '}
              <code className="font-bold text-[#9F3A52]">/e/slug</code> page, and track attendees.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Simple, sustainable SaaS pricing
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Customers bring their own Claude subscription — zero AI inference costs for EventFlow.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`flex flex-col justify-between rounded-2xl border p-7 transition hover:-translate-y-1 ${
                tier.highlight
                  ? 'border-2 border-[#B84A62] bg-white shadow-[0_10px_0_0_#B84A62]'
                  : 'card-3d'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-extrabold text-slate-900">{tier.name}</h3>
                  {tier.highlight ? (
                    <span className="rounded-full bg-[#B84A62] px-3 py-0.5 text-xs font-bold text-white">
                      Most Popular
                    </span>
                  ) : null}
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold tabular-nums text-[#9F3A52]">
                    {tier.price}
                  </span>
                  <span className="text-sm text-slate-500">{tier.period}</span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{tier.description}</p>

                <ul className="mt-6 space-y-3">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#B84A62]" />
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

      {/* Capabilities Strip at Bottom */}
      <section className="border-t border-rose-200/70 bg-white py-12">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#B84A62]" />
            <div>
              <h4 className="text-sm font-bold text-slate-900">Scoped Multi-Tenant Auth</h4>
              <p className="mt-1 text-xs text-slate-500">
                Organization isolation across JWT dashboard sessions and MCP Bearer tokens.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#B84A62]" />
            <div>
              <h4 className="text-sm font-bold text-slate-900">Schedule Builder</h4>
              <p className="mt-1 text-xs text-slate-500">
                Chronological multi-session timelines with speakers and agendas.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Users className="mt-0.5 h-5 w-5 shrink-0 text-[#B84A62]" />
            <div>
              <h4 className="text-sm font-bold text-slate-900">Capacity &amp; Dup Guards</h4>
              <p className="mt-1 text-xs text-slate-500">
                Automatic duplicate email blocking, deadline checks, and seat enforcement.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-[#B84A62]" />
            <div>
              <h4 className="text-sm font-bold text-slate-900">Official MCP SDK</h4>
              <p className="mt-1 text-xs text-slate-500">
                Streamable HTTP transport with 9 production tools and zero embedded AI cost.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
