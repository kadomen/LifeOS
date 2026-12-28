import { formatNumber } from "@/lib/format";

/* ------------------------------- Sparkline ------------------------------- */

export function Sparkline({
  values,
  color = "#a78bfa",
  className = "h-9 w-20",
}: {
  values: number[];
  color?: string;
  className?: string;
}) {
  if (values.length < 2) return null;
  const w = 100;
  const h = 36;
  const pad = 4;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const pts = values.map((v, i) => ({
    x: pad + (i * (w - pad * 2)) / (values.length - 1),
    y: h - pad - ((v - min) / range) * (h - pad * 2),
  }));
  const line = pts
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");
  const area = `${line} L${pts[pts.length - 1].x.toFixed(1)},${h} L${pts[0].x.toFixed(1)},${h} Z`;
  const gid = `spark-${color.replace("#", "")}`;
  const last = pts[pts.length - 1];

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gid})`} />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      <circle cx={last.x} cy={last.y} r="2.4" fill={color} />
    </svg>
  );
}

/* -------------------------------- BarChart ------------------------------- */

export type BarDatum = {
  label: string;
  value: number;
  display?: string;
  highlight?: boolean;
};

/** Saf CSS ile dikey çubuk grafik */
export function BarChart({
  data,
  gradient = "from-primary to-accent",
  unit = "",
  heightClass = "h-44",
}: {
  data: BarDatum[];
  gradient?: string;
  unit?: string;
  heightClass?: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className={`flex items-end gap-2 sm:gap-3 ${heightClass}`}>
      {data.map((d, i) => {
        const pct = d.value > 0 ? Math.max(4, Math.round((d.value / max) * 82)) : 0;
        return (
          <div key={i} className="flex h-full flex-1 flex-col items-center gap-2">
            <div
              className="relative w-full flex-1"
              title={`${d.label}: ${formatNumber(d.value)} ${unit}`.trim()}
            >
              {d.value > 0 ? (
                <>
                  <span
                    className="absolute inset-x-0 text-center text-[11px] font-semibold text-ink/90"
                    style={{ bottom: `calc(${pct}% + 5px)` }}
                  >
                    {d.display ?? formatNumber(d.value)}
                  </span>
                  <div
                    className={`absolute bottom-0 left-1/2 w-full max-w-9 -translate-x-1/2 rounded-t-lg bg-gradient-to-t ${gradient} ${
                      d.highlight ? "ring-1 ring-white/25" : "opacity-80"
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                </>
              ) : (
                <div className="absolute bottom-0 left-1/2 h-[3px] w-full max-w-9 -translate-x-1/2 rounded-full bg-line/70" />
              )}
            </div>
            <span
              className={`text-[11px] ${
                d.highlight ? "font-semibold text-ink/90" : "text-muted"
              }`}
            >
              {d.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* ----------------------------- DualBarChart ------------------------------ */

export type DualBarDatum = {
  label: string;
  a: number;
  b: number;
  highlight?: boolean;
};

/** İki serili (ör. ders + antrenman) kompakt çubuk grafik */
export function DualBarChart({
  data,
  aLabel,
  bLabel,
  aGradient = "from-primary to-primary-soft",
  bGradient = "from-accent to-[#60a5fa]",
  unit = "dk",
  heightClass = "h-44",
}: {
  data: DualBarDatum[];
  aLabel: string;
  bLabel: string;
  aGradient?: string;
  bGradient?: string;
  unit?: string;
  heightClass?: string;
}) {
  const max = Math.max(1, ...data.map((d) => Math.max(d.a, d.b)));

  return (
    <div>
      <div className={`flex items-end gap-2 sm:gap-3 ${heightClass}`}>
        {data.map((d, i) => {
          const ha = d.a > 0 ? Math.max(4, Math.round((d.a / max) * 88)) : 0;
          const hb = d.b > 0 ? Math.max(4, Math.round((d.b / max) * 88)) : 0;
          return (
            <div key={i} className="flex h-full flex-1 flex-col items-center gap-2">
              <div
                className="flex w-full flex-1 items-end justify-center gap-1"
                title={`${d.label} — ${aLabel}: ${formatNumber(d.a)} ${unit}, ${bLabel}: ${formatNumber(d.b)} ${unit}`}
              >
                {ha > 0 ? (
                  <div
                    className={`w-[38%] max-w-3.5 rounded-t-md bg-gradient-to-t ${aGradient} ${d.highlight ? "ring-1 ring-white/20" : "opacity-85"}`}
                    style={{ height: `${ha}%` }}
                  />
                ) : (
                  <div className="h-[3px] w-[38%] max-w-3.5 rounded-full bg-line/60" />
                )}
                {hb > 0 ? (
                  <div
                    className={`w-[38%] max-w-3.5 rounded-t-md bg-gradient-to-t ${bGradient} ${d.highlight ? "ring-1 ring-white/20" : "opacity-85"}`}
                    style={{ height: `${hb}%` }}
                  />
                ) : (
                  <div className="h-[3px] w-[38%] max-w-3.5 rounded-full bg-line/60" />
                )}
              </div>
              <span
                className={`text-[11px] ${
                  d.highlight ? "font-semibold text-ink/90" : "text-muted"
                }`}
              >
                {d.label}
              </span>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex items-center gap-4 text-[11px] text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-primary" />
          {aLabel}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-accent" />
          {bLabel}
        </span>
      </div>
    </div>
  );
}

/* ------------------------------- DonutChart ------------------------------ */

export type DonutDatum = {
  label: string;
  value: number;
  color: string;
};

/** SVG halka grafik + açıklama listesi */
export function DonutChart({
  data,
  centerLabel,
  centerValue,
  unit = "₺",
}: {
  data: DonutDatum[];
  centerLabel: string;
  centerValue: string;
  unit?: string;
}) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const positive = data.filter((d) => d.value > 0);
  const segments = positive.map((d, i) => {
    const pct = (d.value / total) * 100;
    const previous = positive.slice(0, i).reduce((s, x) => s + x.value, 0);
    return { ...d, pct, offset: (previous / total) * 100 };
  });

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
      <div className="relative h-40 w-40 shrink-0">
        <svg viewBox="0 0 42 42" className="h-full w-full -rotate-90">
          <circle
            cx="21"
            cy="21"
            r="15.9155"
            fill="none"
            stroke="var(--color-line)"
            strokeWidth="4.2"
          />
          {segments.map((s, i) => (
            <circle
              key={i}
              cx="21"
              cy="21"
              r="15.9155"
              fill="none"
              stroke={s.color}
              strokeWidth="4.2"
              pathLength={100}
              strokeDasharray={`${s.pct} ${100 - s.pct}`}
              strokeDashoffset={-s.offset}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">
            {centerLabel}
          </span>
          <span className="mt-0.5 max-w-[110px] truncate text-base font-semibold text-ink">
            {centerValue}
          </span>
        </div>
      </div>
      <ul className="w-full flex-1 space-y-2.5">
        {data.map((d) => {
          const pct = total > 0 ? Math.round((d.value / total) * 100) : 0;
          return (
            <li key={d.label} className="flex items-center gap-2.5 text-sm">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: d.color }}
              />
              <span className="flex-1 truncate text-ink/85">{d.label}</span>
              <span className="text-xs tabular-nums text-muted">%{pct}</span>
              <span className="w-24 text-right text-xs font-semibold tabular-nums text-ink">
                {formatNumber(Math.round(d.value * 100) / 100)} {unit}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
