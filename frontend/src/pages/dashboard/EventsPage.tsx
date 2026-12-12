import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Globe,
  Plus,
  Search,
  Trash2,
  CopyPlus,
} from 'lucide-react';
import { apiRequest, ApiError } from '../../lib/api';
import { formatDate, formatInr } from '../../lib/format';
import { EventItem, EventStatus } from '../../types';
import { EventStatusBadge } from '../../components/events/StatusBadge';
import { EventFormModal, EventFormValues } from '../../components/events/EventFormModal';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { EmptyState } from '../../components/ui/EmptyState';

export function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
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

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'ALL') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());
      const query = params.toString() ? `?${params.toString()}` : '';
      const list = await apiRequest<EventItem[]>(`/api/events${query}`);
      setEvents(list);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load events.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadEvents();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadEvents]);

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
      await loadEvents();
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
      await loadEvents();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to update event status.');
    }
  };

  const handleDuplicate = async (event: EventItem) => {
    try {
      await apiRequest(`/api/events/${event.id}/duplicate`, { method: 'POST' });
      await loadEvents();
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
      await loadEvents();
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
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Events</h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, edit, publish, and manage events created here or through Claude MCP.
          </p>
        </div>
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

      {/* Filters */}
      <div className="card-3d flex flex-wrap items-center gap-3 p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, venue, or category..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
        <div className="flex items-center gap-1.5">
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
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-xl bg-slate-200" />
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
        <div className="grid gap-4 md:grid-cols-2">
          {events.map((event) => {
            const pct =
              event.capacity > 0
                ? Math.min(100, Math.round((event.activeRegistrationsCount / event.capacity) * 100))
                : 0;
            return (
              <div
                key={event.id}
                className="card-3d flex flex-col justify-between overflow-hidden p-5 hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-[#9F3A52]">
                          {event.category}
                        </span>
                        <EventStatusBadge status={event.status as EventStatus} />
                      </div>
                      <Link
                        to={`/dashboard/events/${event.id}`}
                        className="mt-2 block truncate text-lg font-extrabold text-slate-900 hover:text-[#B84A62]"
                      >
                        {event.title}
                      </Link>
                    </div>
                    <span className="shrink-0 rounded-lg bg-[#B84A62] px-2.5 py-1 text-xs font-bold text-white shadow-[0_2px_0_0_#8F3247]">
                      {formatInr(event.registrationFeeInr)}
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-2 text-sm text-slate-600">{event.description}</p>

                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-500">
                    <div>
                      <span className="font-semibold text-slate-700">Date:</span>{' '}
                      {formatDate(event.eventDate)}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700">Seats:</span>{' '}
                      {event.activeRegistrationsCount} / {event.capacity}
                    </div>
                    <div className="col-span-2 truncate">
                      <span className="font-semibold text-slate-700">Venue:</span> {event.venue}
                    </div>
                  </div>

                  {/* Capacity progress meter */}
                  <div className="mt-3">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-rose-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#B84A62] to-rose-400 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingEvent(event);
                      setFormError(null);
                      setIsFormOpen(true);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(event)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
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
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <CopyPlus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingEvent(event)}
                    title="Delete event"
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                {event.status === 'PUBLISHED' ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => copyPublicLink(event)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200"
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
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-[#9F3A52] hover:bg-rose-100"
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
