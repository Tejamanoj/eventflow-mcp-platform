import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Globe,
  Layers,
  MapPin,
  PlugZap,
  ShieldCheck,
  Sparkles,
  Terminal,
  Ticket,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const SIMULATOR_STEPS = [
  {
    id: 'create',
    stepLabel: '01 · Create Event',
    prompt:
      'Create a national hackathon called InnovateX 2027 on March 15, capacity 200, fee ₹299 at SRM University AP.',
    tool: 'create_event',
    latency: '42 ms',
    payload: `{
  "title": "InnovateX 2027",
  "category": "Hackathon",
  "date": "2027-03-15",
  "capacity": 200,
  "registration_fee": 299,
  "venue": "SRM University AP"
}`,
    preview: {
      title: 'InnovateX 2027',
      status: 'DRAFT',
      seats: '0 / 200 seats',
      fillPercent: 4,
      fee: '₹299',
      session: null as string | null,
      publicUrl: '/e/innovatex-2027 (pending publish)',
    },
  },
  {
    id: 'session',
    stepLabel: '02 · Add Schedule',
    prompt:
      'Add an Opening Keynote session from 09:30 to 10:30 with Dr. Kavitha Rao to InnovateX 2027.',
    tool: 'create_event_session',
    latency: '31 ms',
    payload: `{
  "event_id": "evt_innovatex_27",
  "session_title": "Opening Keynote",
  "start_time": "09:30",
  "end_time": "10:30",
  "speaker": "Dr. Kavitha Rao"
}`,
    preview: {
      title: 'InnovateX 2027',
      status: 'DRAFT',
      seats: '0 / 200 seats',
      fillPercent: 4,
      fee: '₹299',
      session: '09:30–10:30 · Opening Keynote (Dr. Kavitha Rao)',
      publicUrl: '/e/innovatex-2027 (pending publish)',
    },
  },
  {
    id: 'publish',
    stepLabel: '03 · Publish & Track',
    prompt:
      'Publish InnovateX 2027 and check current registration analytics.',
    tool: 'publish_event + get_event_analytics',
    latency: '54 ms',
    payload: `{
  "status": "PUBLISHED",
  "activeRegistrations": 148,
  "capacity": 200,
  "utilizationPercent": 74.0
}`,
    preview: {
      title: 'InnovateX 2027',
      status: 'PUBLISHED',
      seats: '148 / 200 seats filled',
      fillPercent: 74,
      fee: '₹299',
      session: '09:30–10:30 · Opening Keynote (Dr. Kavitha Rao)',
      publicUrl: 'eventflow.app/e/innovatex-2027',
    },
  },
];

const PRICING_TIERS = [
  {
    name: 'Free',
    monthly: 0,
    annual: 0,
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
    monthly: 999,
    annual: 799,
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
    monthly: 2999,
    annual: 2399,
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
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [annualBilling, setAnnualBilling] = useState(false);

  const activeStep = SIMULATOR_STEPS[activeStepIndex];

  return (
    <div className="min-h-screen bg-[#FFFDFD] text-slate-800">
      {/* Glass Top Header */}
      <header className="sticky top-0 z-30 border-b border-rose-200/70 bg-white/85 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border-b-4 border-[#8F3247] bg-gradient-to-b from-[#C5546D] to-[#B84A62] text-white shadow-sm">
              <PlugZap className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-[#9F3A52]">
                EventFlow
              </span>
              <span className="ml-2 hidden rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-[#9F3A52] sm:inline-block">
                MCP v1.0
              </span>
            </div>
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

      {/* Architectural Dot-Grid Hero */}
      <section className="bg-dot-grid relative overflow-hidden border-b border-rose-100 pb-16 pt-12 lg:pb-20 lg:pt-16">
        <div className="animate-blob pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-rose-200/40 blur-3xl" />
        <div className="animate-blob pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-[#B84A62]/15 blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/90 px-4 py-1.5 text-xs font-bold text-[#9F3A52] shadow-[0_3px_0_0_#F7DCE3] backdrop-blur-sm">
            <span className="h-2 w-2 animate-ping rounded-full bg-emerald-500" />
            Zero AI Inside App · Powered by Your Claude Subscription via MCP
          </div>

          <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl lg:leading-[1.08]">
            Claude thinks.{' '}
            <span className="bg-gradient-to-r from-[#B84A62] to-[#D46B82] bg-clip-text text-transparent">
              EventFlow executes.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Turn natural language in Claude into PostgreSQL-backed events, chronological schedules,
            public registration passes, and real-time seat analytics — with zero AI inference cost.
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
          <div className="mx-auto mt-10 max-w-4xl overflow-hidden rounded-2xl border border-rose-200/80 bg-white/90 py-2.5 shadow-sm backdrop-blur-sm">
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

          {/* Interactive Live MCP Simulator Stage */}
          <div className="card-glass mt-12 p-4 text-left sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-100 pb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#B84A62]" />
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#9F3A52]">
                  Interactive Workflow Preview — Click a step
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {SIMULATOR_STEPS.map((step, index) => (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setActiveStepIndex(index)}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all ${
                      activeStepIndex === index
                        ? 'border-b-2 border-[#8F3247] bg-[#B84A62] text-white shadow-sm'
                        : 'border border-rose-200 bg-white text-slate-600 hover:bg-rose-50'
                    }`}
                  >
                    {step.stepLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 grid items-stretch gap-6 lg:grid-cols-12">
              {/* Left: Claude Prompt + MCP JSON Payload */}
              <div className="flex flex-col justify-between rounded-2xl border border-rose-200/80 bg-[#FFF7F9] p-5 lg:col-span-6">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Customer Prompt in Claude
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                      {activeStep.latency}
                    </span>
                  </div>
                  <p className="mt-2 rounded-xl border border-rose-200/80 bg-white p-3.5 text-xs font-medium leading-relaxed text-slate-800 shadow-sm">
                    &ldquo;{activeStep.prompt}&rdquo;
                  </p>
                </div>

                <div className="mt-4">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-[#9F3A52]">
                    <Terminal className="h-3.5 w-3.5" />
                    <span>MCP Tool Executed: {activeStep.tool}</span>
                  </div>
                  <pre className="mt-2 overflow-x-auto rounded-xl border border-rose-200 bg-white p-3.5 text-[11px] leading-relaxed text-slate-700">
                    {activeStep.payload}
                  </pre>
                </div>
              </div>

              {/* Right: Live Morphing 3D Event Card Preview */}
              <div className="flex items-center justify-center rounded-2xl bg-gradient-to-br from-[#FCEEF2] to-[#F6D7DF] p-5 lg:col-span-6">
                <div
                  key={activeStep.id}
                  className="animate-enter card-3d w-full max-w-md p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-[#9F3A52] ring-1 ring-rose-200">
                      Hackathon
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        activeStep.preview.status === 'PUBLISHED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {activeStep.preview.status}
                    </span>
                  </div>

                  <div className="mt-3 flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900">
                        {activeStep.preview.title}
                      </h3>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                        <MapPin className="h-3.5 w-3.5 text-[#B84A62]" />
                        SRM University AP · 15 Mar 2027
                      </p>
                    </div>
                    <span className="rounded-xl bg-[#B84A62] px-3 py-1 text-xs font-extrabold text-white shadow-[0_2px_0_0_#8F3247]">
                      {activeStep.preview.fee}
                    </span>
                  </div>

                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-600">Seat Occupancy</span>
                      <span className="text-[#9F3A52]">{activeStep.preview.seats}</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-rose-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#B84A62] to-rose-400 transition-all duration-500"
                        style={{ width: `${activeStep.preview.fillPercent}%` }}
                      />
                    </div>
                  </div>

                  {activeStep.preview.session ? (
                    <div className="mt-4 rounded-xl border border-rose-200 bg-[#FFF7F9] px-3 py-2 text-xs font-semibold text-[#9F3A52]">
                      <Clock className="mr-1.5 inline h-3.5 w-3.5" />
                      {activeStep.preview.session}
                    </div>
                  ) : null}

                  <div className="mt-4 flex items-center justify-between border-t border-rose-100 pt-3 text-[11px] font-medium text-slate-500">
                    <span>Public Page</span>
                    <span className="font-mono font-bold text-[#9F3A52]">
                      {activeStep.preview.publicUrl}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing with Monthly / Annual Toggle */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Sustainable SaaS pricing in INR
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Customers bring their own Claude subscription — zero AI inference costs for EventFlow.
          </p>

          <div className="mt-6 inline-flex items-center gap-2 rounded-2xl border border-rose-200 bg-[#FFF7F9] p-1">
            <button
              type="button"
              onClick={() => setAnnualBilling(false)}
              className={`rounded-xl px-4 py-1.5 text-xs font-bold transition ${
                !annualBilling ? 'bg-[#B84A62] text-white shadow-sm' : 'text-slate-600'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setAnnualBilling(true)}
              className={`rounded-xl px-4 py-1.5 text-xs font-bold transition ${
                annualBilling ? 'bg-[#B84A62] text-white shadow-sm' : 'text-slate-600'
              }`}
            >
              Annual (Save 20%)
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {PRICING_TIERS.map((tier) => {
            const price = annualBilling ? tier.annual : tier.monthly;
            return (
              <div
                key={tier.name}
                className={`flex flex-col justify-between rounded-2xl border p-7 transition duration-200 hover:-translate-y-1.5 ${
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
                      ₹{price.toLocaleString('en-IN')}
                    </span>
                    <span className="text-sm text-slate-500">/month</span>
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
            );
          })}
        </div>
      </section>

      {/* Bento Capabilities Footer */}
      <section className="border-t border-rose-200/70 bg-[#FFF7F9] py-14">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
          <div className="card-3d p-5">
            <ShieldCheck className="h-6 w-6 text-[#B84A62]" />
            <h4 className="mt-3 text-sm font-extrabold text-slate-900">Scoped Multi-Tenant Auth</h4>
            <p className="mt-1 text-xs text-slate-600">
              Organization isolation across JWT dashboard sessions and SHA-256 MCP tokens.
            </p>
          </div>
          <div className="card-3d p-5">
            <Clock className="h-6 w-6 text-[#B84A62]" />
            <h4 className="mt-3 text-sm font-extrabold text-slate-900">Chronological Schedules</h4>
            <p className="mt-1 text-xs text-slate-600">
              Multi-session agendas with speakers synced directly to public pages.
            </p>
          </div>
          <div className="card-3d p-5">
            <Ticket className="h-6 w-6 text-[#B84A62]" />
            <h4 className="mt-3 text-sm font-extrabold text-slate-900">Capacity &amp; Dup Guards</h4>
            <p className="mt-1 text-xs text-slate-600">
              Duplicate email prevention, deadline locks, and transparent offline payment tracking.
            </p>
          </div>
          <div className="card-3d p-5">
            <Layers className="h-6 w-6 text-[#B84A62]" />
            <h4 className="mt-3 text-sm font-extrabold text-slate-900">Official MCP SDK</h4>
            <p className="mt-1 text-xs text-slate-600">
              Streamable HTTP transport with 9 production tools and zero embedded AI keys.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
