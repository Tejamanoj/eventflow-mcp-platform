import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Download, Search, Users, XCircle } from 'lucide-react';
import { apiRequest, ApiError } from '../../lib/api';
import { formatDateTime } from '../../lib/format';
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
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiRequest<EventItem[]>('/api/events').then(setEvents).catch(() => {});
  }, []);

  const loadRegistrations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (selectedEventId) params.set('eventId', selectedEventId);
      if (statusFilter !== 'ALL') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());
      const query = params.toString() ? `?${params.toString()}` : '';
      const data = await apiRequest<RegistrationItem[]>(`/api/registrations${query}`);
      setRegistrations(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load registrations.');
    } finally {
      setLoading(false);
    }
  }, [selectedEventId, statusFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadRegistrations();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadRegistrations]);

  const handleStatusUpdate = async (registrationId: string, status: RegistrationStatus) => {
    try {
      await apiRequest(`/api/registrations/${registrationId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      await loadRegistrations();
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Registrations</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track attendees, verify offline payments, or cancel registrations.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          disabled={registrations.length === 0}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm md:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search attendee name, email, college..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <select
          value={selectedEventId}
          onChange={(e) => setSelectedEventId(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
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
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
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
        <div className="h-64 animate-pulse rounded-xl bg-slate-200" />
      ) : registrations.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No registrations found"
          description="Share a published event link to start collecting participant registrations."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Participant</th>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Affiliation</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Registered</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {registrations.map((reg) => (
                  <tr key={reg.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{reg.participantName}</p>
                      <p className="text-xs text-slate-500">{reg.participantEmail}</p>
                      {reg.participantPhone ? (
                        <p className="text-xs text-slate-400">{reg.participantPhone}</p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-800">{reg.event?.title}</p>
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
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Verify Paid
                          </button>
                        ) : null}
                        {reg.status !== 'CANCELLED' ? (
                          <button
                            type="button"
                            onClick={() => handleStatusUpdate(reg.id, 'CANCELLED')}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Cancel
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
