import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Download, RefreshCw, Search, Users, XCircle } from 'lucide-react';
import { apiRequest, ApiError } from '../../lib/api';
import { formatDateTime } from '../../lib/format';
import { useLiveSync } from '../../lib/useLiveSync';
import { EventItem, RegistrationItem, RegistrationStatus } from '../../types';
import { RegistrationStatusBadge } from '../../components/events/StatusBadge';
import { EmptyState } from '../../components/ui/EmptyState';

export function RegistrationsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [registrations, setRegistrations] = useState<RegistrationItem[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiRequest<EventItem[]>('/api/events').then(setEvents).catch(() => {});
  }, []);

  const loadRegistrations = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      else setSyncing(true);
      try {
        const params = new URLSearchParams();
        if (selectedEventId) params.set('eventId', selectedEventId);
        if (statusFilter !== 'ALL') params.set('status', statusFilter);
        if (search.trim()) params.set('search', search.trim());
        const query = params.toString() ? `?${params.toString()}` : '';
        const data = await apiRequest<RegistrationItem[]>(`/api/registrations${query}`);
        setRegistrations(data);
        setError(null);
      } catch (err) {
        if (!silent) {
          setError(err instanceof ApiError ? err.message : 'Failed to load registrations.');
        }
      } finally {
        setLoading(false);
        setSyncing(false);
      }
    },
    [selectedEventId, statusFilter, search],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadRegistrations(false);
    }, 150);
    return () => clearTimeout(timer);
  }, [loadRegistrations]);

  useLiveSync(
    useCallback(() => loadRegistrations(true), [loadRegistrations]),
    5000,
  );

  const handleStatusUpdate = async (registrationId: string, status: RegistrationStatus) => {
    try {
      await apiRequest(`/api/registrations/${registrationId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      await loadRegistrations(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update registration status.');
    }
  };

  const exportCsv = () => {
    const headers = ['Participant Name', 'Email', 'Phone', 'Affiliation', 'Event', 'Status', 'Registered At'];
    const rows = registrations.map((r) => [
      r.participantName,
      r.participantEmail,
      r.participantPhone ?? '',
      r.affiliation ?? '',
      r.event?.title ?? '',
      r.status,
      r.registeredAt,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'eventflow-registrations.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const confirmedCount = registrations.filter((r) => r.status === 'CONFIRMED').length;
  const pendingCount = registrations.filter((r) => r.status === 'PAYMENT_PENDING').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Registrations</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track attendees, verify offline payments, or cancel registrations — auto-syncing live.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadRegistrations(true)}
            className="btn-3d-white inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={exportCsv}
            disabled={registrations.length === 0}
            className="btn-3d-maroon inline-flex items-center gap-2 px-4 py-2 text-xs font-bold disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Mini Summary Chips */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="card-3d flex items-center justify-between px-4 py-3">
          <span className="text-xs font-bold uppercase text-slate-500">Matching Attendees</span>
          <span className="text-lg font-extrabold tabular-nums text-[#9F3A52]">
            {registrations.length}
          </span>
        </div>
        <div className="card-3d flex items-center justify-between px-4 py-3">
          <span className="text-xs font-bold uppercase text-slate-500">Confirmed</span>
          <span className="text-lg font-extrabold tabular-nums text-emerald-600">
            {confirmedCount}
          </span>
        </div>
        <div className="card-3d flex items-center justify-between px-4 py-3">
          <span className="text-xs font-bold uppercase text-slate-500">Payment Pending</span>
          <span className="text-lg font-extrabold tabular-nums text-amber-600">
            {pendingCount}
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="card-3d grid gap-3 p-4 md:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search attendee name, email, college..."
            className="w-full rounded-xl border border-rose-200 py-2 pl-9 pr-3 text-sm focus:border-[#B84A62] focus:outline-none"
          />
        </div>

        <select
          value={selectedEventId}
          onChange={(e) => setSelectedEventId(e.target.value)}
          className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-sm focus:border-[#B84A62] focus:outline-none"
        >
          <option value="">All Events</option>
          {events.map((ev) => (
            <option key={ev.id} value={ev.id}>
              {ev.title}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-sm focus:border-[#B84A62] focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="PAYMENT_PENDING">Payment Pending</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-rose-100/60" />
      ) : registrations.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No registrations found"
          description="Share a published event link to start collecting participant registrations."
        />
      ) : (
        <div className="card-3d overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-rose-100 text-left text-sm">
              <thead className="bg-[#FFF7F9] text-xs font-bold uppercase tracking-wider text-[#9F3A52]">
                <tr>
                  <th className="px-4 py-3.5">Participant</th>
                  <th className="px-4 py-3.5">Event</th>
                  <th className="px-4 py-3.5">Affiliation</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Registered</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-100/70">
                {registrations.map((reg) => {
                  const initials = reg.participantName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();
                  return (
                    <tr key={reg.id} className="transition hover:bg-[#FFF9FA]">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-100 text-xs font-extrabold text-[#9F3A52]">
                            {initials}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">{reg.participantName}</p>
                            <p className="text-xs text-slate-500">{reg.participantEmail}</p>
                            {reg.participantPhone ? (
                              <p className="text-[11px] text-slate-400">{reg.participantPhone}</p>
                            ) : null}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-800">{reg.event?.title}</p>
                        {reg.paymentNote ? (
                          <p className="text-[11px] text-slate-500">{reg.paymentNote}</p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {reg.affiliation || '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        <RegistrationStatusBadge status={reg.status} />
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {formatDateTime(reg.registeredAt)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {reg.status === 'PAYMENT_PENDING' ? (
                            <button
                              type="button"
                              onClick={() => handleStatusUpdate(reg.id, 'CONFIRMED')}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Verify Paid
                            </button>
                          ) : null}
                          {reg.status !== 'CANCELLED' ? (
                            <button
                              type="button"
                              onClick={() => handleStatusUpdate(reg.id, 'CANCELLED')}
                              className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 hover:bg-rose-100"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Cancel
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
