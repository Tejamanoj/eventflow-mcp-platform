import { useCallback, useEffect, useState } from 'react';
import { BarChart3, IndianRupee, Percent, Users } from 'lucide-react';
import { apiRequest, ApiError } from '../../lib/api';
import { formatInr } from '../../lib/format';
import { useLiveSync } from '../../lib/useLiveSync';
import { DashboardOverview, EventAnalytics } from '../../types';
import { StatCard } from '../../components/ui/StatCard';

export function AnalyticsPage() {
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [eventAnalytics, setEventAnalytics] = useState<EventAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async (silent = false) => {
    try {
      const res = await apiRequest<DashboardOverview>('/api/analytics/overview');
      setOverview(res);
      setSelectedEventId((prev) => prev || res.eventPerformance[0]?.id || '');
      setError(null);
    } catch (err) {
      if (!silent) {
        setError(err instanceof ApiError ? err.message : 'Failed to load analytics.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview(false);
  }, [loadOverview]);

  useLiveSync(
    useCallback(() => loadOverview(true), [loadOverview]),
    5000,
  );

  useEffect(() => {
    if (!selectedEventId) return;
    (async () => {
      try {
        const detail = await apiRequest<EventAnalytics>(
          `/api/analytics/events/${selectedEventId}`,
        );
        setEventAnalytics(detail);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Failed to load event analytics.');
      }
    })();
  }, [selectedEventId]);

  if (loading) {
    return <div className="h-64 animate-pulse rounded-xl bg-slate-200" />;
  }

  if (error || !overview) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error || 'Analytics unavailable.'}
      </div>
    );
  }

  const totalPendingInr = overview.eventPerformance.reduce((sum, e) => sum + e.pendingFeeInr, 0);
  const totalVerifiedInr = overview.eventPerformance.reduce((sum, e) => sum + e.verifiedFeeInr, 0);
  const totalTrackedRegs =
    overview.stats.confirmedRegistrations +
    overview.stats.paymentPendingRegistrations +
    overview.stats.cancelledRegistrations;
  const confirmedPct =
    totalTrackedRegs > 0
      ? Math.round((overview.stats.confirmedRegistrations / totalTrackedRegs) * 100)
      : 0;
  const pendingPct =
    totalTrackedRegs > 0
      ? Math.round((overview.stats.paymentPendingRegistrations / totalTrackedRegs) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Analytics</h1>
        <p className="mt-1 text-sm text-slate-500">
          Capacity utilization, registration trends, and offline payment tracking from PostgreSQL.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Active Registrations"
          value={overview.stats.totalRegistrations}
          subtext={`${overview.stats.cancelledRegistrations} cancelled`}
          icon={Users}
          accent="indigo"
        />
        <StatCard
          label="Overall Capacity Fill"
          value={`${overview.stats.overallUtilizationPercent}%`}
          subtext={`${overview.stats.totalCapacity} total seats across events`}
          icon={Percent}
          accent="violet"
        />
        <StatCard
          label="Offline Verified Fees"
          value={formatInr(totalVerifiedInr)}
          subtext="Confirmed paid entries"
          icon={IndianRupee}
          accent="emerald"
        />
        <StatCard
          label="Offline Payment Pending"
          value={formatInr(totalPendingInr)}
          subtext={`${overview.stats.paymentPendingRegistrations} attendees pending`}
          icon={BarChart3}
          accent="amber"
        />
      </div>

      {/* Per-event bar comparison + Donut Breakdown */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-3d p-6 lg:col-span-2">
          <h2 className="text-base font-bold text-slate-900">Utilization by Event</h2>
          {overview.eventPerformance.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">Create an event to inspect utilization.</p>
          ) : (
            <div className="mt-5 space-y-4">
              {overview.eventPerformance.map((ev) => (
                <div key={ev.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-slate-800">{ev.title}</span>
                    <span className="text-xs font-medium text-slate-600">
                      {ev.activeRegistrations} / {ev.capacity} ({ev.utilizationPercent}%)
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-rose-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#B84A62] to-rose-400 transition-all duration-500"
                      style={{ width: `${Math.min(100, ev.utilizationPercent)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-3d flex flex-col items-center justify-center p-6 text-center">
          <h2 className="text-base font-bold text-slate-900">Registration Mix</h2>
          <p className="mt-1 text-xs text-slate-500">Confirmed vs Payment Pending</p>
          <div className="relative mt-5 flex h-32 w-32 items-center justify-center">
            <svg className="h-32 w-32 -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#F1F5F9" strokeWidth="4" />
              <circle
                cx="18"
                cy="18"
                r="15.9155"
                fill="none"
                stroke="#F59E0B"
                strokeWidth="4"
                strokeDasharray={`${confirmedPct + pendingPct}, 100`}
              />
              <circle
                cx="18"
                cy="18"
                r="15.9155"
                fill="none"
                stroke="#10B981"
                strokeWidth="4"
                strokeDasharray={`${confirmedPct}, 100`}
              />
            </svg>
            <div className="absolute">
              <p className="text-xl font-extrabold tabular-nums text-slate-900">
                {totalTrackedRegs}
              </p>
              <p className="text-[10px] font-semibold uppercase text-slate-400">Total</p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap justify-center gap-4 text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-emerald-700">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              Confirmed ({confirmedPct}%)
            </span>
            <span className="flex items-center gap-1.5 text-amber-700">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
              Pending ({pendingPct}%)
            </span>
          </div>
        </div>
      </div>

      {/* Single-event drilldown */}
      {overview.eventPerformance.length > 0 ? (
        <div className="card-3d p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Event Drilldown</h2>
              <p className="text-xs text-slate-500">
                Matches the exact payload returned by Claude&apos;s `get_event_analytics` tool.
              </p>
            </div>
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800"
            >
              {overview.eventPerformance.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title}
                </option>
              ))}
            </select>
          </div>

          {eventAnalytics ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">Confirmed</p>
                <p className="mt-1 text-xl font-bold text-emerald-700">
                  {eventAnalytics.confirmedRegistrations}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">Payment Pending</p>
                <p className="mt-1 text-xl font-bold text-amber-700">
                  {eventAnalytics.paymentPendingRegistrations}
                </p>
              </div>
              <div className="rounded-xl bg-rose-50/70 p-4">
                <p className="text-xs font-medium text-slate-500">Remaining Seats</p>
                <p className="mt-1 text-xl font-extrabold text-[#9F3A52]">
                  {eventAnalytics.remainingSeats}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">Sessions Scheduled</p>
                <p className="mt-1 text-xl font-bold text-slate-900">
                  {eventAnalytics.sessionsCount}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
