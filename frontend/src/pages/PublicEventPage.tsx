import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  PlugZap,
  Ticket,
  Users,
} from 'lucide-react';
import { apiRequest, ApiError } from '../lib/api';
import { formatDate, formatInr } from '../lib/format';
import { EventItem, RegistrationItem } from '../types';

interface PublicEventDetail extends EventItem {
  isDeadlinePassed: boolean;
  isFull: boolean;
  remainingSeats: number;
}

const registrationSchema = z.object({
  participantName: z.string().min(2, 'Full name is required').max(120),
  participantEmail: z.string().email('Valid email address is required'),
  participantPhone: z.string().max(25).optional(),
  affiliation: z.string().max(160).optional(),
});

type RegistrationValues = z.infer<typeof registrationSchema>;

export function PublicEventPage() {
  const { slug } = useParams<{ slug: string }>();
  const [event, setEvent] = useState<PublicEventDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [registered, setRegistered] = useState<RegistrationItem | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationValues>({
    resolver: zodResolver(registrationSchema),
  });

  const fetchEvent = async () => {
    if (!slug) return;
    setLoading(true);
    setLoadError(null);
    try {
      const data = await apiRequest<PublicEventDetail>(`/api/public/events/${slug}`, {
        auth: false,
      });
      setEvent(data);
    } catch (err) {
      setLoadError(err instanceof ApiError ? err.message : 'Event not found or not published.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchEvent();
  }, [slug]);

  const onSubmit = async (values: RegistrationValues) => {
    if (!slug) return;
    setSubmitError(null);
    try {
      const reg = await apiRequest<RegistrationItem>(`/api/public/events/${slug}/register`, {
        method: 'POST',
        auth: false,
        body: JSON.stringify(values),
      });
      setRegistered(reg);
      reset();
      await fetchEvent();
    } catch (err) {
      setSubmitError(
        err instanceof ApiError ? err.message : 'Registration failed. Please verify your details.',
      );
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFF9FA]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#B84A62] border-t-transparent" />
      </div>
    );
  }

  if (loadError || !event) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FFF9FA] px-4 text-center">
        <h1 className="text-2xl font-extrabold text-slate-900">Event Not Available</h1>
        <p className="mt-2 max-w-md text-sm text-slate-600">
          {loadError || 'This event may still be in draft mode or the link may be incorrect.'}
        </p>
        <Link to="/" className="btn-3d-maroon mt-6 px-4 py-2 text-sm font-bold">
          Back to EventFlow
        </Link>
      </div>
    );
  }

  const registrationClosed = event.isFull || event.isDeadlinePassed;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFF5F7] to-white">
      <header className="border-b border-rose-200/70 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border-b-2 border-[#8F3247] bg-[#B84A62] text-white">
              <PlugZap className="h-4 w-4" />
            </div>
            <span className="text-sm font-extrabold text-[#9F3A52]">EventFlow</span>
          </Link>
          <span className="text-xs font-semibold text-[#9F3A52]/80">
            Hosted by {event.organization?.name}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
        {event.bannerUrl ? (
          <div className="card-3d mb-8 overflow-hidden bg-rose-100">
            <img
              src={event.bannerUrl}
              alt={event.title}
              className="h-56 w-full object-cover sm:h-72"
            />
          </div>
        ) : null}

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left: Event Pass Ticket Card */}
          <div className="lg:order-1 lg:col-span-1">
            <div className="card-3d sticky top-6 overflow-hidden">
              <div className="border-b border-dashed border-rose-200 bg-gradient-to-r from-[#FFF5F7] to-white px-6 py-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#9F3A52]">
                    Official Event Pass
                  </span>
                  <span className="rounded-full bg-[#B84A62] px-2.5 py-0.5 text-[10px] font-bold text-white">
                    {formatInr(event.registrationFeeInr)}
                  </span>
                </div>
                <h2 className="mt-1 text-lg font-extrabold text-slate-900">Register for Event</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {event.registrationFeeInr > 0
                    ? `Fee: ${formatInr(event.registrationFeeInr)} (Offline payment workflow)`
                    : 'Free entry — instant confirmation'}
                </p>
              </div>
              <div className="p-6">

              {event.registrationFeeInr > 0 ? (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  <Info className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Registrations for paid events are recorded as <strong>Payment Pending</strong>.
                    Complete payment offline at the venue check-in desk or via organizer UPI
                    verification.
                  </span>
                </div>
              ) : null}

              {registered ? (
                <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <div className="flex items-center gap-2 text-emerald-800">
                    <CheckCircle2 className="h-5 w-5" />
                    <span className="text-sm font-bold">Registration Submitted!</span>
                  </div>
                  <p className="mt-2 text-xs text-emerald-700">
                    <strong>{registered.participantName}</strong> ({registered.participantEmail})
                    — Status: <strong>{registered.status}</strong>.
                  </p>
                  {registered.paymentNote ? (
                    <p className="mt-1 text-xs text-emerald-700">{registered.paymentNote}</p>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setRegistered(null)}
                    className="mt-3 text-xs font-semibold text-emerald-800 underline"
                  >
                    Register another participant
                  </button>
                </div>
              ) : registrationClosed ? (
                <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
                  {event.isFull
                    ? 'Registration closed: maximum participant capacity reached.'
                    : 'Registration closed: the registration deadline has passed.'}
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
                  {submitError ? (
                    <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                      {submitError}
                    </div>
                  ) : null}

                  <div>
                    <label className="block text-xs font-bold text-slate-700">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      {...register('participantName')}
                      placeholder="Priya Nair"
                      className="mt-1 w-full rounded-xl border border-rose-200 px-3 py-2 text-sm focus:border-[#B84A62] focus:outline-none"
                    />
                    {errors.participantName ? (
                      <p className="mt-1 text-xs text-rose-600">
                        {errors.participantName.message}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      {...register('participantEmail')}
                      placeholder="priya@university.edu"
                      className="mt-1 w-full rounded-xl border border-rose-200 px-3 py-2 text-sm focus:border-[#B84A62] focus:outline-none"
                    />
                    {errors.participantEmail ? (
                      <p className="mt-1 text-xs text-rose-600">
                        {errors.participantEmail.message}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      {...register('participantPhone')}
                      placeholder="+91 98765 43210"
                      className="mt-1 w-full rounded-xl border border-rose-200 px-3 py-2 text-sm focus:border-[#B84A62] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700">
                      College / Organization
                    </label>
                    <input
                      type="text"
                      {...register('affiliation')}
                      placeholder="SRM University AP"
                      className="mt-1 w-full rounded-xl border border-rose-200 px-3 py-2 text-sm focus:border-[#B84A62] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-3d-maroon w-full px-4 py-2.5 text-sm font-bold disabled:opacity-50"
                  >
                    {isSubmitting ? 'Submitting...' : 'Complete Registration'}
                  </button>
                </form>
              )}
              </div>
            </div>
          </div>

          {/* Right: Details & Schedule */}
          <div className="space-y-6 lg:order-2 lg:col-span-2">
            <div className="card-3d p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full bg-[#B84A62] px-3 py-1 text-xs font-bold text-white">
                  {event.category}
                </span>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-600/20">
                  {event.remainingSeats} / {event.capacity} seats available
                </span>
              </div>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
                {event.title}
              </h1>

              <div className="mt-6 grid gap-4 border-y border-rose-100 py-5 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <CalendarDays className="mt-0.5 h-5 w-5 text-[#B84A62]" />
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-500">Date &amp; Time</p>
                    <p className="text-sm font-bold text-slate-900">
                      {formatDate(event.eventDate)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {event.startTime} – {event.endTime}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 text-[#B84A62]" />
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-500">Venue</p>
                    <p className="text-sm font-bold text-slate-900">{event.venue}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Ticket className="mt-0.5 h-5 w-5 text-[#B84A62]" />
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-500">Entry Fee</p>
                    <p className="text-sm font-bold text-[#9F3A52]">
                      {formatInr(event.registrationFeeInr)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Users className="mt-0.5 h-5 w-5 text-[#B84A62]" />
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-500">
                      Registration Deadline
                    </p>
                    <p className="text-sm font-bold text-slate-900">
                      {formatDate(event.registrationDeadline)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h2 className="text-base font-extrabold text-slate-900">About this event</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                  {event.description}
                </p>
              </div>
            </div>

            {/* Schedule */}
            <div className="card-3d p-6 sm:p-8">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-[#B84A62]" />
                <h2 className="text-lg font-extrabold text-slate-900">Event Schedule</h2>
              </div>

              {event.sessions && event.sessions.length > 0 ? (
                <div className="mt-5 space-y-4">
                  {event.sessions.map((session) => (
                    <div
                      key={session.id}
                      className="rounded-xl border border-rose-200/80 bg-[#FFF7F9] p-4 shadow-[0_3px_0_0_#F7DCE3]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-md bg-[#B84A62] px-2.5 py-1 text-xs font-bold text-white">
                          {session.startTime} – {session.endTime}
                        </span>
                        <span className="text-xs font-semibold text-slate-600">
                          Speaker: {session.speaker}
                        </span>
                      </div>
                      <h3 className="mt-2 text-sm font-bold text-slate-900">{session.title}</h3>
                      <p className="mt-1 text-xs text-slate-600">{session.description}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-500">
                  Session timetable will be announced soon by the organizers.
                </p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
