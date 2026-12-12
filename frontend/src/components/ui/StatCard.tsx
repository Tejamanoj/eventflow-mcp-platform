import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  accent?: 'indigo' | 'emerald' | 'amber' | 'violet';
}

const ACCENT_MAP = {
  indigo: 'bg-[#800020] text-white shadow-[0_3px_0_0_#4C0519]',
  emerald: 'bg-emerald-600 text-white shadow-[0_3px_0_0_#065F46]',
  amber: 'bg-amber-500 text-white shadow-[0_3px_0_0_#B45309]',
  violet: 'bg-rose-100 text-[#800020] shadow-[0_3px_0_0_#FECDD3]',
};

export function StatCard({ label, value, subtext, icon: Icon, accent = 'indigo' }: StatCardProps) {
  return (
    <div className="card-3d p-5 hover:-translate-y-0.5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-rose-900/60">
            {label}
          </p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight tabular-nums text-slate-900">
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
