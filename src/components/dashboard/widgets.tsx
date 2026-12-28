import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  Check,
  CheckCircle2,
  CircleCheck,
  Clock,
  Dumbbell,
  Flame,
  ListChecks,
  NotebookPen,
  Plus,
  Repeat2,
  Target,
  Timer,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { toggleHabit } from "@/actions/habits";
import { toggleTask } from "@/actions/tasks";
import { DualBarChart, type DualBarDatum } from "@/components/charts";
import { Badge, Card, EmptyState, SectionTitle, type BadgeTone } from "@/components/ui";
import { PRIORITY_LABEL, noteColorHex, workoutTypeInfo } from "@/lib/constants";
import { addDays, formatShort, todayStr, weekDays, weekdayShort } from "@/lib/dates";
import { formatDuration, formatNumber } from "@/lib/format";
import type { Goal, Habit, HabitLog, Task, Workout } from "@/lib/types";

const PRIORITY_TONE: Record<Task["priority"], BadgeTone> = {
  yuksek: "rose",
  orta: "amber",
  dusuk: "slate",
};

/* ------------------------------ Bugünün görevleri ----------------------------- */

export function TasksWidget({
  tasks,
  openCount,
}: {
  tasks: Task[];
  openCount: number;
}) {
  const today = todayStr();
  return (
    <Card className="flex h-full flex-col">
      <SectionTitle
        icon={<ListChecks className="h-[18px] w-[18px]" />}
        title="Bugünün Görevleri"
        subtitle="Odaklanman gereken açık işler"
        action={
          <Link
            href="/gorevler"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary-soft transition hover:text-ink"
          >
            Tümü <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />
      {tasks.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="h-5 w-5" />}
          title="Bugün için açık görev yok"
          description="Yeni bir görev ekleyerek gününü planlayabilirsin."
          action={
            <Link
              href="/gorevler"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#7c4ff2]"
            >
              <Plus className="h-3.5 w-3.5" /> Görev Ekle
            </Link>
          }
        />
      ) : (
        <>
          <ul className="divide-y divide-line/50">
            {tasks.map((t) => {
              const overdue = !!t.due_date && t.due_date < today;
              const dueToday = t.due_date === today;
              return (
                <li key={t.id} className="group flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                  <form action={toggleTask} className="pt-0.5">
                    <input type="hidden" name="id" value={t.id} />
                    <button
                      type="submit"
                      aria-label={`${t.title} görevini tamamla`}
                      title="Tamamla"
                      className="flex h-5 w-5 items-center justify-center rounded-md border border-line text-transparent transition hover:border-primary hover:bg-primary/15 hover:text-primary-soft"
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </button>
                  </form>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{t.title}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <Badge tone={PRIORITY_TONE[t.priority]}>{PRIORITY_LABEL[t.priority]}</Badge>
                      <Badge tone="slate">{t.category}</Badge>
                      {t.due_date ? (
                        <Badge tone={overdue ? "rose" : dueToday ? "sky" : "slate"}>
                          <CalendarClock className="h-3 w-3" />
                          {overdue
                            ? `Gecikmiş · ${formatShort(t.due_date)}`
                            : dueToday
                              ? "Bugün"
                              : formatShort(t.due_date)}
                        </Badge>
                      ) : null}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          {openCount > tasks.length ? (
            <p className="mt-4 border-t border-line/50 pt-3 text-xs text-muted">
              ve {openCount - tasks.length} görev daha…
            </p>
          ) : null}
        </>
      )}
    </Card>
  );
}

/* ------------------------------ Alışkanlık takibi ----------------------------- */

export function HabitsWidget({
  habits,
  logs,
}: {
  habits: Habit[];
  logs: HabitLog[];
}) {
  const today = todayStr();
  const week = weekDays(today);
  const doneToday = new Set(logs.filter((l) => l.date === today).map((l) => l.habit_id));
  const logSet = new Set(logs.map((l) => `${l.habit_id}:${l.date}`));
  const totalToday = habits.length;
  const doneCount = habits.filter((h) => doneToday.has(h.id)).length;

  return (
    <Card className="flex h-full flex-col">
      <SectionTitle
        icon={<Repeat2 className="h-[18px] w-[18px]" />}
        title="Alışkanlık Takibi"
        subtitle={totalToday > 0 ? `Bugün ${doneCount}/${totalToday} tamamlandı` : "Günlük rutinlerin"}
        action={
          <Link
            href="/aliskanliklar"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary-soft transition hover:text-ink"
          >
            Tümü <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />
      {habits.length === 0 ? (
        <EmptyState
          icon={<Repeat2 className="h-5 w-5" />}
          title="Henüz alışkanlık yok"
          description="Küçük günlük rutinlerle başla; istikrar zamanla gelir."
          action={
            <Link
              href="/aliskanliklar"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#7c4ff2]"
            >
              <Plus className="h-3.5 w-3.5" /> Alışkanlık Ekle
            </Link>
          }
        />
      ) : (
        <ul className="space-y-2.5">
          {habits.slice(0, 6).map((h) => {
            const done = doneToday.has(h.id);
            return (
              <li
                key={h.id}
                className="flex items-center gap-3 rounded-xl border border-line/50 bg-surface/40 px-3 py-2.5"
              >
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-base ring-1 ring-line/70"
                  style={{ backgroundColor: `${h.color}1f` }}
                  aria-hidden="true"
                >
                  {h.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-ink">{h.name}</p>
                  <div className="mt-1 flex gap-1">
                    {week.map((d) => {
                      const active = logSet.has(`${h.id}:${d}`);
                      const future = d > today;
                      return (
                        <span
                          key={d}
                          title={`${weekdayShort(d)} ${formatShort(d)}`}
                          className={`h-1.5 flex-1 rounded-full ${
                            active
                              ? "bg-primary"
                              : future
                                ? "bg-line/40"
                                : d === today
                                  ? "bg-line"
                                  : "bg-line/70"
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
                <form action={toggleHabit}>
                  <input type="hidden" name="habit_id" value={h.id} />
                  <input type="hidden" name="date" value={today} />
                  <button
                    type="submit"
                    aria-label={done ? `${h.name} işaretini kaldır` : `${h.name} alışkanlığını işaretle`}
                    title={done ? "Geri al" : "Bugün yapıldı olarak işaretle"}
                    className={`flex h-7 w-7 items-center justify-center rounded-lg border transition ${
                      done
                        ? "border-positive/50 bg-positive/15 text-positive"
                        : "border-line text-muted hover:border-primary hover:text-primary-soft"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </button>
                </form>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

/* ------------------------------- Haftalık aktivite ----------------------------- */

export function WeeklyActivityWidget({
  data,
  weekStudyMin,
  weekWorkoutMin,
}: {
  data: DualBarDatum[];
  weekStudyMin: number;
  weekWorkoutMin: number;
}) {
  const hasData = data.some((d) => d.a > 0 || d.b > 0);
  return (
    <Card className="flex h-full flex-col">
      <SectionTitle
        icon={<Clock className="h-[18px] w-[18px]" />}
        title="Haftalık Aktivite"
        subtitle={`Bu hafta ${formatDuration(weekStudyMin)} ders · ${formatDuration(weekWorkoutMin)} antrenman`}
        action={
          <Link
            href="/analiz"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary-soft transition hover:text-ink"
          >
            Analiz <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />
      {hasData ? (
        <DualBarChart
          data={data}
          aLabel="Ders (dk)"
          bLabel="Antrenman (dk)"
          aGradient="from-primary to-primary-soft"
          bGradient="from-accent to-[#60a5fa]"
          heightClass="h-44"
        />
      ) : (
        <EmptyState
          icon={<Clock className="h-5 w-5" />}
          title="Bu hafta henüz aktivite yok"
          description="Ders çalışması veya antrenman kaydettiğinde grafik burada oluşur."
        />
      )}
    </Card>
  );
}

/* -------------------------------- Yaklaşanlar --------------------------------- */

export type UpcomingItem = {
  id: string;
  title: string;
  date: string;
  kind: "task" | "goal";
  href: string;
};

export function UpcomingWidget({ items }: { items: UpcomingItem[] }) {
  const today = todayStr();
  const tomorrow = addDays(today, 1);

  return (
    <Card className="flex h-full flex-col">
      <SectionTitle
        icon={<CalendarClock className="h-[18px] w-[18px]" />}
        title="Yaklaşan Etkinlikler"
        subtitle="Teslim tarihleri ve hedef son günleri"
        action={
          <Link
            href="/takvim"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary-soft transition hover:text-ink"
          >
            Takvim <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />
      {items.length === 0 ? (
        <EmptyState
          icon={<CalendarClock className="h-5 w-5" />}
          title="Yaklaşan bir etkinlik yok"
          description="Son tarihli görevler ve hedefler burada görünür."
        />
      ) : (
        <ul className="space-y-2">
          {items.map((item) => {
            const isToday = item.date === today;
            const isTomorrow = item.date === tomorrow;
            const label = isToday
              ? "Bugün"
              : isTomorrow
                ? "Yarın"
                : formatShort(item.date);
            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className="group flex items-center gap-3 rounded-xl border border-line/50 bg-surface/40 px-3 py-2.5 transition hover:border-primary/35 hover:bg-elevated/60"
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-lg text-[11px] font-semibold ring-1 ${
                      isToday
                        ? "bg-primary/15 text-primary-soft ring-primary/30"
                        : "bg-elevated text-muted ring-line/70"
                    }`}
                  >
                    {formatShort(item.date).split(" ")[0]}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium text-ink">
                      {item.title}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-muted">
                      {item.kind === "goal" ? "Hedef son günü" : "Görev teslimi"} · {label}
                    </span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted/50 transition group-hover:translate-x-0.5 group-hover:text-primary-soft" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

/* ------------------------------- Hedef ilerlemesi ------------------------------ */

function goalPct(g: Goal): number {
  if (g.target_value <= 0) return 0;
  return Math.min(100, Math.round((g.current_value / g.target_value) * 100));
}

export function GoalsWidget({ goals }: { goals: Goal[] }) {
  const active = goals.filter((g) => g.status === "aktif");
  const finished = goals.filter((g) => g.status === "tamamlandi");
  const shown = [...active, ...finished].slice(0, 4);

  return (
    <Card className="flex h-full flex-col">
      <SectionTitle
        icon={<Target className="h-[18px] w-[18px]" />}
        title="Hedef İlerlemesi"
        subtitle={
          goals.length > 0
            ? `${active.length} aktif · ${finished.length} tamamlanan hedef`
            : "Uzun vadeli hedeflerin"
        }
        action={
          <Link
            href="/hedefler"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary-soft transition hover:text-ink"
          >
            Tümü <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />
      {shown.length === 0 ? (
        <EmptyState
          icon={<Target className="h-5 w-5" />}
          title="Henüz hedef yok"
          description="İlk hedefini oluştur ve ilerlemeni adım adım takip et."
          action={
            <Link
              href="/hedefler"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#7c4ff2]"
            >
              <Plus className="h-3.5 w-3.5" /> Hedef Ekle
            </Link>
          }
        />
      ) : (
        <ul className="space-y-4">
          {shown.map((g) => {
            const pct = g.status === "tamamlandi" ? 100 : goalPct(g);
            return (
              <li key={g.id}>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <p className="truncate text-[13px] font-medium text-ink">{g.title}</p>
                  <span
                    className={`shrink-0 text-xs font-semibold tabular-nums ${
                      g.status === "tamamlandi" ? "text-positive" : "text-primary-soft"
                    }`}
                  >
                    %{pct}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-line/60">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${
                      g.status === "tamamlandi"
                        ? "from-positive to-[#6ee7b7]"
                        : "from-primary to-accent"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-muted">
                  {formatNumber(g.current_value)} / {formatNumber(g.target_value)} {g.unit}
                  {g.deadline ? ` · ${formatShort(g.deadline)}` : ""}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

/* ------------------------------- Ders istatistikleri --------------------------- */

export function StudyStatsWidget({
  todayMin,
  weekMin,
  totalMin,
  subjects,
}: {
  todayMin: number;
  weekMin: number;
  totalMin: number;
  subjects: { subject: string; minutes: number }[];
}) {
  const top = subjects.slice(0, 4);
  const max = Math.max(1, ...top.map((s) => s.minutes));

  return (
    <Card className="flex h-full flex-col">
      <SectionTitle
        icon={<Timer className="h-[18px] w-[18px]" />}
        title="Ders İstatistikleri"
        subtitle="Çalışma süresi özeti"
        action={
          <Link
            href="/ders"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary-soft transition hover:text-ink"
          >
            Ders <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "Bugün", value: todayMin },
          { label: "Bu hafta", value: weekMin },
          { label: "Toplam", value: totalMin },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-line/50 bg-surface/40 px-3 py-2.5 text-center"
          >
            <p className="text-base font-semibold tabular-nums text-ink">
              {s.value > 0 ? formatDuration(s.value) : "—"}
            </p>
            <p className="mt-0.5 text-[11px] text-muted">{s.label}</p>
          </div>
        ))}
      </div>
      {top.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-line/70 px-4 py-5 text-center text-xs leading-relaxed text-muted">
          Henüz çalışma kaydı yok. Ders sayfasından ilk seansını ekleyebilirsin.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {top.map((s) => (
            <li key={s.subject}>
              <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-medium text-ink/90">{s.subject}</span>
                <span className="shrink-0 tabular-nums text-muted">
                  {formatDuration(s.minutes)}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-line/60">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                  style={{ width: `${Math.max(4, Math.round((s.minutes / max) * 100))}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/* --------------------------- Haftalık antrenman özeti -------------------------- */

export function WorkoutsWidget({
  weekCount,
  weekMin,
  weekCal,
  recent,
}: {
  weekCount: number;
  weekMin: number;
  weekCal: number;
  recent: Workout[];
}) {
  return (
    <Card className="flex h-full flex-col">
      <SectionTitle
        icon={<Dumbbell className="h-[18px] w-[18px]" />}
        title="Haftalık Antrenman"
        subtitle="Bu haftanın hareket özeti"
        action={
          <Link
            href="/antrenman"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary-soft transition hover:text-ink"
          >
            Tümü <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "Antrenman", value: `${weekCount}` },
          { label: "Süre", value: weekMin > 0 ? formatDuration(weekMin) : "—" },
          { label: "Kalori", value: weekCal > 0 ? formatNumber(weekCal) : "—" },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-line/50 bg-surface/40 px-3 py-2.5 text-center"
          >
            <p className="text-base font-semibold tabular-nums text-ink">{s.value}</p>
            <p className="mt-0.5 text-[11px] text-muted">{s.label}</p>
          </div>
        ))}
      </div>
      {recent.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-line/70 px-4 py-5 text-center text-xs leading-relaxed text-muted">
          Henüz antrenman kaydı yok. İlk idmanını ekleyerek başla.
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {recent.map((w) => {
            const info = workoutTypeInfo(w.type);
            return (
              <li
                key={w.id}
                className="flex items-center gap-3 rounded-xl border border-line/50 bg-surface/40 px-3 py-2.5"
              >
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-base ring-1 ring-line/70"
                  style={{ backgroundColor: `${info.color}1f` }}
                  aria-hidden="true"
                >
                  {info.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-ink">{w.title}</p>
                  <p className="mt-0.5 text-[11px] text-muted">
                    {w.type} · {formatShort(w.date)}
                    {w.duration_min > 0 ? ` · ${formatDuration(w.duration_min)}` : ""}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

/* -------------------------------- Son aktiviteler ----------------------------- */

export type ActivityKind = "task" | "workout" | "study" | "finance" | "note";

export type ActivityItem = {
  id: string;
  kind: ActivityKind;
  title: string;
  meta: string;
  amount?: string;
  tone?: "positive" | "negative" | "default";
};

const ACTIVITY_META: Record<
  ActivityKind,
  { icon: typeof Check; className: string; label: string }
> = {
  task: { icon: CheckCircle2, className: "bg-positive/10 text-positive ring-positive/20", label: "Görev" },
  workout: { icon: Dumbbell, className: "bg-warning/10 text-warning ring-warning/20", label: "Antrenman" },
  study: { icon: NotebookPen, className: "bg-primary/12 text-primary-soft ring-primary/25", label: "Ders" },
  finance: { icon: Wallet, className: "bg-accent/12 text-[#60a5fa] ring-accent/25", label: "Finans" },
  note: { icon: Flame, className: "bg-elevated text-muted ring-line/70", label: "Not" },
};

export function RecentActivityWidget({ items }: { items: ActivityItem[] }) {
  return (
    <Card className="h-full">
      <SectionTitle
        icon={<Flame className="h-[18px] w-[18px]" />}
        title="Son Aktiviteler"
        subtitle="Tüm modüllerden en güncel hareketler"
      />
      {items.length === 0 ? (
        <EmptyState
          icon={<Flame className="h-5 w-5" />}
          title="Henüz aktivite yok"
          description="Görev tamamladığında, ders çalıştığında veya işlem eklediğinde burada görünür."
        />
      ) : (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {items.map((item) => {
            const style = ACTIVITY_META[item.kind];
            const Icon = style.icon;
            return (
              <li
                key={item.id}
                className="flex items-start gap-3 rounded-xl border border-line/50 bg-surface/40 px-3 py-3 transition hover:border-line hover:bg-elevated/50"
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ${style.className}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-ink">{item.title}</p>
                  <p className="mt-0.5 truncate text-[11px] text-muted">{item.meta}</p>
                </div>
                {item.amount ? (
                  <span
                    className={`shrink-0 text-xs font-semibold tabular-nums ${
                      item.tone === "positive"
                        ? "text-positive"
                        : item.tone === "negative"
                          ? "text-negative"
                          : "text-ink"
                    }`}
                  >
                    {item.amount}
                  </span>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

/* --------------------------- Notlar (küçük yardımcı) --------------------------- */

export function noteAccent(color: string): string {
  return noteColorHex(color);
}

export function trendIcon(positive: boolean) {
  return positive ? (
    <TrendingUp className="h-3.5 w-3.5" />
  ) : (
    <TrendingDown className="h-3.5 w-3.5" />
  );
}

export function GoalTick() {
  return <CircleCheck className="h-4 w-4" />;
}
