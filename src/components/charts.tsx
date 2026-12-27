import { formatNumber } from "@/lib/format";

export type BarDatum = {
  label: string;
  value: number;
  display?: string;
  highlight?: boolean;
};

/** Saf CSS ile dikey çubuk grafik */
export function BarChart({
  data,
  gradient = "from-indigo-500 to-violet-400",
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
                    className="absolute inset-x-0 text-center text-[11px] font-semibold text-slate-200"
                    style={{ bottom: `calc(${pct}% + 5px)` }}
                  >
                    {d.display ?? formatNumber(d.value)}
                  </span>
                  <div
                    className={`absolute bottom-0 left-1/2 w-full max-w-9 -translate-x-1/2 rounded-t-lg bg-gradient-to-t ${gradient} ${
                      d.highlight ? "ring-2 ring-white/20" : "opacity-85"
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                </>
              ) : (
                <div className="absolute bottom-0 left-1/2 h-[3px] w-full max-w-9 -translate-x-1/2 rounded-full bg-white/[0.07]" />
              )}
            </div>
            <span
              className={`text-[11px] ${
                d.highlight ? "font-semibold text-slate-300" : "text-slate-500"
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
}: {
  data: DonutDatum[];
  centerLabel: string;
  centerValue: string;
}) {
  const total = data.reduce((s, d) => s + d.value, 0);
  let offset = 0;
  const segments = data
    .filter((d) => d.value > 0)
    .map((d) => {
      const pct = (d.value / total) * 100;
      const seg = { ...d, pct, offset };
      offset += pct;
      return seg;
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
            stroke="rgba(255,255,255,0.06)"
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
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            {centerLabel}
          </span>
          <span className="mt-0.5 max-w-[110px] truncate text-base font-bold text-slate-100">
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
              <span className="flex-1 truncate text-slate-300">{d.label}</span>
              <span className="text-xs tabular-nums text-slate-500">%{pct}</span>
              <span className="w-24 text-right text-xs font-semibold tabular-nums text-slate-200">
                {formatNumber(Math.round(d.value * 100) / 100)} ₺
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
