import type { Metadata } from "next";
import { CalendarCheck2, Check, Flame, Plus, Repeat2, Target } from "lucide-react";
import { createHabit, deleteHabit, toggleHabit } from "@/actions/habits";
import { DeleteButton } from "@/components/DeleteButton";
import { SubmitButton } from "@/components/SubmitButton";
import {
  Badge,
  Card,
  EmptyState,
  PageHeader,
  StatCard,
  btnPrimary,
  inputCls,
  labelCls,
  selectCls,
} from "@/components/ui";
import { HABIT_COLORS, HABIT_EMOJIS } from "@/lib/constants";
import { addDays, todayStr, weekDays, weekdayShort } from "@/lib/dates";
import { getActiveHabits, getAllHabitLogs } from "@/lib/queries";

export const metadata: Metadata = { title: "Alışkanlıklar" };
export const dynamic = "force-dynamic";

function computeStreak(dates: Set<string>, today: string): number {
  let cursor = dates.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (dates.has(cursor)) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export default async function HabitsPage() {
  const today = todayStr();
  const week = weekDays(today);
  const weekStart = week[0];
  const weekEnd = week[6];

  const habits = getActiveHabits();
  const allLogs = getAllHabitLogs();

  const datesByHabit = new Map<number, Set<string>>();
  for (const log of allLogs) {
    let set = datesByHabit.get(log.habit_id);
    if (!set) {
      set = new Set();
      datesByHabit.set(log.habit_id, set);
    }
    set.add(log.date);
  }

  const stats = habits.map((h) => {
    const dates = datesByHabit.get(h.id) ?? new Set<string>();
    const weekCount = week.filter((d) => dates.has(d)).length;
    const doneToday = dates.has(today);
    const streak = computeStreak(dates, today);
    const total = dates.size;
    return { habit: h, dates, weekCount, doneToday, streak, total };
  });

  const doneTodayCount = stats.filter((s) => s.doneToday).length;
  const longestStreak = stats.reduce((m, s) => Math.max(m, s.streak), 0);
  const weekCheckins = stats.reduce((sum, s) => sum + s.weekCount, 0);

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Alışkanlıklar"
        description="Küçük günlük adımlarla kalıcı değişim oluştur."
        icon={<Repeat2 className="h-6 w-6" />}
        accent="emerald"
      />

      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Aktif Alışkanlık"
          value={habits.length}
          hint="takip edilen"
          icon={<Target className="h-4 w-4" />}
          accent="emerald"
        />
        <StatCard
          label="Bugün Tamamlanan"
          value={`${doneTodayCount}/${habits.length}`}
          hint="bugünkü işaretlemeler"
          icon={<Check className="h-4 w-4" />}
          accent="indigo"
          progress={{ value: doneTodayCount, max: habits.length }}
        />
        <StatCard
          label="En Uzun Seri"
          value={
            <>
              {longestStreak}
              <span className="ml-1.5 text-sm font-medium text-slate-400">gün</span>
            </>
          }
          hint="kesintisiz devam eden"
          icon={<Flame className="h-4 w-4" />}
          accent={longestStreak > 0 ? "amber" : "indigo"}
        />
        <StatCard
          label="Bu Hafta İşaretleme"
          value={weekCheckins}
          hint="tüm alışkanlıklar"
          icon={<CalendarCheck2 className="h-4 w-4" />}
          accent="sky"
        />
      </div>

      {/* Yeni alışkanlık */}
      <Card className="mb-6">
        <h2 className="mb-4 text-base font-semibold text-slate-100">Yeni Alışkanlık Ekle</h2>
        <form action={createHabit} className="grid grid-cols-2 gap-4 lg:grid-cols-12">
          <div className="col-span-2 lg:col-span-4">
            <label htmlFor="habit-name" className={labelCls}>
              Alışkanlık Adı
            </label>
            <input
              id="habit-name"
              name="name"
              required
              maxLength={80}
              placeholder="Örn. Günde 2 litre su iç"
              className={inputCls}
            />
          </div>
          <div className="lg:col-span-2">
            <label htmlFor="habit-icon" className={labelCls}>
              Simge
            </label>
            <select id="habit-icon" name="icon" className={selectCls} defaultValue="🎯">
              {HABIT_EMOJIS.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-2">
            <label htmlFor="habit-color" className={labelCls}>
              Renk
            </label>
            <select id="habit-color" name="color" className={selectCls} defaultValue="#6366f1">
              {HABIT_COLORS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-2">
            <label htmlFor="habit-target" className={labelCls}>
              Haftalık Hedef
            </label>
            <select id="habit-target" name="target_per_week" className={selectCls} defaultValue="7">
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <option key={n} value={n}>
                  Haftada {n} gün
                </option>
              ))}
            </select>
          </div>
          <div className="col-span-2 flex items-end lg:col-span-2">
            <SubmitButton className={`${btnPrimary} w-full`} pendingText="Ekleniyor...">
              <Plus className="h-4 w-4" />
              Ekle
            </SubmitButton>
          </div>
        </form>
      </Card>

      {/* Liste */}
      {stats.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Repeat2 className="h-5 w-5" />}
            title="Henüz alışkanlık eklemedin"
            description="Su içmek, kitap okumak, spor yapmak... Takip etmek istediğin ilk alışkanlığı yukarıdan ekle."
          />
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {stats.map(({ habit, dates, weekCount, streak, total }) => {
            const targetPct = Math.min(100, Math.round((weekCount / habit.target_per_week) * 100));
            const reached = weekCount >= habit.target_per_week;
            return (
              <Card key={habit.id} className="flex flex-col">
                <div className="mb-4 flex items-start gap-3">
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl"
                    style={{
                      backgroundColor: `${habit.color}22`,
                      boxShadow: `inset 0 0 0 1px ${habit.color}44`,
                    }}
                  >
                    {habit.icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-base font-semibold text-slate-100">
                      {habit.name}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {streak > 0 ? (
                        <Badge tone="amber">
                          <Flame className="h-3 w-3" />
                          {streak} gün seri
                        </Badge>
                      ) : (
                        <Badge tone="slate">Henüz seri yok</Badge>
                      )}
                      <Badge tone="slate">Toplam {total}</Badge>
                    </div>
                  </div>
                  <DeleteButton
                    action={deleteHabit}
                    fields={{ id: habit.id }}
                    confirmText={`"${habit.name}" alışkanlığını ve tüm kayıtlarını silmek istediğine emin misin?`}
                  />
                </div>

                {/* Haftalık ilerleme */}
                <div className="mb-4">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-slate-400">
                      Bu hafta{" "}
                      <span className="font-semibold text-slate-200">
                        {weekCount}/{habit.target_per_week}
                      </span>
                    </span>
                    <span className={reached ? "font-medium text-emerald-300" : "text-slate-500"}>
                      {reached ? "Hedefe ulaşıldı 🎉" : `Hedefe ${habit.target_per_week - weekCount} gün kaldı`}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${targetPct}%`,
                        background: `linear-gradient(90deg, ${habit.color}, ${habit.color}aa)`,
                      }}
                    />
                  </div>
                </div>

                {/* 7 günlük ızgara */}
                <div className="mt-auto grid grid-cols-7 gap-2">
                  {week.map((d) => {
                    const done = dates.has(d);
                    const isToday = d === today;
                    const isFuture = d > today;
                    const label = weekdayShort(d).replace(".", "");
                    return (
                      <form action={toggleHabit} key={d} className="flex flex-col items-center gap-1.5">
                        <input type="hidden" name="habit_id" value={habit.id} />
                        <input type="hidden" name="date" value={d} />
                        <span
                          className={`text-[10px] font-semibold uppercase tracking-wide ${
                            isToday ? "text-indigo-300" : "text-slate-500"
                          }`}
                        >
                          {label}
                        </span>
                        <button
                          type="submit"
                          disabled={isFuture}
                          aria-label={`${habit.name} — ${d}`}
                          title={isFuture ? "Gelecek günler işaretlenemez" : d}
                          className={`flex h-9 w-full items-center justify-center rounded-xl border text-xs font-semibold transition ${
                            done
                              ? "text-white shadow-lg"
                              : isFuture
                                ? "cursor-not-allowed border-white/[0.04] bg-white/[0.01] text-slate-700"
                                : isToday
                                  ? "border-indigo-400/50 bg-indigo-500/10 text-indigo-200 hover:bg-indigo-500/20"
                                  : "border-white/[0.08] bg-white/[0.02] text-slate-500 hover:border-white/20 hover:bg-white/[0.05] hover:text-slate-300"
                          }`}
                          style={
                            done
                              ? {
                                  backgroundColor: habit.color,
                                  borderColor: habit.color,
                                  boxShadow: `0 6px 16px -6px ${habit.color}aa`,
                                }
                              : undefined
                          }
                        >
                          {done ? <Check className="h-4 w-4" strokeWidth={3} /> : d.slice(8)}
                        </button>
                      </form>
                    );
                  })}
                </div>
                <p className="mt-3 text-center text-[11px] text-slate-600">
                  {weekStart.slice(8)} – {weekEnd.slice(8)} {formatMonthShort(weekEnd)}
                </p>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function formatMonthShort(dateStr: string): string {
  const months = [
    "Ocak",
    "Şubat",
    "Mart",
    "Nisan",
    "Mayıs",
    "Haziran",
    "Temmuz",
    "Ağustos",
    "Eylül",
    "Ekim",
    "Kasım",
    "Aralık",
  ];
  const m = Number(dateStr.slice(5, 7));
  return months[m - 1] ?? "";
}
