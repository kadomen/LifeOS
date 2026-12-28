import type { ReactNode } from "react";
import { Sparkline } from "./charts";

export const inputCls =
  "w-full rounded-xl border border-line/80 bg-surface/80 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 outline-none transition duration-200 hover:border-line focus:border-primary/60 focus:bg-elevated/60 focus:ring-2 focus:ring-primary/20";

export const selectCls = `${inputCls} cursor-pointer`;

export const labelCls =
  "mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted";

export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(139,92,246,0.8)] transition duration-200 hover:bg-[#7c4ff2] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60";

export const btnSecondary =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-elevated/60 px-4 py-2.5 text-sm font-medium text-ink transition duration-200 hover:border-line hover:bg-elevated active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-line/70 bg-card/90 p-5 shadow-[0_16px_40px_-28px_rgba(0,0,0,0.9)] backdrop-blur-sm sm:p-6 ${className}`}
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
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-elevated text-primary-soft ring-1 ring-line/70">
            {icon}
          </span>
        ) : null}
        <div>
          <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
          {subtitle ? <p className="mt-0.5 text-xs text-muted">{subtitle}</p> : null}
        </div>
      </div>
      {action}
    </div>
  );
}

const ACCENTS = {
  indigo: {
    chip: "bg-primary/12 text-primary-soft ring-primary/20",
    bar: "from-primary to-primary-soft",
    value: "text-ink",
    spark: "#a78bfa",
  },
  emerald: {
    chip: "bg-positive/10 text-positive ring-positive/20",
    bar: "from-positive to-[#6ee7b7]",
    value: "text-positive",
    spark: "#34d399",
  },
  rose: {
    chip: "bg-negative/10 text-negative ring-negative/20",
    bar: "from-negative to-[#fda4af]",
    value: "text-negative",
    spark: "#fb7185",
  },
  amber: {
    chip: "bg-warning/10 text-warning ring-warning/20",
    bar: "from-warning to-[#fde68a]",
    value: "text-warning",
    spark: "#fbbf24",
  },
  sky: {
    chip: "bg-accent/12 text-[#60a5fa] ring-accent/25",
    bar: "from-accent to-cyan-400",
    value: "text-[#60a5fa]",
    spark: "#60a5fa",
  },
  orange: {
    chip: "bg-[#fb923c]/12 text-[#fdba74] ring-[#fb923c]/20",
    bar: "from-[#f97316] to-[#fdba74]",
    value: "text-[#fdba74]",
    spark: "#fb923c",
  },
  fuchsia: {
    chip: "bg-[#e879f9]/12 text-[#e879f9] ring-[#e879f9]/20",
    bar: "from-[#d946ef] to-[#f0abfc]",
    value: "text-[#e879f9]",
    spark: "#e879f9",
  },
  slate: {
    chip: "bg-elevated text-muted ring-line",
    bar: "from-muted to-muted",
    value: "text-ink",
    spark: "#94a3b8",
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
  spark,
  valueClass = "",
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon: ReactNode;
  accent?: Accent;
  progress?: { value: number; max: number };
  spark?: { values: number[]; color?: string };
  valueClass?: string;
}) {
  const a = ACCENTS[accent];
  const pct =
    progress && progress.max > 0
      ? Math.min(100, Math.round((progress.value / progress.max) * 100))
      : null;

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-line/70 bg-card/90 p-4 transition duration-300 hover:-translate-y-0.5 hover:border-line hover:bg-elevated/40 hover:shadow-[0_20px_44px_-26px_rgba(0,0,0,0.95)] sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="pt-0.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
          {label}
        </p>
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 transition duration-300 group-hover:scale-105 ${a.chip}`}
        >
          {icon}
        </span>
      </div>
      <p
        className={`mt-1.5 truncate text-[22px] font-semibold leading-tight tracking-tight ${valueClass || a.value}`}
      >
        {value}
      </p>
      <div className="mt-1.5 flex flex-1 items-end justify-between gap-2">
        {hint ? <p className="min-w-0 text-[11px] leading-snug text-muted sm:text-xs">{hint}</p> : <span />}
        {spark && spark.values.length > 1 ? (
          <Sparkline
            values={spark.values}
            color={spark.color ?? a.spark}
            className="mb-0.5 h-7 w-14 shrink-0"
          />
        ) : null}
      </div>
      {pct !== null ? (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line/60">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${a.bar} transition-all duration-500`}
            style={{ width: `${pct}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}

const BADGE_TONES = {
  slate: "bg-elevated text-muted ring-line",
  indigo: "bg-primary/12 text-primary-soft ring-primary/20",
  violet: "bg-primary/12 text-primary-soft ring-primary/20",
  emerald: "bg-positive/10 text-positive ring-positive/20",
  rose: "bg-negative/10 text-negative ring-negative/20",
  amber: "bg-warning/10 text-warning ring-warning/20",
  sky: "bg-accent/12 text-[#60a5fa] ring-accent/25",
  orange: "bg-[#fb923c]/12 text-[#fdba74] ring-[#fb923c]/20",
  fuchsia: "bg-[#e879f9]/12 text-[#e879f9] ring-[#e879f9]/20",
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
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${BADGE_TONES[tone]} ${className}`}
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
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line/80 bg-surface/30 px-6 py-10 text-center">
      <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-elevated text-muted ring-1 ring-line/70">
        {icon}
      </span>
      <p className="text-sm font-medium text-ink/90">{title}</p>
      {description ? (
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted">{description}</p>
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
    <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 ${a.chip}`}
        >
          {icon}
        </span>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
            {title}
          </h1>
          {description ? (
            <p className="mt-1 text-sm text-muted">{description}</p>
          ) : null}
        </div>
      </div>
      {children ? <div className="flex items-center gap-2">{children}</div> : null}
    </header>
  );
}
