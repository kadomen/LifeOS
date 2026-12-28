import type { Metadata } from "next";
import {
  BookOpen,
  Dumbbell,
  Repeat2,
  ListChecks,
  Wallet,
} from "lucide-react";
import { DashboardWidgets, type DashboardWidget } from "@/components/dashboard/DashboardWidgets";
import { WelcomeHero } from "@/components/dashboard/WelcomeHero";
import {
  GoalsWidget,
  HabitsWidget,
  RecentActivityWidget,
  StudyStatsWidget,
  TasksWidget,
  UpcomingWidget,
  WeeklyActivityWidget,
  WorkoutsWidget,
  type ActivityItem,
  type UpcomingItem,
} from "@/components/dashboard/widgets";
import type { DualBarDatum } from "@/components/charts";
import { StatCard } from "@/components/ui";
import {
  addDays,
  formatFull,
  formatShort,
  lastNDays,
  shiftMonth,
  todayStr,
  weekDays,
  weekdayShort,
} from "@/lib/dates";
import { formatDuration, formatMoney, formatNumber } from "@/lib/format";
import { PRIORITY_LABEL } from "@/lib/constants";
import {
  getActiveHabits,
  getAllHabitLogs,
  getCompletedTasksByDay,
  getFocusTasks,
  getGoals,
  getHabitCheckinsByDay,
  getNotes,
  getRecentCompletedTasks,
  getRecentTransactions,
  getSetting,
  getStudySessions,
  getTasks,
  getTasksCompletedOn,
  getTransactionsByMonth,
  getUpcomingTasks,
  getWorkouts,
  getWorkoutsBetween,
} from "@/lib/queries";

export const metadata: Metadata = { title: "Genel Bakış" };
export const dynamic = "force-dynamic";

function greetingFor(hour: number): string {
  if (hour < 6) return "İyi geceler";
  if (hour < 12) return "Günaydın";
  if (hour < 18) return "İyi günler";
  return "İyi akşamlar";
}

function capitalize(s: string): string {
  return s.charAt(0).toLocaleUpperCase("tr-TR") + s.slice(1);
}

function sumByDay<T>(rows: T[], dayOf: (row: T) => string, valueOf: (row: T) => number) {
  const map = new Map<string, number>();
  for (const row of rows) {
    const day = dayOf(row);
    map.set(day, (map.get(day) ?? 0) + valueOf(row));
  }
  return map;
}

export default async function DashboardPage() {
  const today = todayStr();
  const now = new Date();
  const week = weekDays(today);
  const weekStart = week[0];
  const weekEnd = week[6];
  const last7 = lastNDays(7, today);
  const weekSet = new Set(week);
  const ym = today.slice(0, 7);

  const profileName = getSetting("display_name", "Abdul");
  const greeting = greetingFor(now.getHours());

  /* --------------------------------- Görevler -------------------------------- */
  const allTasks = getTasks();
  const openTasks = allTasks.filter((t) => t.status !== "tamamlandi");
  const completedToday = getTasksCompletedOn(today);
  const todayOpen = openTasks.filter((t) => !t.due_date || t.due_date <= today);
  const focusTasks = getFocusTasks(today, 7);
  const completedByDay = getCompletedTasksByDay(last7[0]);
  const completedDayMap = new Map(completedByDay.map((r) => [r.day, r.count]));
  const tasksSpark = last7.map((d) => completedDayMap.get(d) ?? 0);

  const todayTaskTotal = completedToday.length + todayOpen.length;
  const overdueCount = todayOpen.filter((t) => t.due_date && t.due_date < today).length;

  /* ------------------------------ Alışkanlıklar ------------------------------ */
  const habits = getActiveHabits();
  const allHabitLogs = getAllHabitLogs();
  const weekHabitLogs = allHabitLogs.filter((l) => l.date >= weekStart && l.date <= weekEnd);
  const todayDoneHabitIds = new Set(
    allHabitLogs.filter((l) => l.date === today).map((l) => l.habit_id),
  );
  const habitsDoneToday = habits.filter((h) => todayDoneHabitIds.has(h.id)).length;
  const checkinsByDay = getHabitCheckinsByDay(last7[0], today);
  const checkinMap = new Map(checkinsByDay.map((r) => [r.date, r.count]));
  const habitsSpark = last7.map((d) => checkinMap.get(d) ?? 0);

  // En uzun güncel seri (tüm alışkanlıklar arasında)
  const datesByHabit = new Map<number, Set<string>>();
  for (const log of allHabitLogs) {
    let set = datesByHabit.get(log.habit_id);
    if (!set) {
      set = new Set();
      datesByHabit.set(log.habit_id, set);
    }
    set.add(log.date);
  }
  let bestStreak = 0;
  for (const set of datesByHabit.values()) {
    let cursor = set.has(today) ? today : addDays(today, -1);
    let streak = 0;
    while (set.has(cursor)) {
      streak++;
      cursor = addDays(cursor, -1);
    }
    if (streak > bestStreak) bestStreak = streak;
  }

  /* -------------------------------- Antrenman -------------------------------- */
  const weekWorkouts = getWorkoutsBetween(weekStart, weekEnd);
  const weekWorkoutMin = weekWorkouts.reduce((s, w) => s + w.duration_min, 0);
  const weekWorkoutCal = weekWorkouts.reduce((s, w) => s + w.calories, 0);
  const recentWorkouts = getWorkouts(3);
  const last7Workouts = getWorkoutsBetween(last7[0], today);
  const workoutDayMap = sumByDay(
    last7Workouts,
    (w) => w.date,
    (w) => w.duration_min,
  );
  const workoutSpark = last7.map((d) => workoutDayMap.get(d) ?? 0);

  /* ---------------------------------- Finans --------------------------------- */
  const monthTx = getTransactionsByMonth(ym);
  const monthIncome = monthTx.filter((t) => t.type === "gelir").reduce((s, t) => s + t.amount, 0);
  const monthExpense = monthTx.filter((t) => t.type === "gider").reduce((s, t) => s + t.amount, 0);
  const monthNet = monthIncome - monthExpense;

  const monthNets = Array.from({ length: 6 }, (_, i) => {
    const m = shiftMonth(ym, i - 5);
    const tx = m === ym ? monthTx : getTransactionsByMonth(m);
    return tx.reduce((s, t) => s + (t.type === "gelir" ? t.amount : -t.amount), 0);
  });

  /* ----------------------------------- Ders ---------------------------------- */
  const allStudy = getStudySessions(5000);
  const todayStudyMin = allStudy.filter((s) => s.date === today).reduce((s, r) => s + r.duration_min, 0);
  const weekStudyMin = allStudy
    .filter((s) => weekSet.has(s.date))
    .reduce((s, r) => s + r.duration_min, 0);
  const totalStudyMin = allStudy.reduce((s, r) => s + r.duration_min, 0);
  const studyDayMap = sumByDay(
    allStudy.filter((s) => s.date >= last7[0] && s.date <= today),
    (s) => s.date,
    (s) => s.duration_min,
  );
  const studySpark = last7.map((d) => studyDayMap.get(d) ?? 0);
  const subjectMap = new Map<string, number>();
  for (const s of allStudy) {
    subjectMap.set(s.subject, (subjectMap.get(s.subject) ?? 0) + s.duration_min);
  }
  const subjectStats = [...subjectMap.entries()]
    .map(([subject, minutes]) => ({ subject, minutes }))
    .sort((a, b) => b.minutes - a.minutes);

  /* ---------------------------------- Hedefler -------------------------------- */
  const goals = getGoals();

  /* --------------------------------- Takvim verisi ---------------------------- */
  const weeklyDataFull: DualBarDatum[] = week.map((d) => ({
    label: capitalize(weekdayShort(d)),
    a: allStudy
      .filter((s) => s.date === d)
      .reduce((sum, s) => sum + s.duration_min, 0),
    b: weekWorkouts
      .filter((w) => w.date === d)
      .reduce((sum, w) => sum + w.duration_min, 0),
    highlight: d === today,
  }));

  /* ----------------------------- Yaklaşan etkinlikler ------------------------- */
  const upcoming: UpcomingItem[] = [
    ...getUpcomingTasks(today, 5).map((t) => ({
      id: `task-${t.id}`,
      title: t.title,
      date: t.due_date as string,
      kind: "task" as const,
      href: "/gorevler",
    })),
    ...goals
      .filter((g) => g.status === "aktif" && g.deadline && g.deadline >= today)
      .map((g) => ({
        id: `goal-${g.id}`,
        title: g.title,
        date: g.deadline as string,
        kind: "goal" as const,
        href: "/hedefler",
      })),
  ]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);

  /* ------------------------------ Son aktiviteler ----------------------------- */
  type DatedActivity = ActivityItem & { ts: string };
  const dated: DatedActivity[] = [];

  for (const t of getRecentCompletedTasks(3)) {
    dated.push({
      id: `task-${t.id}`,
      kind: "task",
      title: t.title,
      meta: `Görev tamamlandı · ${PRIORITY_LABEL[t.priority]} öncelik`,
      ts: t.completed_at ?? t.created_at,
    });
  }
  for (const w of recentWorkouts) {
    dated.push({
      id: `workout-${w.id}`,
      kind: "workout",
      title: w.title,
      meta: `${w.type} · ${formatShort(w.date)}${w.duration_min ? ` · ${formatDuration(w.duration_min)}` : ""}`,
      ts: w.created_at,
    });
  }
  for (const s of allStudy.slice(0, 3)) {
    dated.push({
      id: `study-${s.id}`,
      kind: "study",
      title: s.topic || s.subject,
      meta: `${s.subject} · ${formatShort(s.date)} · ${formatDuration(s.duration_min)}`,
      ts: s.created_at,
    });
  }
  for (const tx of getRecentTransactions(3)) {
    const income = tx.type === "gelir";
    dated.push({
      id: `tx-${tx.id}`,
      kind: "finance",
      title: tx.description || tx.category,
      meta: `${income ? "Gelir" : "Gider"} · ${formatShort(tx.date)}`,
      amount: `${income ? "+" : "−"}${formatMoney(tx.amount)}`,
      tone: income ? "positive" : "negative",
      ts: tx.created_at,
    });
  }
  for (const n of getNotes().slice(0, 2)) {
    dated.push({
      id: `note-${n.id}`,
      kind: "note",
      title: n.title,
      meta: `Not güncellendi · ${formatShort(n.updated_at.slice(0, 10))}`,
      ts: n.updated_at,
    });
  }
  const recentActivity: ActivityItem[] = dated
    .sort((a, b) => b.ts.localeCompare(a.ts))
    .slice(0, 8)
    .map((item) => ({
      id: item.id,
      kind: item.kind,
      title: item.title,
      meta: item.meta,
      amount: item.amount,
      tone: item.tone,
    }));

  /* -------------------------------- İstatistikler ----------------------------- */
  const habitsProgress = {
    value: habitsDoneToday,
    max: habits.length,
  };
  const todayDone = completedToday.length + habitsDoneToday;
  const todayTotal = todayTaskTotal + habits.length;

  const widgets: DashboardWidget[] = [
    {
      id: "tasks",
      title: "Bugünün Görevleri",
      description: "Açık ve odak bekleyen görevler",
      colSpan: "lg:col-span-1 xl:col-span-7",
      node: <TasksWidget tasks={focusTasks} openCount={openTasks.length} />,
    },
    {
      id: "habits",
      title: "Alışkanlık Takibi",
      description: "Günlük rutinler ve haftalık çizelge",
      colSpan: "lg:col-span-1 xl:col-span-5",
      node: <HabitsWidget habits={habits} logs={weekHabitLogs} />,
    },
    {
      id: "weekly",
      title: "Haftalık Aktivite",
      description: "Ders ve antrenman süreleri",
      colSpan: "lg:col-span-2 xl:col-span-8",
      node: (
        <WeeklyActivityWidget
          data={weeklyDataFull}
          weekStudyMin={weekStudyMin}
          weekWorkoutMin={weekWorkoutMin}
        />
      ),
    },
    {
      id: "upcoming",
      title: "Yaklaşan Etkinlikler",
      description: "Teslim tarihleri ve hedef son günleri",
      colSpan: "lg:col-span-1 xl:col-span-4",
      node: <UpcomingWidget items={upcoming} />,
    },
    {
      id: "goals",
      title: "Hedef İlerlemesi",
      description: "Aktif hedeflerin ilerleme yüzdeleri",
      colSpan: "lg:col-span-1 xl:col-span-4",
      node: <GoalsWidget goals={goals} />,
    },
    {
      id: "study",
      title: "Ders İstatistikleri",
      description: "Çalışma süresi ve ders dağılımı",
      colSpan: "lg:col-span-1 xl:col-span-4",
      node: (
        <StudyStatsWidget
          todayMin={todayStudyMin}
          weekMin={weekStudyMin}
          totalMin={totalStudyMin}
          subjects={subjectStats}
        />
      ),
    },
    {
      id: "workouts",
      title: "Haftalık Antrenman",
      description: "Antrenman sayısı, süre ve kalori",
      colSpan: "lg:col-span-1 xl:col-span-4",
      node: (
        <WorkoutsWidget
          weekCount={weekWorkouts.length}
          weekMin={weekWorkoutMin}
          weekCal={weekWorkoutCal}
          recent={recentWorkouts}
        />
      ),
    },
    {
      id: "recent",
      title: "Son Aktiviteler",
      description: "Tüm modüllerden son hareketler",
      colSpan: "lg:col-span-2 xl:col-span-12",
      node: <RecentActivityWidget items={recentActivity} />,
    },
  ];

  return (
    <div className="animate-fade-up">
      <WelcomeHero
        name={profileName}
        greeting={greeting}
        dateLabel={formatFull(today)}
        done={todayDone}
        total={todayTotal}
      />

      {/* Beş ana istatistik kartı — tümü gerçek verilerden */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label="Açık Görevler"
          value={openTasks.length}
          hint={`${completedToday.length} bugün tamamlandı${overdueCount > 0 ? ` · ${overdueCount} gecikmiş` : ""}`}
          icon={<ListChecks className="h-[18px] w-[18px]" />}
          accent="sky"
          progress={{ value: completedToday.length, max: todayTaskTotal }}
          spark={{ values: tasksSpark, color: "#60a5fa" }}
        />
        <StatCard
          label="Alışkanlıklar"
          value={habits.length > 0 ? `${habitsDoneToday}/${habits.length}` : "—"}
          hint={
            habits.length > 0
              ? `bugün işaretlendi${bestStreak > 0 ? ` · en iyi seri ${bestStreak} gün` : ""}`
              : "henüz alışkanlık eklenmedi"
          }
          icon={<Repeat2 className="h-[18px] w-[18px]" />}
          accent="indigo"
          progress={habitsProgress}
          spark={{ values: habitsSpark, color: "#a78bfa" }}
        />
        <StatCard
          label="Haftalık Antrenman"
          value={weekWorkouts.length}
          hint={
            weekWorkoutMin > 0
              ? `${formatDuration(weekWorkoutMin)} · ${formatNumber(weekWorkoutCal)} kcal`
              : "bu hafta henüz antrenman yok"
          }
          icon={<Dumbbell className="h-[18px] w-[18px]" />}
          accent="orange"
          spark={{ values: workoutSpark, color: "#fb923c" }}
        />
        <StatCard
          label="Aylık Net Bakiye"
          value={formatMoney(monthNet)}
          hint={`${formatMoney(monthIncome)} gelir · ${formatMoney(monthExpense)} gider`}
          icon={<Wallet className="h-[18px] w-[18px]" />}
          accent={monthNet >= 0 ? "emerald" : "rose"}
          valueClass={monthNet >= 0 ? "text-positive" : "text-negative"}
          spark={{ values: monthNets, color: monthNet >= 0 ? "#34d399" : "#fb7185" }}
        />
        <StatCard
          label="Ders Çalışması"
          value={weekStudyMin > 0 ? formatDuration(weekStudyMin) : "—"}
          hint={`bu hafta · bugün ${formatDuration(todayStudyMin)}`}
          icon={<BookOpen className="h-[18px] w-[18px]" />}
          accent="amber"
          spark={{ values: studySpark, color: "#fbbf24" }}
        />
      </div>

      <DashboardWidgets widgets={widgets} />
    </div>
  );
}
