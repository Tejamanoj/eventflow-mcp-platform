import { ActivitySource, EventStatus, RegistrationStatus } from '../../types';

export function EventStatusBadge({ status }: { status: EventStatus }) {
  const styles: Record<EventStatus, string> = {
    PUBLISHED: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    DRAFT: 'bg-amber-50 text-amber-800 ring-amber-600/20',
    CANCELLED: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${styles[status]}`}
    >
      {status}
    </span>
  );
}

export function RegistrationStatusBadge({ status }: { status: RegistrationStatus }) {
  const styles: Record<RegistrationStatus, string> = {
    CONFIRMED: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    PAYMENT_PENDING: 'bg-amber-50 text-amber-800 ring-amber-600/20',
    CANCELLED: 'bg-stone-100 text-slate-600 ring-slate-500/20',
  };

  const label: Record<RegistrationStatus, string> = {
    CONFIRMED: 'Confirmed',
    PAYMENT_PENDING: 'Payment Pending',
    CANCELLED: 'Cancelled',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${styles[status]}`}
    >
      {label[status]}
    </span>
  );
}

export function ActivitySourceBadge({ source }: { source: ActivitySource }) {
  const styles: Record<ActivitySource, string> = {
    MCP: 'bg-teal-50 text-teal-700 ring-teal-600/20',
    DASHBOARD: 'bg-stone-100 text-slate-700 ring-slate-500/20',
    PUBLIC: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  };

  const label: Record<ActivitySource, string> = {
    MCP: 'Claude MCP',
    DASHBOARD: 'Dashboard',
    PUBLIC: 'Public Page',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${styles[source]}`}
    >
      {label[source]}
    </span>
  );
}
