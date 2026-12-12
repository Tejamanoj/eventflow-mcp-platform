import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Edit3,
  ExternalLink,
  Globe,
  MapPin,
  Ticket,
  Users,
} from 'lucide-react';
import { apiRequest, ApiError } from '../../lib/api';
import { formatDate, formatInr } from '../../lib/format';
import { useLiveSync } from '../../lib/useLiveSync';
import { EventItem } from '../../types';
import { EventStatusBadge, RegistrationStatusBadge } from '../../components/events/StatusBadge';
import { EventFormModal, EventFormValues } from '../../components/events/EventFormModal';

export function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const loadEvent = useCallback(
    async (silent = false) => {
      if (!id) return;
      if (!silent) setLoading(true);
      try {
        const data = await apiRequest<EventItem>(`/api/events/${id}`);
        setEvent(data);
        setError(null);
      } catch (err) {
        if (!silent) {
          setError(err instanceof ApiError ? err.message : 'Failed to load event details.');
        }
      } finally {
        setLoading(false);
      }
    },
    [id],
  );

  useEffect(() => {
    void loadEvent(false);
  }, [loadEvent]);

  useLiveSync(
    useCallback(() => loadEvent(true), [loadEvent]),
    5000,
  );

  const handleSave = async (values: EventFormValues) => {
    if (!id) return;
    setFormError(null);
    setIsSaving(true);
    try {
      await apiRequest(`/api/events/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          ...values,
          bannerUrl: values.bannerUrl?.trim() || null,
        }),
      });
      setIsEditOpen(false);
      await loadEvent();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Failed to save changes.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTogglePublish = async () => {
    if (!event) return;
    const action = event.status === 'PUBLISHED' ? 'unpublish' : 'publish';
    await apiRequest(`/api/events/${event.id}/${action}`, { method: 'POST' });
    await loadEvent();
  };

  if (loading) {
    return <div className="h-64 animate-pulse rounded-xl bg-slate-200" />;
  }

  if (error || !event) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error || 'Event not found.'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard/events"
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900">{event.title}</h1>
              <EventStatusBadge status={event.status} />
            </div>
            <p className="text-xs text-slate-500">Event ID: {event.id}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setFormError(null);
              setIsEditOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Edit3 className="h-3.5 w-3.5" />
            Edit Event
          </button>
          <button
            type="button"
            onClick={handleTogglePublish}
            className="btn-3d-maroon inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold"
          >
            <Globe className="h-3.5 w-3.5" />
            {event.status === 'PUBLISHED' ? 'Unpublish' : 'Publish Event'}
          </button>
          {event.status === 'PUBLISHED' ? (
            <Link
              to={`/e/${event.slug}`}
              target="_blank"
              className="btn-3d-white inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold"
            >
              Public Page
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          ) : null}
        </div>
      </div>

      {/* Metadata Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <CalendarDays className="h-4 w-4 text-[#800020]" />
            Event Date
          </div>
          <p className="mt-2 text-sm font-bold text-slate-900">{formatDate(event.eventDate)}</p>
          <p className="text-xs text-slate-500">
            {event.startTime} – {event.endTime}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <MapPin className="h-4 w-4 text-[#800020]" />
            Venue
          </div>
          <p className="mt-2 text-sm font-bold text-slate-900">{event.venue}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Users className="h-4 w-4 text-indigo-600" />
            Registrations
          </div>
          <p className="mt-2 text-sm font-bold text-slate-900">
            {event.activeRegistrationsCount} / {event.capacity} seats
          </p>
          <p className="text-xs text-slate-500">
            Deadline: {formatDate(event.registrationDeadline)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Ticket className="h-4 w-4 text-[#800020]" />
            Registration Fee
          </div>
          <p className="mt-2 text-sm font-bold text-slate-900">
            {formatInr(event.registrationFeeInr)}
          </p>
          <p className="text-xs text-slate-500">Category: {event.category}</p>
        </div>
      </div>

      {/* Description */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-bold text-slate-900">Description</h2>
        <p className="mt-2 whitespace-pre-line text-sm text-slate-600">{event.description}</p>
      </div>

      {/* Sessions & Registrations */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#800020]" />
              <h2 className="text-base font-bold text-slate-900">
                Schedule ({event.sessions?.length ?? 0})
              </h2>
            </div>
            <Link
              to="/dashboard/schedule"
              className="text-xs font-bold text-[#800020] hover:underline"
            >
              Manage Schedule
            </Link>
          </div>

          {event.sessions && event.sessions.length > 0 ? (
            <div className="mt-4 space-y-3">
              {event.sessions.map((s) => (
                <div key={s.id} className="rounded-lg border border-slate-200/80 bg-slate-50 p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#800020]">
                      {s.startTime} – {s.endTime}
                    </span>
                    <span className="text-slate-500">{s.speaker}</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-900">{s.title}</p>
                  <p className="mt-0.5 text-xs text-slate-600">{s.description}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">No sessions added yet.</p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#800020]" />
              <h2 className="text-base font-bold text-slate-900">
                Attendees ({event.registrations?.length ?? 0})
              </h2>
            </div>
            <Link
              to="/dashboard/registrations"
              className="text-xs font-bold text-[#800020] hover:underline"
            >
              Manage Attendees
            </Link>
          </div>

          {event.registrations && event.registrations.length > 0 ? (
            <div className="mt-4 divide-y divide-slate-100">
              {event.registrations.slice(0, 8).map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {r.participantName}
                    </p>
                    <p className="truncate text-xs text-slate-500">{r.participantEmail}</p>
                  </div>
                  <RegistrationStatusBadge status={r.status} />
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">No participants registered yet.</p>
          )}
        </div>
      </div>

      <EventFormModal
        isOpen={isEditOpen}
        editingEvent={event}
        serverError={formError}
        isSubmitting={isSaving}
        onSubmit={handleSave}
        onClose={() => setIsEditOpen(false)}
      />
    </div>
  );
}
