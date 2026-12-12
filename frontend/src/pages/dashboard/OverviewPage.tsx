import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  FileEdit,
  PlugZap,
  Users,
} from 'lucide-react';
import { apiRequest, ApiError } from '../../lib/api';
import { formatDate, formatDateTime, formatInr } from '../../lib/format';
import { DashboardOverview } from '../../types';
import { StatCard } from '../../components/ui/StatCard';
import { ActivitySourceBadge, EventStatusBadge } from '../../components/events/StatusBadge';

export function OverviewPage() {
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiRequest<DashboardOverview>('/api/analytics/overview');
        if (active) setData(res);
      } catch (err) {
        if (active) {
          setError(err instanceof ApiError ? err.message : 'Failed to load dashboard overview.');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-slate-200" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error || 'Unable to load dashboard statistics.'}
      </div>
    );
  }

  const { stats, upcomingEvents, eventPerformance, recentActivity } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Overview</h1>
          <p className="mt-1 text-sm text-slate-500">
            Live database metrics across your events, registrations, and Claude MCP operations.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard/settings"
            className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
          >
            <PlugZap className="h-4 w-4" />
            Connect Claude MCP
          </Link>
          <Link
            to="/dashboard/events"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            Manage Events
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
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

      {/* Registration Breakdown + Performance */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Event Performance &amp; Capacity</h2>
            <Link
              to="/dashboard/analytics"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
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
                      className="truncate font-semibold text-slate-800 hover:text-indigo-600"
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
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all"
                      style={{ width: `${Math.min(100, item.utilizationPercent)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">Registration Status</h2>
          <p className="mt-1 text-xs text-slate-500">Real-time database distribution</p>

          <div className="mt-5 space-y-3">
            <div className="flex items-center justify-between rounded-lg bg-emerald-50/70 px-3.5 py-2.5">
              <span className="text-sm font-medium text-emerald-900">Confirmed</span>
              <span className="text-sm font-bold text-emerald-700">
                {stats.confirmedRegistrations}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-amber-50/70 px-3.5 py-2.5">
              <span className="text-sm font-medium text-amber-900">Payment Pending</span>
              <span className="text-sm font-bold text-amber-700">
                {stats.paymentPendingRegistrations}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-slate-100 px-3.5 py-2.5">
              <span className="text-sm font-medium text-slate-700">Cancelled</span>
              <span className="text-sm font-bold text-slate-600">
                {stats.cancelledRegistrations}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Events & Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Upcoming Events</h2>
            <Link
              to="/dashboard/events"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View All
            </Link>
          </div>

          {upcomingEvents.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">No upcoming events scheduled.</p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {upcomingEvents.map((ev) => (
                <div key={ev.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link
                      to={`/dashboard/events/${ev.id}`}
                      className="block truncate text-sm font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {ev.title}
                    </Link>
                    <p className="truncate text-xs text-slate-500">
                      {formatDate(ev.eventDate)} · {ev.venue}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <EventStatusBadge status={ev.status} />
                    <p className="mt-1 text-xs font-medium text-slate-500">
                      {formatInr(ev.registrationFeeInr)} · {ev.activeRegistrations}/{ev.capacity}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">Recent Activity</h2>
          </div>

          {recentActivity.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">No recent activity logged yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {recentActivity.slice(0, 7).map((log) => (
                <div key={log.id} className="py-3">
                  <div className="flex items-center justify-between gap-2">
                    <ActivitySourceBadge source={log.source} />
                    <span className="text-[11px] text-slate-400">
                      {formatDateTime(log.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-700">{log.summary}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
