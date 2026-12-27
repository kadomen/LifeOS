import type { ReactNode } from "react";

export const inputCls =
  "w-full rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-indigo-400/60 focus:bg-white/[0.05] focus:ring-2 focus:ring-indigo-500/20";

export const selectCls = `${inputCls} cursor-pointer`;

export const labelCls =
  "mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400";

export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:from-indigo-400 hover:to-violet-400 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60";

export const btnSecondary =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/[0.08] active:scale-[0.98] disabled:opacity-60";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-white/[0.07] bg-[#0c1322]/80 p-5 shadow-[0_10px_40px_-20px_rgba(0,0,0,0.8)] backdrop-blur-sm sm:p-6 ${className}`}
    >
      {children}
    </section>
  );
}

export function SectionTitle({
  icon,
  title,
  subtitle,
  action,
}: {
  icon?: ReactNode;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-5 flex items-start justify-between gap-3">
      <div className="flex items-center gap-3">
        {icon ? (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] text-slate-300 ring-1 ring-white/10">
            {icon}
          </span>
        ) : null}
        <div>
          <h2 className="text-base font-semibold text-slate-100">{title}</h2>
          {subtitle ? <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p> : null}
        </div>
      </div>
      {action}
    </div>
  );
}

const ACCENTS = {
  indigo: {
    chip: "bg-indigo-500/15 text-indigo-300 ring-indigo-400/20",
    bar: "from-indigo-500 to-violet-400",
    value: "text-slate-50",
  },
  emerald: {
    chip: "bg-emerald-500/15 text-emerald-300 ring-emerald-400/20",
    bar: "from-emerald-500 to-teal-400",
    value: "text-emerald-300",
  },
  rose: {
    chip: "bg-rose-500/15 text-rose-300 ring-rose-400/20",
    bar: "from-rose-500 to-pink-400",
    value: "text-rose-300",
  },
  amber: {
    chip: "bg-amber-500/15 text-amber-300 ring-amber-400/20",
    bar: "from-amber-500 to-yellow-400",
    value: "text-amber-300",
  },
  sky: {
    chip: "bg-sky-500/15 text-sky-300 ring-sky-400/20",
    bar: "from-sky-500 to-cyan-400",
    value: "text-sky-300",
  },
  orange: {
    chip: "bg-orange-500/15 text-orange-300 ring-orange-400/20",
    bar: "from-orange-500 to-amber-400",
    value: "text-orange-300",
  },
  fuchsia: {
    chip: "bg-fuchsia-500/15 text-fuchsia-300 ring-fuchsia-400/20",
    bar: "from-fuchsia-500 to-purple-400",
    value: "text-fuchsia-300",
  },
} as const;

export type Accent = keyof typeof ACCENTS;

export function StatCard({
  label,
  value,
  hint,
  icon,
  accent = "indigo",
  progress,
  valueClass = "",
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon: ReactNode;
  accent?: Accent;
  progress?: { value: number; max: number };
  valueClass?: string;
}) {
  const a = ACCENTS[accent];
  const pct =
    progress && progress.max > 0
      ? Math.min(100, Math.round((progress.value / progress.max) * 100))
      : null;

  return (
    <div className="group rounded-2xl border border-white/[0.07] bg-[#0c1322]/80 p-5 backdrop-blur-sm transition hover:border-white/[0.14]">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {label}
        </p>
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-lg ring-1 ${a.chip}`}
        >
          {icon}
        </span>
      </div>
      <p className={`mt-3 text-2xl font-bold tracking-tight ${valueClass || a.value}`}>
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
      {pct !== null ? (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${a.bar} transition-all`}
            style={{ width: `${pct}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}

const BADGE_TONES = {
  slate: "bg-slate-500/15 text-slate-300 ring-slate-400/20",
  indigo: "bg-indigo-500/15 text-indigo-300 ring-indigo-400/20",
  emerald: "bg-emerald-500/15 text-emerald-300 ring-emerald-400/20",
  rose: "bg-rose-500/15 text-rose-300 ring-rose-400/20",
  amber: "bg-amber-500/15 text-amber-300 ring-amber-400/20",
  sky: "bg-sky-500/15 text-sky-300 ring-sky-400/20",
  orange: "bg-orange-500/15 text-orange-300 ring-orange-400/20",
  fuchsia: "bg-fuchsia-500/15 text-fuchsia-300 ring-fuchsia-400/20",
  violet: "bg-violet-500/15 text-violet-300 ring-violet-400/20",
} as const;

export type BadgeTone = keyof typeof BADGE_TONES;

export function Badge({
  children,
  tone = "slate",
  className = "",
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${BADGE_TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 px-6 py-10 text-center">
      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.04] text-slate-500 ring-1 ring-white/10">
        {icon}
      </span>
      <p className="text-sm font-medium text-slate-300">{title}</p>
      {description ? (
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">{description}</p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  icon,
  accent = "indigo",
  children,
}: {
  title: string;
  description?: string;
  icon: ReactNode;
  accent?: Accent;
  children?: ReactNode;
}) {
  const a = ACCENTS[accent];
  return (
    <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 ${a.chip}`}
        >
          {icon}
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
            {title}
          </h1>
          {description ? (
            <p className="mt-1 text-sm text-slate-400">{description}</p>
          ) : null}
        </div>
      </div>
      {children ? <div className="flex items-center gap-2">{children}</div> : null}
    </header>
  );
}
