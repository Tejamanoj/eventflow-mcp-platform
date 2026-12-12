import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  Check,
  Copy,
  FileEdit,
  MapPin,
  PlugZap,
  RefreshCw,
  Sparkles,
  Users,
} from 'lucide-react';
import { apiRequest, ApiError } from '../../lib/api';
import { formatDate, formatDateTime, formatInr } from '../../lib/format';
import { useLiveSync } from '../../lib/useLiveSync';
import { DashboardOverview } from '../../types';
import { StatCard } from '../../components/ui/StatCard';
import { ActivitySourceBadge, EventStatusBadge } from '../../components/events/StatusBadge';

const CLAUDE_PLAYBOOK = [
  {
    id: 'create',
    label: 'Create Hackathon',
    tool: 'create_event',
    prompt:
      'Create a national-level hackathon called InnovateX 2027 on March 15, 2027 from 09:00 to 21:00, registration deadline March 10, 2027, capacity 200, fee 299 INR, at SRM University AP.',
  },
  {
    id: 'schedule',
    label: 'Add Agenda Session',
    tool: 'create_event_session',
    prompt:
      'Add an Opening Keynote session to InnovateX 2027 from 09:30 to 10:30 with speaker Dr. Kavitha Rao.',
  },
  {
    id: 'publish',
    label: 'Publish Event Live',
    tool: 'publish_event',
    prompt: 'Publish InnovateX 2027 in EventFlow and share the public registration link.',
  },
  {
    id: 'analytics',
    label: 'Check Capacity & Stats',
    tool: 'get_event_analytics',
    prompt: 'Check the latest details, registrations, and capacity analytics for InnovateX 2027.',
  },
];

export function OverviewPage() {
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState<string | null>(null);

  const fetchOverview = useCallback(async (silent = false) => {
    if (silent) setSyncing(true);
    try {
      const res = await apiRequest<DashboardOverview>('/api/analytics/overview');
      setData(res);
      setLastSyncedAt(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setError(null);
    } catch (err) {
      if (!silent) {
        setError(err instanceof ApiError ? err.message : 'Failed to load dashboard overview.');
      }
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    void fetchOverview(false);
  }, [fetchOverview]);

  useLiveSync(
    useCallback(() => fetchOverview(true), [fetchOverview]),
    5000,
  );

  const handleCopyPrompt = async (id: string, prompt: string) => {
    await navigator.clipboard.writeText(prompt);
    setCopiedPrompt(id);
    setTimeout(() => setCopiedPrompt(null), 1800);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-24 animate-pulse rounded-2xl bg-rose-100/70" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-rose-100/60" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error || 'Unable to load dashboard statistics.'}
      </div>
    );
  }

  const { stats, upcomingEvents, eventPerformance, recentActivity } = data;

  return (
    <div className="space-y-6">
      {/* Designer Hero Strip */}
      <div className="card-3d relative overflow-hidden bg-gradient-to-r from-[#FFF5F7] via-white to-[#FFF7F9] p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#B84A62]/10 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white px-3 py-1 text-[11px] font-bold text-[#9F3A52]">
              <span className="h-2 w-2 animate-ping rounded-full bg-emerald-500" />
              Live PostgreSQL Sync {lastSyncedAt ? `· Updated ${lastSyncedAt}` : ''}
            </div>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900">
              Overview
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Real-time command center — updates automatically whenever Claude executes MCP tools.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void fetchOverview(true)}
              className="btn-3d-white inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
              Sync Now
            </button>
            <Link
              to="/dashboard/settings"
              className="btn-3d-white inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold"
            >
              <PlugZap className="h-4 w-4 text-[#B84A62]" />
              Connect Claude MCP
            </Link>
            <Link
              to="/dashboard/events"
              className="btn-3d-maroon inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold"
            >
              Manage Events
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Events"
          value={stats.totalEvents}
          subtext={`${stats.publishedEvents} published · ${stats.draftEvents} drafts`}
          icon={CalendarDays}
          accent="indigo"
        />
        <StatCard
          label="Published Events"
          value={stats.publishedEvents}
          subtext="Live public registration pages"
          icon={CalendarCheck}
          accent="emerald"
        />
        <StatCard
          label="Draft Events"
          value={stats.draftEvents}
          subtext="Ready for review & publishing"
          icon={FileEdit}
          accent="amber"
        />
        <StatCard
          label="Total Registrations"
          value={stats.totalRegistrations}
          subtext={`${stats.overallUtilizationPercent}% of ${stats.totalCapacity} total seats`}
          icon={Users}
          accent="violet"
        />
      </div>

      {/* Claude MCP Prompt Playbook */}
      <div className="card-3d bg-gradient-to-r from-white via-[#FFF7F9] to-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-[#B84A62] p-2 text-white shadow-[0_3px_0_0_#8F3247]">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                Claude MCP Prompt Playbook (Zero AI Inside App)
              </h2>
              <p className="text-xs text-slate-500">
                Copy any prompt below and paste it into your connected Claude chat — changes appear
                here automatically.
              </p>
            </div>
          </div>
          <Link
            to="/dashboard/settings"
            className="text-xs font-bold text-[#9F3A52] hover:underline"
          >
            MCP Setup &amp; Token &rarr;
          </Link>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CLAUDE_PLAYBOOK.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-rose-200/80 bg-white p-3.5 shadow-[0_3px_0_0_#F7DCE3] transition hover:-translate-y-0.5"
            >
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-extrabold text-slate-900">{item.label}</span>
                  <code className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-[#9F3A52]">
                    {item.tool}
                  </code>
                </div>
                <p className="mt-1.5 line-clamp-2 text-[11px] text-slate-600">{item.prompt}</p>
              </div>
              <button
                type="button"
                onClick={() => handleCopyPrompt(item.id, item.prompt)}
                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-[#FFF7F9] px-2.5 py-1.5 text-[11px] font-bold text-[#9F3A52] hover:bg-rose-100"
              >
                {copiedPrompt === item.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied Prompt!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy for Claude
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity Timeline & Upcoming Event Tickets */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-3d p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#B84A62]" />
              <h2 className="text-base font-extrabold text-slate-900">Recent Activity Feed</h2>
            </div>
            <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-[#9F3A52]">
              MCP + Dashboard
            </span>
          </div>

          {recentActivity.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">No recent activity logged yet.</p>
          ) : (
            <div className="relative mt-5 space-y-4 before:absolute before:bottom-2 before:left-2.5 before:top-2 before:w-0.5 before:bg-rose-100">
              {recentActivity.slice(0, 6).map((log) => (
                <div key={log.id} className="relative pl-8">
                  <span
                    className={`absolute left-1 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-white shadow-sm ${
                      log.source === 'MCP'
                        ? 'bg-[#B84A62]'
                        : log.source === 'PUBLIC'
                          ? 'bg-amber-400'
                          : 'bg-slate-400'
                    }`}
                  />
                  <div className="rounded-xl border border-rose-100 bg-[#FFFDFD] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <ActivitySourceBadge source={log.source} />
                      <span className="text-[11px] text-slate-400">
                        {formatDateTime(log.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-medium text-slate-700">{log.summary}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-3d p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">Upcoming Event Passes</h2>
            <Link
              to="/dashboard/events"
              className="text-xs font-bold text-[#B84A62] hover:underline"
            >
              View All
            </Link>
          </div>

          {upcomingEvents.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">No upcoming events scheduled.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {upcomingEvents.map((ev) => {
                const dateObj = new Date(ev.eventDate);
                const month = dateObj.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
                const day = dateObj.getUTCDate();
                return (
                  <Link
                    key={ev.id}
                    to={`/dashboard/events/${ev.id}`}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-rose-100 bg-[#FFF7F9] p-3.5 transition hover:-translate-y-0.5 hover:border-rose-300"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border-b-2 border-[#8F3247] bg-[#B84A62] text-white">
                        <span className="text-[10px] font-bold uppercase leading-none">
                          {month}
                        </span>
                        <span className="mt-0.5 text-base font-extrabold leading-none">{day}</span>
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">{ev.title}</p>
                        <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-500">
                          <MapPin className="h-3 w-3 text-[#B84A62]" />
                          {ev.venue} · {formatDate(ev.eventDate)}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <EventStatusBadge status={ev.status} />
                      <p className="mt-1 text-xs font-bold text-[#9F3A52]">
                        {formatInr(ev.registrationFeeInr)} · {ev.activeRegistrations}/{ev.capacity}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Seat Gauge + Event Performance */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-3d p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Seat &amp; Status Gauge</h2>
              <p className="mt-0.5 text-xs text-slate-500">Live PostgreSQL utilization</p>
            </div>
            <div className="relative flex h-16 w-16 items-center justify-center">
              <svg className="h-16 w-16 -rotate-90" viewBox="0 0 36 36">
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#FCE7EC"
                  strokeWidth="3.5"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#B84A62"
                  strokeWidth="3.5"
                  strokeDasharray={`${Math.min(100, stats.overallUtilizationPercent)}, 100`}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-xs font-extrabold tabular-nums text-[#9F3A52]">
                {Math.round(stats.overallUtilizationPercent)}%
              </span>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <div className="flex items-center justify-between rounded-xl bg-emerald-50/80 px-3.5 py-2.5">
              <span className="text-sm font-medium text-emerald-900">Confirmed</span>
              <span className="text-sm font-bold tabular-nums text-emerald-700">
                {stats.confirmedRegistrations}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-amber-50/80 px-3.5 py-2.5">
              <span className="text-sm font-medium text-amber-900">Payment Pending</span>
              <span className="text-sm font-bold tabular-nums text-amber-700">
                {stats.paymentPendingRegistrations}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-rose-50/70 px-3.5 py-2.5">
              <span className="text-sm font-medium text-slate-700">Cancelled</span>
              <span className="text-sm font-bold tabular-nums text-slate-600">
                {stats.cancelledRegistrations}
              </span>
            </div>
          </div>
        </div>

        <div className="card-3d p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">
              Event Performance &amp; Capacity
            </h2>
            <Link
              to="/dashboard/analytics"
              className="text-xs font-bold text-[#B84A62] hover:underline"
            >
              Full Analytics
            </Link>
          </div>

          {eventPerformance.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">
              No events yet. Create an event in the dashboard or ask Claude via MCP.
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {eventPerformance.slice(0, 5).map((item) => (
                <div key={item.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <Link
                      to={`/dashboard/events/${item.id}`}
                      className="truncate font-semibold text-slate-800 hover:text-[#B84A62]"
                    >
                      {item.title}
                    </Link>
                    <div className="flex shrink-0 items-center gap-2">
                      <EventStatusBadge status={item.status} />
                      <span className="text-xs font-medium text-slate-600">
                        {item.activeRegistrations}/{item.capacity} ({item.utilizationPercent}%)
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-rose-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#B84A62] to-rose-400 transition-all duration-500"
                      style={{ width: `${Math.min(100, item.utilizationPercent)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
