import type { Metadata } from "next";
import Link from "next/link";
import {
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Repeat2,
  Target,
  Wallet,
  ListChecks,
} from "lucide-react";
import { Badge, Card, EmptyState, PageHeader, SectionTitle } from "@/components/ui";
import {
  formatLong,
  formatMonthLabel,
  formatShort,
  isValidDateStr,
  isValidMonth,
  parseDate,
  shiftMonth,
  todayStr,
  weekdayLong,
} from "@/lib/dates";
import type { ReactNode } from "react";
import { formatDuration, formatMoney } from "@/lib/format";
import { PRIORITY_LABEL } from "@/lib/constants";
import {
  getGoals,
  getHabitCheckinsByDay,
  getAllTransactions,
  getStudyBetween,
  getTasks,
  getWorkoutsBetween,
} from "@/lib/queries";
import type { TaskPriority } from "@/lib/types";

export const metadata: Metadata = { title: "Takvim" };
export const dynamic = "force-dynamic";

const PRIORITY_TONE: Record<TaskPriority, "rose" | "amber" | "slate"> = {
  yuksek: "rose",
  orta: "amber",
  dusuk: "slate",
};

function monthMatrix(ym: string): (string | null)[][] {
  const [y, m] = ym.split("-").map(Number);
  const first = new Date(y, m - 1, 1);
  const offset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(y, m, 0).getDate();
  const cells: (string | null)[] = Array.from({ length: offset }, () => null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(`${ym}-${String(d).padStart(2, "0")}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ ay?: string; gun?: string }>;
}) {
  const sp = await searchParams;
  const today = todayStr();
  const ym = sp.ay && isValidMonth(sp.ay) ? sp.ay : today.slice(0, 7);
  const selected =
    sp.gun && isValidDateStr(sp.gun) && sp.gun.slice(0, 7) === ym ? sp.gun : ym === today.slice(0, 7) ? today : `${ym}-01`;

  const { start, end } = { start: `${ym}-01`, end: `${ym}-${String(new Date(Number(ym.slice(0, 4)), Number(ym.slice(5, 7)), 0).getDate()).padStart(2, "0")}` };

  const tasks = getTasks().filter((t) => t.due_date && t.due_date >= start && t.due_date <= end);
  const workouts = getWorkoutsBetween(start, end);
  const studies = getStudyBetween(start, end);
  const transactions = getAllTransactions().filter((t) => t.date >= start && t.date <= end);
  const goals = getGoals().filter((g) => g.deadline && g.deadline >= start && g.deadline <= end);
  const habitCounts = getHabitCheckinsByDay(start, end);

  const tasksByDay = new Map<string, typeof tasks>();
  for (const t of tasks) {
    const key = t.due_date as string;
    tasksByDay.set(key, [...(tasksByDay.get(key) ?? []), t]);
  }
  const workoutsByDay = new Map<string, typeof workouts>();
  for (const w of workouts) {
    workoutsByDay.set(w.date, [...(workoutsByDay.get(w.date) ?? []), w]);
  }
  const studyByDay = new Map<string, typeof studies>();
  for (const s of studies) {
    studyByDay.set(s.date, [...(studyByDay.get(s.date) ?? []), s]);
  }
  const txByDay = new Map<string, typeof transactions>();
  for (const t of transactions) {
    txByDay.set(t.date, [...(txByDay.get(t.date) ?? []), t]);
  }
  const goalsByDay = new Map<string, typeof goals>();
  for (const g of goals) {
    const key = g.deadline as string;
    goalsByDay.set(key, [...(goalsByDay.get(key) ?? []), g]);
  }
  const habitMap = new Map(habitCounts.map((h) => [h.date, h.count]));

  const totalEvents = tasks.length + workouts.length + studies.length + transactions.length + goals.length;

  const selTasks = tasksByDay.get(selected) ?? [];
  const selWorkouts = workoutsByDay.get(selected) ?? [];
  const selStudies = studyByDay.get(selected) ?? [];
  const selTx = txByDay.get(selected) ?? [];
  const selGoals = goalsByDay.get(selected) ?? [];
  const selHabits = habitMap.get(selected) ?? 0;
  const selEmpty =
    selTasks.length + selWorkouts.length + selStudies.length + selTx.length + selGoals.length + selHabits === 0;

  const weeks = monthMatrix(ym);
  const prev = shiftMonth(ym, -1);
  const next = shiftMonth(ym, 1);

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Takvim"
        description="Görevler, antrenmanlar, dersler, işlemler ve hedefler tek görünümde."
        icon={<CalendarDays className="h-6 w-6" />}
        accent="sky"
      >
        <Link
          href="/takvim"
          className="inline-flex items-center rounded-xl border border-line bg-elevated/60 px-3.5 py-2 text-xs font-medium text-ink transition hover:bg-elevated"
        >
          Bugün
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-5 flex items-center justify-between gap-2">
            <Link
              href={`/takvim?ay=${prev}`}
              aria-label="Önceki ay"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-line/70 text-muted transition hover:border-primary/40 hover:bg-elevated hover:text-ink"
            >
              <ChevronLeft className="h-4 w-4" />
            </Link>
            <div className="text-center">
              <h2 className="text-lg font-semibold capitalize tracking-tight text-ink">
                {formatMonthLabel(ym)}
              </h2>
              <p className="mt-0.5 text-[11px] text-muted">{totalEvents} etkinlik bu ay</p>
            </div>
            <Link
              href={`/takvim?ay=${next}`}
              aria-label="Sonraki ay"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-line/70 text-muted transition hover:border-primary/40 hover:bg-elevated hover:text-ink"
            >
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mb-1.5 grid grid-cols-7 gap-1 sm:gap-2">
            {["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"].map((d) => (
              <div
                key={d}
                className="py-1 text-center text-[11px] font-semibold uppercase tracking-wider text-muted/70"
              >
                {d}
              </div>
            ))}
          </div>

          <div className="space-y-1 sm:space-y-2">
            {weeks.map((week, wi) => (
              <div key={wi} className="grid grid-cols-7 gap-1 sm:gap-2">
                {week.map((day, di) => {
                  if (!day) {
                    return <div key={`empty-${wi}-${di}`} className="min-h-[64px] rounded-xl sm:min-h-[86px]" />;
                  }
                  const isToday = day === today;
                  const isSelected = day === selected;
                  const tCount = tasksByDay.get(day)?.length ?? 0;
                  const wCount = workoutsByDay.get(day)?.length ?? 0;
                  const sCount = studyByDay.get(day)?.length ?? 0;
                  const fCount = txByDay.get(day)?.length ?? 0;
                  const gCount = goalsByDay.get(day)?.length ?? 0;

                  return (
                    <Link
                      key={day}
                      href={`/takvim?ay=${ym}&gun=${day}`}
                      aria-label={`${formatLong(day)} — ${tCount + wCount + sCount + fCount + gCount} etkinlik`}
                      className={`group relative flex min-h-[64px] flex-col rounded-xl border p-1.5 transition duration-200 sm:min-h-[86px] sm:p-2 ${
                        isSelected
                          ? "border-primary/60 bg-primary/10 ring-1 ring-primary/30"
                          : "border-line/50 bg-surface/40 hover:border-line hover:bg-elevated/60"
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-lg text-xs font-semibold tabular-nums ${
                          isToday
                            ? "bg-primary text-white"
                            : isSelected
                              ? "text-primary-soft"
                              : "text-ink/80 group-hover:text-ink"
                        }`}
                      >
                        {parseDate(day).getDate()}
                      </span>

                      {/* Masaüstü: kısa etiketler */}
                      <div className="mt-1 hidden flex-1 flex-col gap-0.5 sm:flex">
                        {selOrFirst(tasksByDay.get(day)?.[0]?.title, tCount > 1 ? `+${tCount - 1}` : "", 1, day)}
                        {selOrFirst(workoutsByDay.get(day)?.[0]?.title, "", 2, day)}
                        {selOrFirst(studyByDay.get(day)?.[0]?.subject, "", 3, day, sCount)}
                        {selOrFirst(goalsByDay.get(day)?.[0]?.title ? `🎯 ${goalsByDay.get(day)?.[0]?.title}` : undefined, "", 4, day, gCount)}
                      </div>

                      {/* Mobil: noktalar */}
                      <div className="mt-auto flex flex-wrap gap-0.5 pt-1">
                        {tCount > 0 ? <Dot className="bg-primary-soft" /> : null}
                        {wCount > 0 ? <Dot className="bg-warning" /> : null}
                        {sCount > 0 ? <Dot className="bg-accent" /> : null}
                        {fCount > 0 ? <Dot className="bg-positive" /> : null}
                        {gCount > 0 ? <Dot className="bg-negative" /> : null}
                      </div>
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line/50 pt-4 text-[11px] text-muted">
            <Legend color="bg-primary-soft" label="Görev" />
            <Legend color="bg-warning" label="Antrenman" />
            <Legend color="bg-accent" label="Ders" />
            <Legend color="bg-positive" label="Finans" />
            <Legend color="bg-negative" label="Hedef" />
          </div>
        </Card>

        {/* Seçili gün detayı */}
        <Card className="lg:sticky lg:top-24 lg:self-start">
          <SectionTitle
            icon={<CalendarDays className="h-[18px] w-[18px]" />}
            title={formatLong(selected)}
            subtitle={`${weekdayLong(selected)}${selected === today ? " · Bugün" : ""}`}
          />
          {selEmpty ? (
            <EmptyState
              icon={<CalendarDays className="h-5 w-5" />}
              title="Bu gün için kayıt yok"
              description="Bu tarihe ait görev, antrenman, ders veya işlem bulunmuyor."
            />
          ) : (
            <div className="space-y-5">
              {selTasks.length > 0 ? (
                <DetailGroup icon={<ListChecks className="h-4 w-4" />} title="Görevler">
                  {selTasks.map((t) => (
                    <li key={t.id} className="flex items-start justify-between gap-2">
                      <span className="min-w-0">
                        <span
                          className={`block truncate text-[13px] font-medium ${
                            t.status === "tamamlandi" ? "text-muted line-through" : "text-ink"
                          }`}
                        >
                          {t.title}
                        </span>
                        <span className="mt-0.5 block text-[11px] text-muted">
                          {PRIORITY_LABEL[t.priority]} öncelik
                        </span>
                      </span>
                      <Badge tone={PRIORITY_TONE[t.priority]}>{PRIORITY_LABEL[t.priority]}</Badge>
                    </li>
                  ))}
                </DetailGroup>
              ) : null}

              {selWorkouts.length > 0 ? (
                <DetailGroup icon={<Dumbbell className="h-4 w-4" />} title="Antrenman">
                  {selWorkouts.map((w) => (
                    <li key={w.id} className="flex items-center justify-between gap-2">
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-medium text-ink">
                          {w.title}
                        </span>
                        <span className="mt-0.5 block text-[11px] text-muted">{w.type}</span>
                      </span>
                      {w.duration_min > 0 ? (
                        <span className="shrink-0 text-xs tabular-nums text-muted">
                          {formatDuration(w.duration_min)}
                        </span>
                      ) : null}
                    </li>
                  ))}
                </DetailGroup>
              ) : null}

              {selStudies.length > 0 ? (
                <DetailGroup icon={<BookOpen className="h-4 w-4" />} title="Ders">
                  {selStudies.map((s) => (
                    <li key={s.id} className="flex items-center justify-between gap-2">
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-medium text-ink">
                          {s.subject}
                        </span>
                        {s.topic ? (
                          <span className="mt-0.5 block truncate text-[11px] text-muted">{s.topic}</span>
                        ) : null}
                      </span>
                      <span className="shrink-0 text-xs tabular-nums text-muted">
                        {formatDuration(s.duration_min)}
                      </span>
                    </li>
                  ))}
                </DetailGroup>
              ) : null}

              {selGoals.length > 0 ? (
                <DetailGroup icon={<Target className="h-4 w-4" />} title="Hedef son günü">
                  {selGoals.map((g) => (
                    <li key={g.id} className="flex items-center justify-between gap-2">
                      <span className="truncate text-[13px] font-medium text-ink">{g.title}</span>
                      <Badge tone={g.status === "tamamlandi" ? "emerald" : "amber"}>
                        {g.status === "tamamlandi" ? "Tamamlandı" : "Aktif"}
                      </Badge>
                    </li>
                  ))}
                </DetailGroup>
              ) : null}

              {selTx.length > 0 ? (
                <DetailGroup icon={<Wallet className="h-4 w-4" />} title="Finans">
                  {selTx.map((t) => (
                    <li key={t.id} className="flex items-center justify-between gap-2">
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-medium text-ink">
                          {t.description || t.category}
                        </span>
                        <span className="mt-0.5 block text-[11px] text-muted">{t.category}</span>
                      </span>
                      <span
                        className={`shrink-0 text-xs font-semibold tabular-nums ${
                          t.type === "gelir" ? "text-positive" : "text-negative"
                        }`}
                      >
                        {t.type === "gelir" ? "+" : "−"}
                        {formatMoney(t.amount)}
                      </span>
                    </li>
                  ))}
                </DetailGroup>
              ) : null}

              {selHabits > 0 ? (
                <DetailGroup icon={<Repeat2 className="h-4 w-4" />} title="Alışkanlıklar">
                  <li className="text-[13px] text-muted">
                    Bu gün <span className="font-semibold text-ink">{selHabits}</span> alışkanlık
                    işaretlendi.
                  </li>
                </DetailGroup>
              ) : null}
            </div>
          )}

          <p className="mt-6 border-t border-line/50 pt-3 text-[11px] leading-relaxed text-muted/70">
            {formatShort(today)} bugünü seçili güne taşımak için üstteki “Bugün” bağlantısını kullan.
          </p>
        </Card>
      </div>
    </div>
  );
}

function Dot({ className }: { className: string }) {
  return <span className={`h-1.5 w-1.5 rounded-full ${className}`} />;
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-full ${color}`} />
      {label}
    </span>
  );
}

function DetailGroup({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <div>
      <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
        {icon}
        {title}
      </p>
      <ul className="space-y-2.5">{children}</ul>
    </div>
  );
}

/** Hücrede ilk kaydı kısaltılmış etiket olarak gösterir */
function selOrFirst(
  label: string | undefined,
  extra: string,
  kind: number,
  day: string,
  count = 1,
) {
  if (!label) return null;
  const color =
    kind === 1
      ? "bg-primary/15 text-primary-soft"
      : kind === 2
        ? "bg-warning/12 text-warning"
        : kind === 3
          ? "bg-accent/15 text-[#93c5fd]"
          : "bg-negative/12 text-negative";
  return (
    <span
      key={`${kind}-${day}`}
      className={`truncate rounded-md px-1.5 py-0.5 text-[10px] font-medium leading-tight ${color}`}
      title={label}
    >
      {label}
      {count > 1 && kind === 3 ? ` +${count - 1}` : ""}
      {extra ? ` ${extra}` : ""}
    </span>
  );
}
