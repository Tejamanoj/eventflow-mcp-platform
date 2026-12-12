import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Clock, Edit3, Plus, Trash2, UserCheck } from 'lucide-react';
import { apiRequest, ApiError } from '../../lib/api';
import { useLiveSync } from '../../lib/useLiveSync';
import { EventItem, EventSession } from '../../types';
import { EmptyState } from '../../components/ui/EmptyState';

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

const sessionSchema = z.object({
  title: z.string().min(2, 'Session title is required').max(160),
  description: z.string().min(3, 'Description is required').max(2000),
  startTime: z.string().regex(timeRegex, 'Use 24h HH:MM format'),
  endTime: z.string().regex(timeRegex, 'Use 24h HH:MM format'),
  speaker: z.string().min(2, 'Speaker name is required').max(120),
});

type SessionValues = z.infer<typeof sessionSchema>;

export function SchedulePage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [sessions, setSessions] = useState<EventSession[]>([]);
  const [editingSession, setEditingSession] = useState<EventSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SessionValues>({
    resolver: zodResolver(sessionSchema),
    defaultValues: {
      title: '',
      description: '',
      startTime: '10:00',
      endTime: '11:00',
      speaker: '',
    },
  });

  useEffect(() => {
    (async () => {
      try {
        const list = await apiRequest<EventItem[]>('/api/events');
        setEvents(list);
        if (list.length > 0) {
          setSelectedEventId(list[0].id);
        }
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Failed to load events.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const loadSessions = useCallback(async () => {
    if (!selectedEventId) {
      setSessions([]);
      return;
    }
    try {
      const list = await apiRequest<EventSession[]>(`/api/events/${selectedEventId}/sessions`);
      setSessions(list);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load sessions.');
    }
  }, [selectedEventId]);

  useEffect(() => {
    void loadSessions();
  }, [loadSessions]);

  useLiveSync(loadSessions, 5000);

  const onSubmit = async (values: SessionValues) => {
    if (!selectedEventId) return;
    setError(null);
    try {
      if (editingSession) {
        await apiRequest(`/api/events/${selectedEventId}/sessions/${editingSession.id}`, {
          method: 'PATCH',
          body: JSON.stringify(values),
        });
      } else {
        await apiRequest(`/api/events/${selectedEventId}/sessions`, {
          method: 'POST',
          body: JSON.stringify(values),
        });
      }
      setEditingSession(null);
      reset({ title: '', description: '', startTime: '10:00', endTime: '11:00', speaker: '' });
      await loadSessions();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save session.');
    }
  };

  const handleEdit = (session: EventSession) => {
    setEditingSession(session);
    reset({
      title: session.title,
      description: session.description,
      startTime: session.startTime,
      endTime: session.endTime,
      speaker: session.speaker,
    });
  };

  const handleDelete = async (sessionId: string) => {
    if (!selectedEventId) return;
    try {
      await apiRequest(`/api/events/${selectedEventId}/sessions/${sessionId}`, {
        method: 'DELETE',
      });
      await loadSessions();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to remove session.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Schedule</h1>
          <p className="mt-1 text-sm text-slate-500">
            Organize event sessions, assign speakers, and maintain chronological timelines.
          </p>
        </div>

        <select
          value={selectedEventId}
          onChange={(e) => {
            setSelectedEventId(e.target.value);
            setEditingSession(null);
          }}
          className="min-w-[240px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        >
          {events.length === 0 ? <option value="">No events available</option> : null}
          {events.map((ev) => (
            <option key={ev.id} value={ev.id}>
              {ev.title}
            </option>
          ))}
        </select>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="h-64 animate-pulse rounded-xl bg-slate-200" />
      ) : !selectedEventId ? (
        <EmptyState
          icon={Clock}
          title="Create an event first"
          description="Once an event exists, you can add chronological sessions and speakers here."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left: Chronological Timeline (Swapped position) */}
          <div className="card-3d p-6 lg:order-1 lg:col-span-2">
            <h2 className="text-base font-extrabold text-slate-900">
              Chronological Agenda ({sessions.length})
            </h2>

            {sessions.length === 0 ? (
              <p className="mt-6 text-sm text-slate-500">
                No sessions scheduled for this event yet. Add one on the right or ask Claude via
                MCP (`create_event_session`).
              </p>
            ) : (
              <div className="relative mt-5 space-y-4 before:absolute before:bottom-3 before:left-3 before:top-3 before:w-0.5 before:bg-rose-200">
                {sessions.map((session) => (
                  <div
                    key={session.id}
                    className="relative pl-8"
                  >
                    <span className="absolute left-1.5 top-5 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#B84A62] shadow-sm" />
                    <div className="flex items-start justify-between gap-4 rounded-xl border border-rose-200/80 bg-[#FFF7F9] p-4 shadow-[0_3px_0_0_#F7DCE3]">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-[#B84A62] px-2.5 py-0.5 text-xs font-bold text-white">
                            {session.startTime} – {session.endTime}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                            <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                            {session.speaker}
                          </span>
                        </div>
                        <h3 className="mt-2 text-sm font-bold text-slate-900">{session.title}</h3>
                        <p className="mt-1 text-xs text-slate-600">{session.description}</p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleEdit(session)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-100 hover:text-slate-800"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(session.id)}
                          className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-100 hover:text-rose-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right: Session Form (Swapped position) */}
          <div className="card-3d p-6 lg:order-2 lg:col-span-1">
            <h2 className="text-base font-bold text-slate-900">
              {editingSession ? 'Edit Session' : 'Add Session'}
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Session Title</label>
                <input
                  type="text"
                  {...register('title')}
                  placeholder="Opening Keynote"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
                {errors.title ? (
                  <p className="mt-1 text-xs text-rose-600">{errors.title.message}</p>
                ) : null}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Speaker / Host</label>
                <input
                  type="text"
                  {...register('speaker')}
                  placeholder="Dr. Kavitha Rao"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
                {errors.speaker ? (
                  <p className="mt-1 text-xs text-rose-600">{errors.speaker.message}</p>
                ) : null}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Start</label>
                  <input
                    type="time"
                    {...register('startTime')}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">End</label>
                  <input
                    type="time"
                    {...register('endTime')}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Description</label>
                <textarea
                  rows={3}
                  {...register('description')}
                  placeholder="Topics covered and session outcomes..."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
                {errors.description ? (
                  <p className="mt-1 text-xs text-rose-600">{errors.description.message}</p>
                ) : null}
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-3d-maroon inline-flex flex-1 items-center justify-center gap-1.5 px-4 py-2 text-sm font-bold disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" />
                  {isSubmitting
                    ? 'Saving...'
                    : editingSession
                      ? 'Update Session'
                      : 'Add Session'}
                </button>
                {editingSession ? (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSession(null);
                      reset({
                        title: '',
                        description: '',
                        startTime: '10:00',
                        endTime: '11:00',
                        speaker: '',
                      });
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                ) : null}
              </div>
            </form>
          </div>

          {/* End Right Session Form */}
        </div>
      )}
    </div>
  );
}
