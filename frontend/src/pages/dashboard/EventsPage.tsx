import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Check,
  Copy,
  CopyPlus,
  Edit3,
  ExternalLink,
  Globe,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { apiRequest, ApiError } from '../../lib/api';
import { formatDate, formatInr } from '../../lib/format';
import { useLiveSync } from '../../lib/useLiveSync';
import { EventItem, EventStatus } from '../../types';
import { EventStatusBadge } from '../../components/events/StatusBadge';
import { EventFormModal, EventFormValues } from '../../components/events/EventFormModal';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { EmptyState } from '../../components/ui/EmptyState';

export function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deletingEvent, setDeletingEvent] = useState<EventItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadEvents = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      else setSyncing(true);
      try {
        const params = new URLSearchParams();
        if (statusFilter !== 'ALL') params.set('status', statusFilter);
        if (search.trim()) params.set('search', search.trim());
        const query = params.toString() ? `?${params.toString()}` : '';
        const list = await apiRequest<EventItem[]>(`/api/events${query}`);
        setEvents(list);
        setError(null);
      } catch (err) {
        if (!silent) {
          setError(err instanceof ApiError ? err.message : 'Failed to load events.');
        }
      } finally {
        setLoading(false);
        setSyncing(false);
      }
    },
    [statusFilter, search],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadEvents(false);
    }, 150);
    return () => clearTimeout(timer);
  }, [loadEvents]);

  useLiveSync(
    useCallback(() => loadEvents(true), [loadEvents]),
    5000,
  );

  const handleCreateOrEdit = async (values: EventFormValues) => {
    setFormError(null);
    setIsSubmitting(true);
    try {
      const payload = {
        ...values,
        bannerUrl: values.bannerUrl?.trim() || null,
      };
      if (editingEvent) {
        await apiRequest(`/api/events/${editingEvent.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/api/events', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setIsFormOpen(false);
      setEditingEvent(null);
      await loadEvents(false);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Could not save event.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTogglePublish = async (event: EventItem) => {
    const endpoint =
      event.status === 'PUBLISHED'
        ? `/api/events/${event.id}/unpublish`
        : `/api/events/${event.id}/publish`;
    try {
      await apiRequest(endpoint, { method: 'POST' });
      await loadEvents(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to update event status.');
    }
  };

  const handleDuplicate = async (event: EventItem) => {
    try {
      await apiRequest(`/api/events/${event.id}/duplicate`, { method: 'POST' });
      await loadEvents(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to duplicate event.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingEvent) return;
    setIsDeleting(true);
    try {
      await apiRequest(`/api/events/${deletingEvent.id}`, { method: 'DELETE' });
      setDeletingEvent(null);
      await loadEvents(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to delete event.');
    } finally {
      setIsDeleting(false);
    }
  };

  const copyPublicLink = async (event: EventItem) => {
    const url = `${window.location.origin}/e/${event.slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(event.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Events</h1>
          <p className="mt-1 text-sm text-slate-500">
            Auto-syncing live with PostgreSQL — events created in Claude appear here automatically.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadEvents(true)}
            className="btn-3d-white inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingEvent(null);
              setFormError(null);
              setIsFormOpen(true);
            }}
            className="btn-3d-maroon inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold"
          >
            <Plus className="h-4 w-4" />
            New Event
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card-3d flex flex-wrap items-center gap-3 p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, venue, or category..."
            className="w-full rounded-xl border border-rose-200 py-2 pl-9 pr-3 text-sm focus:border-[#B84A62] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'PUBLISHED', 'DRAFT', 'CANCELLED'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                statusFilter === status
                  ? 'bg-[#B84A62] text-white shadow-[0_2px_0_0_#8F3247]'
                  : 'bg-rose-50 text-[#9F3A52] hover:bg-rose-100'
              }`}
            >
              {status === 'ALL' ? 'All' : status}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-52 animate-pulse rounded-2xl bg-rose-100/60" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No events found"
          description="Create your first event manually or ask Claude via MCP to create one for you."
          action={
            <button
              type="button"
              onClick={() => {
                setEditingEvent(null);
                setFormError(null);
                setIsFormOpen(true);
              }}
              className="btn-3d-maroon inline-flex items-center gap-2 px-4 py-2 text-sm font-bold"
            >
              <Plus className="h-4 w-4" />
              Create Event
            </button>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {events.map((event) => {
            const pct =
              event.capacity > 0
                ? Math.min(100, Math.round((event.activeRegistrationsCount / event.capacity) * 100))
                : 0;
            const dateObj = new Date(event.eventDate);
            const month = dateObj.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
            const day = dateObj.getUTCDate();

            return (
              <div
                key={event.id}
                className="card-3d flex flex-col justify-between overflow-hidden hover:-translate-y-1"
              >
                {/* Top Designer Ribbon */}
                <div className="flex items-center justify-between border-b border-rose-100 bg-gradient-to-r from-[#FFF5F7] to-white px-5 py-3">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#9F3A52] ring-1 ring-rose-200">
                      {event.category}
                    </span>
                    <EventStatusBadge status={event.status as EventStatus} />
                  </div>
                  <span className="rounded-lg bg-[#B84A62] px-2.5 py-1 text-xs font-extrabold text-white shadow-[0_2px_0_0_#8F3247]">
                    {formatInr(event.registrationFeeInr)}
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border border-rose-200 bg-[#FFF7F9] text-[#9F3A52]">
                      <span className="text-[10px] font-bold uppercase leading-none">{month}</span>
                      <span className="mt-0.5 text-lg font-extrabold leading-none">{day}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/dashboard/events/${event.id}`}
                        className="block truncate text-lg font-extrabold text-slate-900 hover:text-[#B84A62]"
                      >
                        {event.title}
                      </Link>
                      <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-500">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#B84A62]" />
                        {event.venue} · {formatDate(event.eventDate)}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 line-clamp-2 text-sm text-slate-600">{event.description}</p>

                  {/* Capacity progress meter */}
                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-500">
                        {event.activeRegistrationsCount} / {event.capacity} seats filled
                      </span>
                      <span className="text-[#9F3A52]">{pct}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-rose-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#B84A62] to-rose-400 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rose-100 bg-[#FFFDFD] px-5 py-3.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingEvent(event);
                        setFormError(null);
                        setIsFormOpen(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-rose-50"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTogglePublish(event)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                        event.status === 'PUBLISHED'
                          ? 'border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                          : 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      }`}
                    >
                      <Globe className="h-3.5 w-3.5" />
                      {event.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicate(event)}
                      title="Duplicate event"
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-rose-50"
                    >
                      <CopyPlus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingEvent(event)}
                      title="Delete event"
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {event.status === 'PUBLISHED' ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => copyPublicLink(event)}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-rose-100"
                      >
                        {copiedId === event.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Link
                          </>
                        )}
                      </button>
                      <Link
                        to={`/e/${event.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#B84A62] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#A63E55]"
                      >
                        Public
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <EventFormModal
        isOpen={isFormOpen}
        editingEvent={editingEvent}
        serverError={formError}
        isSubmitting={isSubmitting}
        onSubmit={handleCreateOrEdit}
        onClose={() => {
          setIsFormOpen(false);
          setEditingEvent(null);
        }}
      />

      <ConfirmModal
        isOpen={Boolean(deletingEvent)}
        title="Delete Event"
        description={`Are you sure you want to delete "${deletingEvent?.title}"? All associated sessions and registrations will also be removed.`}
        confirmLabel="Delete Event"
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeletingEvent(null)}
      />
    </div>
  );
}
