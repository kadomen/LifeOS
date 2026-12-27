import type { Metadata } from "next";
import { Activity, CalendarRange, Dumbbell, Flame, Plus, Timer } from "lucide-react";
import { createWorkout, deleteWorkout } from "@/actions/workouts";
import { BarChart } from "@/components/charts";
import { DeleteButton } from "@/components/DeleteButton";
import { SubmitButton } from "@/components/SubmitButton";
import {
  Badge,
  Card,
  EmptyState,
  PageHeader,
  SectionTitle,
  StatCard,
  btnPrimary,
  inputCls,
  labelCls,
  selectCls,
} from "@/components/ui";
import {
  WORKOUT_INTENSITIES,
  WORKOUT_TYPES,
  workoutTypeInfo,
} from "@/lib/constants";
import {
  formatShort,
  lastNDays,
  todayStr,
  weekDays,
  weekdayShort,
} from "@/lib/dates";
import { formatDuration, formatNumber } from "@/lib/format";
import { getWorkouts } from "@/lib/queries";

export const metadata: Metadata = { title: "Antrenman" };
export const dynamic = "force-dynamic";

const INTENSITY_TONE: Record<string, "emerald" | "amber" | "rose"> = {
  Hafif: "emerald",
  Orta: "amber",
  Yüksek: "rose",
};

export default async function WorkoutsPage() {
  const today = todayStr();
  const week = weekDays(today);
  const weekStart = week[0];
  const weekEnd = week[6];

  const allWorkouts = getWorkouts(500);
  const weekWorkouts = allWorkouts.filter((w) => w.date >= weekStart && w.date <= weekEnd);

  const weekMin = weekWorkouts.reduce((s, w) => s + w.duration_min, 0);
  const weekCal = weekWorkouts.reduce((s, w) => s + w.calories, 0);
  const allMin = allWorkouts.reduce((s, w) => s + w.duration_min, 0);

  const last7 = lastNDays(7, today);
  const minByDay = new Map<string, number>();
  for (const w of allWorkouts) {
    if (last7.includes(w.date)) {
      minByDay.set(w.date, (minByDay.get(w.date) ?? 0) + w.duration_min);
    }
  }
  const chartData = last7.map((d) => ({
    label: weekdayShort(d).replace(".", ""),
    value: minByDay.get(d) ?? 0,
    highlight: d === today,
  }));

  // Bu haftanın tür dağılımı
  const typeTotals = new Map<string, number>();
  for (const w of weekWorkouts) {
    typeTotals.set(w.type, (typeTotals.get(w.type) ?? 0) + w.duration_min);
  }
  const typeRows = [...typeTotals.entries()]
    .map(([type, min]) => ({ info: workoutTypeInfo(type), min }))
    .sort((a, b) => b.min - a.min);
  const maxTypeMin = Math.max(1, ...typeRows.map((r) => r.min));

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Antrenman"
        description="Hareket et, güçlen ve gelişimini kaydet."
        icon={<Dumbbell className="h-6 w-6" />}
        accent="orange"
      />

      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Bu Hafta Antrenman"
          value={
            <>
              {weekWorkouts.length}
              <span className="ml-1.5 text-sm font-medium text-slate-400">kez</span>
            </>
          }
          hint={`toplam ${formatDuration(weekMin)}`}
          icon={<CalendarRange className="h-4 w-4" />}
          accent="orange"
        />
        <StatCard
          label="Bu Hafta Süre"
          value={formatDuration(weekMin)}
          hint="haftalık toplam süre"
          icon={<Timer className="h-4 w-4" />}
          accent="sky"
        />
        <StatCard
          label="Bu Hafta Kalori"
          value={
            <>
              {formatNumber(weekCal)}
              <span className="ml-1.5 text-sm font-medium text-slate-400">kcal</span>
            </>
          }
          hint="tahmini yakılan"
          icon={<Flame className="h-4 w-4" />}
          accent="rose"
        />
        <StatCard
          label="Toplam Antrenman"
          value={allWorkouts.length}
          hint={`tüm zamanlar · ${formatDuration(allMin)}`}
          icon={<Activity className="h-4 w-4" />}
          accent="emerald"
        />
      </div>

      {/* Yeni antrenman */}
      <Card className="mb-6">
        <h2 className="mb-4 text-base font-semibold text-slate-100">Yeni Antrenman Kaydet</h2>
        <form action={createWorkout} className="grid grid-cols-2 gap-4 lg:grid-cols-12">
          <div className="col-span-2 lg:col-span-3">
            <label htmlFor="w-title" className={labelCls}>
              Antrenman Adı
            </label>
            <input
              id="w-title"
              name="title"
              required
              maxLength={100}
              placeholder="Örn. İtiş günü / 5K koşu"
              className={inputCls}
            />
          </div>
          <div className="lg:col-span-2">
            <label htmlFor="w-type" className={labelCls}>
              Tür
            </label>
            <select id="w-type" name="type" className={selectCls} defaultValue="Güç">
              {WORKOUT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.emoji} {t.value}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-2">
            <label htmlFor="w-date" className={labelCls}>
              Tarih
            </label>
            <input id="w-date" name="date" type="date" defaultValue={today} className={inputCls} />
          </div>
          <div className="lg:col-span-1">
            <label htmlFor="w-duration" className={labelCls}>
              Süre (dk)
            </label>
            <input
              id="w-duration"
              name="duration_min"
              type="number"
              min={1}
              max={1440}
              required
              placeholder="45"
              className={inputCls}
            />
          </div>
          <div className="lg:col-span-1">
            <label htmlFor="w-cal" className={labelCls}>
              Kalori
            </label>
            <input
              id="w-cal"
              name="calories"
              type="number"
              min={0}
              max={20000}
              placeholder="300"
              className={inputCls}
            />
          </div>
          <div className="lg:col-span-1">
            <label htmlFor="w-intensity" className={labelCls}>
              Şiddet
            </label>
            <select id="w-intensity" name="intensity" className={selectCls} defaultValue="Orta">
              {WORKOUT_INTENSITIES.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
          </div>
          <div className="col-span-2 lg:col-span-2">
            <label htmlFor="w-notes" className={labelCls}>
              Not <span className="normal-case text-slate-600">(opsiyonel)</span>
            </label>
            <input
              id="w-notes"
              name="notes"
              maxLength={300}
              placeholder="Setler, hisler, detaylar..."
              className={inputCls}
            />
          </div>
          <div className="col-span-2 flex items-end">
            <SubmitButton className={`${btnPrimary} w-full`} pendingText="Kaydediliyor...">
              <Plus className="h-4 w-4" />
              Kaydet
            </SubmitButton>
          </div>
        </form>
      </Card>

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle
            icon={<Timer className="h-[18px] w-[18px]" />}
            title="Son 7 Gün"
            subtitle="Günlük antrenman süresi (dakika)"
          />
          <BarChart data={chartData} gradient="from-orange-500 to-amber-400" unit="dk" />
        </Card>
        <Card>
          <SectionTitle
            icon={<Activity className="h-[18px] w-[18px]" />}
            title="Bu Hafta Tür Dağılımı"
            subtitle="Antrenman türüne göre toplam süre"
          />
          {typeRows.length === 0 ? (
            <EmptyState
              icon={<Dumbbell className="h-5 w-5" />}
              title="Bu hafta veri yok"
              description="Bir antrenman kaydettiğinde dağılım burada görünecek."
            />
          ) : (
            <ul className="space-y-4">
              {typeRows.map(({ info, min }) => (
                <li key={info.value}>
                  <div className="mb-1.5 flex items-center gap-2 text-sm">
                    <span>{info.emoji}</span>
                    <span className="flex-1 font-medium text-slate-200">{info.value}</span>
                    <span className="text-xs font-semibold tabular-nums text-slate-400">
                      {formatDuration(min)}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(6, Math.round((min / maxTypeMin) * 100))}%`,
                        backgroundColor: info.color,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Geçmiş */}
      <Card>
        <SectionTitle
          icon={<Dumbbell className="h-[18px] w-[18px]" />}
          title="Antrenman Geçmişi"
          subtitle={`${allWorkouts.length} kayıt`}
        />
        {allWorkouts.length === 0 ? (
          <EmptyState
            icon={<Dumbbell className="h-5 w-5" />}
            title="Henüz antrenman kaydı yok"
            description="İlk antrenmanını yukarıdaki formdan ekle; ilerlemen burada listelenecek."
          />
        ) : (
          <ul className="space-y-2.5">
            {allWorkouts.slice(0, 15).map((w) => {
              const info = workoutTypeInfo(w.type);
              return (
                <li
                  key={w.id}
                  className="flex items-start gap-4 rounded-xl border border-white/[0.05] bg-white/[0.02] p-4 transition hover:bg-white/[0.04]"
                >
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg"
                    style={{
                      backgroundColor: `${info.color}22`,
                      boxShadow: `inset 0 0 0 1px ${info.color}44`,
                    }}
                  >
                    {info.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <p className="text-sm font-semibold text-slate-100">{w.title}</p>
                      <span className="text-xs text-slate-500">· {formatShort(w.date)}</span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <Badge tone="orange">{w.type}</Badge>
                      <Badge tone={INTENSITY_TONE[w.intensity] ?? "slate"}>
                        {w.intensity} şiddet
                      </Badge>
                      {w.duration_min > 0 ? (
                        <Badge tone="sky">
                          <Timer className="h-3 w-3" />
                          {formatDuration(w.duration_min)}
                        </Badge>
                      ) : null}
                      {w.calories > 0 ? (
                        <Badge tone="rose">
                          <Flame className="h-3 w-3" />
                          {formatNumber(w.calories)} kcal
                        </Badge>
                      ) : null}
                    </div>
                    {w.notes ? (
                      <p className="mt-2 text-xs leading-relaxed text-slate-400">{w.notes}</p>
                    ) : null}
                  </div>
                  <DeleteButton
                    action={deleteWorkout}
                    fields={{ id: w.id }}
                    confirmText={`"${w.title}" antrenman kaydını silmek istediğine emin misin?`}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
