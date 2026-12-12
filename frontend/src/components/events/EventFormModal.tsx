import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X } from 'lucide-react';
import { EventItem, EventStatus } from '../../types';
import { toDateInputValue } from '../../lib/format';

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

const eventFormSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(160),
  description: z.string().min(10, 'Description must be at least 10 characters').max(5000),
  category: z.string().min(2, 'Category is required').max(60),
  date: z.string().min(8, 'Event date is required'),
  startTime: z.string().regex(timeRegex, 'Use 24h HH:MM format'),
  endTime: z.string().regex(timeRegex, 'Use 24h HH:MM format'),
  venue: z.string().min(2, 'Venue is required').max(250),
  registrationDeadline: z.string().min(8, 'Deadline is required'),
  capacity: z.coerce.number().int().min(1, 'Minimum capacity is 1').max(100000),
  registrationFeeInr: z.coerce.number().int().min(0, 'Fee cannot be negative').max(1000000),
  bannerUrl: z.string().url('Enter a valid URL').optional().or(z.literal('')),
  status: z.enum(['DRAFT', 'PUBLISHED', 'CANCELLED']),
});

export type EventFormValues = z.infer<typeof eventFormSchema>;

interface EventFormModalProps {
  isOpen: boolean;
  editingEvent?: EventItem | null;
  serverError?: string | null;
  isSubmitting?: boolean;
  onSubmit: (values: EventFormValues) => Promise<void>;
  onClose: () => void;
}

const CATEGORIES = ['Hackathon', 'Workshop', 'Conference', 'Meetup', 'Seminar', 'Competition'];

export function EventFormModal({
  isOpen,
  editingEvent,
  serverError,
  isSubmitting = false,
  onSubmit,
  onClose,
}: EventFormModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      title: '',
      description: '',
      category: 'Hackathon',
      date: '',
      startTime: '09:00',
      endTime: '18:00',
      venue: '',
      registrationDeadline: '',
      capacity: 100,
      registrationFeeInr: 0,
      bannerUrl: '',
      status: 'DRAFT',
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    if (editingEvent) {
      reset({
        title: editingEvent.title,
        description: editingEvent.description,
        category: editingEvent.category,
        date: toDateInputValue(editingEvent.eventDate),
        startTime: editingEvent.startTime,
        endTime: editingEvent.endTime,
        venue: editingEvent.venue,
        registrationDeadline: toDateInputValue(editingEvent.registrationDeadline),
        capacity: editingEvent.capacity,
        registrationFeeInr: editingEvent.registrationFeeInr,
        bannerUrl: editingEvent.bannerUrl ?? '',
        status: editingEvent.status as EventStatus,
      });
    } else {
      reset({
        title: '',
        description: '',
        category: 'Hackathon',
        date: '',
        startTime: '09:00',
        endTime: '18:00',
        venue: '',
        registrationDeadline: '',
        capacity: 100,
        registrationFeeInr: 0,
        bannerUrl: '',
        status: 'DRAFT',
      });
    }
  }, [isOpen, editingEvent, reset]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {editingEvent ? 'Edit Event' : 'Create New Event'}
            </h2>
            <p className="text-xs text-slate-500">
              Changes persist directly to PostgreSQL and sync with Claude MCP tools.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {serverError ? (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {serverError}
          </div>
        ) : null}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700">Event Title</label>
              <input
                type="text"
                {...register('title')}
                placeholder="e.g. InnovateX 2027"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {errors.title ? (
                <p className="mt-1 text-xs text-rose-600">{errors.title.message}</p>
              ) : null}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Category</label>
              <select
                {...register('category')}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {errors.category ? (
                <p className="mt-1 text-xs text-rose-600">{errors.category.message}</p>
              ) : null}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Status</label>
              <select
                {...register('status')}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700">Description</label>
              <textarea
                rows={3}
                {...register('description')}
                placeholder="Describe the event goals, tracks, eligibility, and highlights..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {errors.description ? (
                <p className="mt-1 text-xs text-rose-600">{errors.description.message}</p>
              ) : null}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Event Date</label>
              <input
                type="date"
                {...register('date')}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {errors.date ? (
                <p className="mt-1 text-xs text-rose-600">{errors.date.message}</p>
              ) : null}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Registration Deadline
              </label>
              <input
                type="date"
                {...register('registrationDeadline')}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {errors.registrationDeadline ? (
                <p className="mt-1 text-xs text-rose-600">{errors.registrationDeadline.message}</p>
              ) : null}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Start Time (24h)</label>
              <input
                type="time"
                {...register('startTime')}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {errors.startTime ? (
                <p className="mt-1 text-xs text-rose-600">{errors.startTime.message}</p>
              ) : null}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">End Time (24h)</label>
              <input
                type="time"
                {...register('endTime')}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {errors.endTime ? (
                <p className="mt-1 text-xs text-rose-600">{errors.endTime.message}</p>
              ) : null}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700">Venue / Location</label>
              <input
                type="text"
                {...register('venue')}
                placeholder="e.g. SRM University AP — Auditorium"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {errors.venue ? (
                <p className="mt-1 text-xs text-rose-600">{errors.venue.message}</p>
              ) : null}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Max Capacity</label>
              <input
                type="number"
                {...register('capacity')}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {errors.capacity ? (
                <p className="mt-1 text-xs text-rose-600">{errors.capacity.message}</p>
              ) : null}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Registration Fee (INR ₹)
              </label>
              <input
                type="number"
                {...register('registrationFeeInr')}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {errors.registrationFeeInr ? (
                <p className="mt-1 text-xs text-rose-600">{errors.registrationFeeInr.message}</p>
              ) : null}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700">
                Banner Image URL (Optional)
              </label>
              <input
                type="url"
                {...register('bannerUrl')}
                placeholder="https://images.unsplash.com/..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {errors.bannerUrl ? (
                <p className="mt-1 text-xs text-rose-600">{errors.bannerUrl.message}</p>
              ) : null}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : editingEvent ? 'Save Changes' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
