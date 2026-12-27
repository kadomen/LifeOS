import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  Dumbbell,
  ListChecks,
  Repeat2,
  Wallet,
} from "lucide-react";
import { toggleTask } from "@/actions/tasks";
import { toggleHabit } from "@/actions/habits";
import { BarChart } from "@/components/charts";
import {
  Badge,
  Card,
  EmptyState,
  SectionTitle,
  StatCard,
  type BadgeTone,
} from "@/components/ui";
import { PRIORITY_LABEL, workoutTypeInfo } from "@/lib/constants";
import {
  formatFull,
  formatShort,
  lastNDays,
  todayStr,
  weekDays,
  weekdayShort,
} from "@/lib/dates";
import { formatDuration, formatMoney, formatNumber } from "@/lib/format";
import {
  getActiveHabits,
  getFocusTasks,
  getHabitLogsBetween,
  getRecentTransactions,
  getStudyBetween,
  getTransactionsByMonth,
  getTasksCompletedOn,
  getWorkoutsBetween,
} from "@/lib/queries";
import type { TaskPriority } from "@/lib/types";

export const dynamic = "force-dynamic";

const PRIORITY_TONE: Record<TaskPriority, BadgeTone> = {
  yuksek: "rose",
  orta: "amber",
  dusuk: "slate",
};

function SeeAll({ href, label = "Tümü" }: { href: string; label?: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-400 transition hover:bg-white/[0.05] hover:text-indigo-300"
    >
      {label}
      <ArrowRight className="h-3.5 w-3.5" />
    </Link>
  );
}

export default async function DashboardPage() {
  const today = todayStr();
  const week = weekDays(today);
  const weekStart = week[0];
  const weekEnd = week[6];
  const month = today.slice(0, 7);

  const hour = new Date().getHours();
  const greeting =
    hour < 6 ? "İyi geceler" : hour < 12 ? "Günaydın" : hour < 18 ? "İyi günler" : "İyi akşamlar";

  const focusTasks = getFocusTasks(today, 6);
  const doneToday = getTasksCompletedOn(today);

  const habits = getActiveHabits();
  const habitLogs = getHabitLogsBetween(weekStart, weekEnd);
  const habitDone = new Set(habitLogs.map((l) => `${l.habit_id}|${l.date}`));
  const habitsDoneToday = habits.filter((h) => habitDone.has(`${h.id}|${today}`)).length;

  const weekWorkouts = getWorkoutsBetween(weekStart, weekEnd);
  const weekWorkoutMin = weekWorkouts.reduce((s, w) => s + w.duration_min, 0);

  const monthTx = getTransactionsByMonth(month);
  const income = monthTx.filter((t) => t.type === "gelir").reduce((s, t) => s + t.amount, 0);
  const expense = monthTx.filter((t) => t.type === "gider").reduce((s, t) => s + t.amount, 0);
  const net = income - expense;

  const weekStudy = getStudyBetween(weekStart, weekEnd);
  const studyMin = weekStudy.reduce((s, x) => s + x.duration_min, 0);

  const last7 = lastNDays(7, today);
  const studyLast7 = getStudyBetween(last7[0], last7[6]);
  const studyByDay = new Map<string, number>();
  for (const s of studyLast7) {
    studyByDay.set(s.date, (studyByDay.get(s.date) ?? 0) + s.duration_min);
  }
  const studyChart = last7.map((d) => ({
    label: weekdayShort(d).replace(".", ""),
    value: studyByDay.get(d) ?? 0,
    highlight: d === today,
  }));

  const recentTx = getRecentTransactions(5);
  const totalTasksToday = focusTasks.length + doneToday.length;

  return (
    <div className="animate-fade-up">
      {/* Karşılama */}
      <section className="relative mb-8 overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-indigo-600/25 via-violet-600/10 to-transparent p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-indigo-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-32 h-48 w-48 rounded-full bg-fuchsia-500/15 blur-3xl" />
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-300/80">
            {formatFull(today)}
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {greeting} 👋
          </h1>
          <p className="mt-2 max-w-xl text-sm text-slate-300/80">
            Bugünün özeti aşağıda. Küçük adımlar büyük fark yaratır — hadi başlayalım.
          </p>
        </div>
      </section>

      {/* Özet kartları */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Bugünkü Görevler"
          value={`${doneToday.length}/${totalTasksToday}`}
          hint="tamamlanan / odak görevi"
          icon={<ListChecks className="h-4 w-4" />}
          accent="sky"
          progress={{ value: doneToday.length, max: totalTasksToday }}
        />
        <StatCard
          label="Alışkanlıklar"
          value={`${habitsDoneToday}/${habits.length}`}
          hint="bugün tamamlanan"
          icon={<Repeat2 className="h-4 w-4" />}
          accent="emerald"
          progress={{ value: habitsDoneToday, max: habits.length }}
        />
        <StatCard
          label="Antrenman"
          value={
            <>
              {weekWorkouts.length}
              <span className="ml-1.5 text-sm font-medium text-slate-400">antrenman</span>
            </>
          }
          hint={`bu hafta · ${formatDuration(weekWorkoutMin)}`}
          icon={<Dumbbell className="h-4 w-4" />}
          accent="orange"
        />
        <StatCard
          label="Finans"
          value={formatMoney(net)}
          hint="bu ay net bakiye"
          icon={<Wallet className="h-4 w-4" />}
          accent={net >= 0 ? "emerald" : "rose"}
        />
        <StatCard
          label="Ders & Çalışma"
          value={
            <>
              {formatNumber(studyMin)}
              <span className="ml-1.5 text-sm font-medium text-slate-400">dk</span>
            </>
          }
          hint="bu hafta toplam"
          icon={<BookOpen className="h-4 w-4" />}
          accent="fuchsia"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Sol sütun */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <SectionTitle
              icon={<ListChecks className="h-[18px] w-[18px]" />}
              title="Bugünün Görevleri"
              subtitle="Bugüne ve gecikmiş açık görevler ile bugün tamamlananlar"
              action={<SeeAll href="/gorevler" />}
            />
            {focusTasks.length === 0 && doneToday.length === 0 ? (
              <EmptyState
                icon={<ListChecks className="h-5 w-5" />}
                title="Bugün için açık görev yok"
                description="Yeni bir görev ekleyerek güne başla ya da biraz nefes al."
                action={
                  <Link
                    href="/gorevler"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/15 px-3 py-1.5 text-xs font-medium text-indigo-300 ring-1 ring-indigo-400/20 transition hover:bg-indigo-500/25"
                  >
                    Görev ekle
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                }
              />
            ) : (
              <ul className="space-y-2">
                {[...focusTasks, ...doneToday].map((t) => {
                  const done = t.status === "tamamlandi";
                  return (
                    <li
                      key={t.id}
                      className="flex items-start gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] p-3.5 transition hover:bg-white/[0.04]"
                    >
                      <form action={toggleTask}>
                        <input type="hidden" name="id" value={t.id} />
                        <button
                          type="submit"
                          aria-label={done ? "Görevi geri al" : "Görevi tamamla"}
                          className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded-md border transition ${
                            done
                              ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-300"
                              : "border-white/20 text-transparent hover:border-indigo-400 hover:text-indigo-300"
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        </button>
                      </form>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm font-medium ${
                            done ? "text-slate-500 line-through" : "text-slate-100"
                          }`}
                        >
                          {t.title}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <Badge tone={PRIORITY_TONE[t.priority]}>
                            {PRIORITY_LABEL[t.priority]}
                          </Badge>
                          <Badge tone="slate">{t.category}</Badge>
                          {t.due_date && !done ? (
                            <Badge tone={t.due_date < today ? "rose" : "sky"}>
                              {t.due_date < today ? "Gecikmiş · " : ""}
                              {formatShort(t.due_date)}
                            </Badge>
                          ) : null}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card>
            <SectionTitle
              icon={<BookOpen className="h-[18px] w-[18px]" />}
              title="Son 7 Gün · Çalışma"
              subtitle="Günlük toplam ders süresi (dakika)"
              action={<SeeAll href="/ders" label="Derse git" />}
            />
            <BarChart data={studyChart} gradient="from-fuchsia-500 to-purple-400" unit="dk" />
          </Card>
        </div>

        {/* Sağ sütun */}
        <div className="space-y-6">
          <Card>
            <SectionTitle
              icon={<Repeat2 className="h-[18px] w-[18px]" />}
              title="Bugünün Alışkanlıkları"
              subtitle={`${habitsDoneToday}/${habits.length} tamamlandı`}
              action={<SeeAll href="/aliskanliklar" />}
            />
            {habits.length === 0 ? (
              <EmptyState
                icon={<Repeat2 className="h-5 w-5" />}
                title="Henüz alışkanlık yok"
                description="Takip etmek istediğin ilk alışkanlığı ekle."
              />
            ) : (
              <div className="space-y-2">
                {habits.map((h) => {
                  const done = habitDone.has(`${h.id}|${today}`);
                  return (
                    <form action={toggleHabit} key={h.id}>
                      <input type="hidden" name="habit_id" value={h.id} />
                      <input type="hidden" name="date" value={today} />
                      <button
                        type="submit"
                        className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                          done
                            ? "border-emerald-400/25 bg-emerald-500/10"
                            : "border-white/[0.05] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.04]"
                        }`}
                      >
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-lg"
                          style={{ backgroundColor: `${h.color}22` }}
                        >
                          {h.icon}
                        </span>
                        <span
                          className={`flex-1 text-sm font-medium ${
                            done ? "text-emerald-200" : "text-slate-200"
                          }`}
                        >
                          {h.name}
                        </span>
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition ${
                            done
                              ? "border-emerald-400 bg-emerald-500 text-white"
                              : "border-white/15 text-transparent"
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        </span>
                      </button>
                    </form>
                  );
                })}
              </div>
            )}
          </Card>

          <Card>
            <SectionTitle
              icon={<Dumbbell className="h-[18px] w-[18px]" />}
              title="Bu Haftanın Antrenmanları"
              subtitle={`${weekWorkouts.length} antrenman · ${formatDuration(weekWorkoutMin)}`}
              action={<SeeAll href="/antrenman" />}
            />
            {weekWorkouts.length === 0 ? (
              <EmptyState
                icon={<Dumbbell className="h-5 w-5" />}
                title="Bu hafta henüz antrenman yok"
                description="İlk antrenmanını kaydet, seriyi başlat."
              />
            ) : (
              <ul className="space-y-2">
                {weekWorkouts.slice(0, 4).map((w) => {
                  const info = workoutTypeInfo(w.type);
                  return (
                    <li
                      key={w.id}
                      className="flex items-center gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] px-3.5 py-3"
                    >
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-base"
                        style={{ backgroundColor: `${info.color}22` }}
                      >
                        {info.emoji}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-100">{w.title}</p>
                        <p className="text-xs text-slate-500">
                          {formatShort(w.date)} · {w.type}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-semibold text-orange-300">
                        {formatDuration(w.duration_min)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card>
            <SectionTitle
              icon={<Wallet className="h-[18px] w-[18px]" />}
              title="Son İşlemler"
              subtitle="En yeni gelir ve giderler"
              action={<SeeAll href="/finans" />}
            />
            {recentTx.length === 0 ? (
              <EmptyState
                icon={<Wallet className="h-5 w-5" />}
                title="Henüz işlem yok"
                description="İlk gelir veya giderini ekleyerek takibe başla."
              />
            ) : (
              <ul className="divide-y divide-white/[0.05]">
                {recentTx.map((t) => (
                  <li key={t.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                        t.type === "gelir"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-rose-500/15 text-rose-300"
                      }`}
                    >
                      {t.type === "gelir" ? "+" : "−"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-100">
                        {t.description || t.category}
                      </p>
                      <p className="text-xs text-slate-500">
                        {t.category} · {formatShort(t.date)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 text-sm font-semibold tabular-nums ${
                        t.type === "gelir" ? "text-emerald-300" : "text-rose-300"
                      }`}
                    >
                      {t.type === "gelir" ? "+" : "−"}
                      {formatMoney(t.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
