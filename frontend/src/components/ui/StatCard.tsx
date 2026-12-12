import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  accent?: 'indigo' | 'emerald' | 'amber' | 'violet';
}

const ACCENT_MAP = {
  indigo: 'bg-teal-50 text-teal-700 ring-1 ring-teal-600/15',
  emerald: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/15',
  amber: 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/15',
  violet: 'bg-slate-100 text-slate-800 ring-1 ring-slate-600/15',
};

export function StatCard({ label, value, subtext, icon: Icon, accent = 'indigo' }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:border-stone-300">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums text-slate-900">
            {value}
          </p>
          {subtext ? <p className="mt-1 text-xs text-slate-500">{subtext}</p> : null}
        </div>
        <div className={`rounded-xl p-2.5 ${ACCENT_MAP[accent]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
