import type { Metadata } from "next";
import {
  BookOpen,
  ChartLine,
  Dumbbell,
  ListChecks,
  Repeat2,
  Target,
  Wallet,
} from "lucide-react";
import { BarChart, DonutChart, DualBarChart, type BarDatum, type DualBarDatum } from "@/components/charts";
import { Card, EmptyState, PageHeader, SectionTitle, StatCard } from "@/components/ui";
import { CHART_COLORS, workoutTypeInfo } from "@/lib/constants";
import { formatMonthLabel, lastNDays, shiftMonth, todayStr } from "@/lib/dates";
import { formatDuration, formatMoney, formatNumber } from "@/lib/format";
import {
  getActiveHabits,
  getAllHabitLogs,
  getCompletedTasksByDay,
  getStudyBetween,
  getTasks,
  getTransactionsByMonth,
  getWorkoutsBetween,
} from "@/lib/queries";

export const metadata: Metadata = { title: "Analiz" };
export const dynamic = "force-dynamic";

function shortMonth(ym: string): string {
  return formatMonthLabel(ym).split(" ")[0].slice(0, 3);
}

export default async function AnalyticsPage() {
  const today = todayStr();
  const ym = today.slice(0, 7);
  const last30 = lastNDays(30, today);
  const start30 = last30[0];
  const last14 = lastNDays(14, today);

  /* --------------------------------- Finans --------------------------------- */
  const months = Array.from({ length: 6 }, (_, i) => shiftMonth(ym, i - 5));
  const monthRows = months.map((m) => {
    const tx = getTransactionsByMonth(m);
    const income = tx.filter((t) => t.type === "gelir").reduce((s, t) => s + t.amount, 0);
    const expense = tx.filter((t) => t.type === "gider").reduce((s, t) => s + t.amount, 0);
    return { ym: m, income, expense, net: income - expense };
  });
  const financeData: DualBarDatum[] = monthRows.map((r) => ({
    label: shortMonth(r.ym),
    a: r.income,
    b: r.expense,
    highlight: r.ym === ym,
  }));
  const hasFinance = monthRows.some((r) => r.income > 0 || r.expense > 0);

  const thisMonthTx = getTransactionsByMonth(ym);
  const expenseByCategory = new Map<string, number>();
  for (const t of thisMonthTx) {
    if (t.type !== "gider") continue;
    expenseByCategory.set(t.category, (expenseByCategory.get(t.category) ?? 0) + t.amount);
  }
  const expenseDonut = [...expenseByCategory.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([label, value], i) => ({ label, value, color: CHART_COLORS[i % CHART_COLORS.length] }));
  const thisMonthExpense = [...expenseByCategory.values()].reduce((s, v) => s + v, 0);
  const thisMonthIncome = thisMonthTx
    .filter((t) => t.type === "gelir")
    .reduce((s, t) => s + t.amount, 0);

  /* ---------------------------------- Ders ---------------------------------- */
  const study30 = getStudyBetween(start30, today);
  const study30Min = study30.reduce((s, r) => s + r.duration_min, 0);
  const studyBySubject = new Map<string, number>();
  for (const s of study30) {
    studyBySubject.set(s.subject, (studyBySubject.get(s.subject) ?? 0) + s.duration_min);
  }
  const studyDonut = [...studyBySubject.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 7)
    .map(([label, value], i) => ({ label, value, color: CHART_COLORS[i % CHART_COLORS.length] }));

  /* -------------------------------- Antrenman -------------------------------- */
  const workouts30 = getWorkoutsBetween(start30, today);
  const workout30Min = workouts30.reduce((s, w) => s + w.duration_min, 0);
  const workout30Cal = workouts30.reduce((s, w) => s + w.calories, 0);
  const workoutByType = new Map<string, number>();
  for (const w of workouts30) {
    workoutByType.set(w.type, (workoutByType.get(w.type) ?? 0) + w.duration_min);
  }
  const workoutTypes = [...workoutByType.entries()]
    .map(([type, minutes]) => ({ type, minutes, info: workoutTypeInfo(type) }))
    .sort((a, b) => b.minutes - a.minutes)
    .slice(0, 7);
  const maxWorkoutType = Math.max(1, ...workoutTypes.map((w) => w.minutes));

  /* --------------------------------- Görevler -------------------------------- */
  const tasks = getTasks();
  const completed30 = getCompletedTasksByDay(start30);
  const completed30Count = completed30.reduce((s, r) => s + r.count, 0);
  const completed14Map = new Map(
    getCompletedTasksByDay(last14[0]).map((r) => [r.day, r.count]),
  );
  const completionBars: BarDatum[] = last14.map((d) => ({
    label: String(Number(d.slice(8, 10))),
    value: completed14Map.get(d) ?? 0,
    highlight: d === today,
  }));
  const openTasks = tasks.filter((t) => t.status !== "tamamlandi").length;
  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 ? Math.round(((totalTasks - openTasks) / totalTasks) * 100) : 0;

  /* ------------------------------ Alışkanlıklar ------------------------------ */
  const habits = getActiveHabits();
  const logs30 = getAllHabitLogs().filter((l) => l.date >= start30 && l.date <= today);
  const habitLogCount = new Map<number, number>();
  for (const l of logs30) {
    habitLogCount.set(l.habit_id, (habitLogCount.get(l.habit_id) ?? 0) + 1);
  }
  const habitRows = habits
    .map((h) => {
      const count = habitLogCount.get(h.id) ?? 0;
      return { habit: h, count, pct: Math.min(100, Math.round((count / 30) * 100)) };
    })
    .sort((a, b) => b.pct - a.pct);
  const avgHabitPct =
    habitRows.length > 0
      ? Math.round(habitRows.reduce((s, r) => s + r.pct, 0) / habitRows.length)
      : 0;

  const monthLabel = formatMonthLabel(ym);

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Analiz"
        description="Son 30 günün ve son 6 ayın verilerinden içgörüler."
        icon={<ChartLine className="h-6 w-6" />}
        accent="indigo"
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Bu Ay Net"
          value={formatMoney(thisMonthIncome - thisMonthExpense)}
          hint={`${formatMoney(thisMonthIncome)} gelir · ${formatMoney(thisMonthExpense)} gider`}
          icon={<Wallet className="h-[18px] w-[18px]" />}
          accent={thisMonthIncome - thisMonthExpense >= 0 ? "emerald" : "rose"}
          valueClass={thisMonthIncome - thisMonthExpense >= 0 ? "text-positive" : "text-negative"}
          spark={{ values: monthRows.map((r) => r.net), color: "#34d399" }}
        />
        <StatCard
          label="Son 30 Gün Ders"
          value={study30Min > 0 ? formatDuration(study30Min) : "—"}
          hint={`${study30.length} çalışma seansı`}
          icon={<BookOpen className="h-[18px] w-[18px]" />}
          accent="amber"
        />
        <StatCard
          label="Son 30 Gün Antrenman"
          value={workouts30.length}
          hint={
            workout30Min > 0
              ? `${formatDuration(workout30Min)} · ${formatNumber(workout30Cal)} kcal`
              : "kayıt yok"
          }
          icon={<Dumbbell className="h-[18px] w-[18px]" />}
          accent="orange"
        />
        <StatCard
          label="Tamamlanan Görev"
          value={completed30Count}
          hint={`son 30 gün · genel tamamlama %${completionRate}`}
          icon={<ListChecks className="h-[18px] w-[18px]" />}
          accent="sky"
          progress={{ value: totalTasks - openTasks, max: Math.max(1, totalTasks) }}
        />
      </div>

      {/* Finans: 6 aylık gelir/gider */}
      <Card className="mb-5">
        <SectionTitle
          icon={<Wallet className="h-[18px] w-[18px]" />}
          title="Gelir ve Gider — Son 6 Ay"
          subtitle="Aylık toplam gelir ve gider karşılaştırması"
        />
        {hasFinance ? (
          <DualBarChart
            data={financeData}
            aLabel="Gelir"
            bLabel="Gider"
            aGradient="from-positive to-[#6ee7b7]"
            bGradient="from-negative to-[#fda4af]"
            unit="₺"
            heightClass="h-52"
          />
        ) : (
          <EmptyState
            icon={<Wallet className="h-5 w-5" />}
            title="Henüz finans verisi yok"
            description="Gelir veya gider eklediğinde aylık karşılaştırma burada oluşur."
          />
        )}
      </Card>

      <div className="mb-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <SectionTitle
            icon={<Wallet className="h-[18px] w-[18px]" />}
            title="Gider Dağılımı"
            subtitle={`${monthLabel} · kategori bazlı`}
          />
          {expenseDonut.length > 0 ? (
            <DonutChart
              data={expenseDonut}
              centerLabel="Toplam gider"
              centerValue={formatMoney(thisMonthExpense)}
              unit="₺"
            />
          ) : (
            <EmptyState
              icon={<Wallet className="h-5 w-5" />}
              title="Bu ay gider kaydı yok"
              description="Bu ay eklenen giderler kategori dağılımıyla burada görünür."
            />
          )}
        </Card>

        <Card>
          <SectionTitle
            icon={<BookOpen className="h-[18px] w-[18px]" />}
            title="Ders Dağılımı"
            subtitle="Son 30 gün · konu bazlı çalışma süresi"
          />
          {studyDonut.length > 0 ? (
            <DonutChart
              data={studyDonut}
              centerLabel="Toplam süre"
              centerValue={formatDuration(study30Min)}
              unit="dk"
            />
          ) : (
            <EmptyState
              icon={<BookOpen className="h-5 w-5" />}
              title="Son 30 günde çalışma kaydı yok"
              description="Ders sayfasından seans eklediğinde dağılım burada görünür."
            />
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-3">
        {/* Görev tamamlama */}
        <Card>
          <SectionTitle
            icon={<ListChecks className="h-[18px] w-[18px]" />}
            title="Görev Tamamlama"
            subtitle="Son 14 günde tamamlanan görevler"
          />
          {completed30Count > 0 ? (
            <BarChart data={completionBars} unit="görev" heightClass="h-44" />
          ) : (
            <EmptyState
              icon={<ListChecks className="h-5 w-5" />}
              title="Son 30 günde tamamlanan görev yok"
              description="Görev tamamladığında günlük dağılım burada çizilir."
            />
          )}
        </Card>

        {/* Antrenman türleri */}
        <Card>
          <SectionTitle
            icon={<Dumbbell className="h-[18px] w-[18px]" />}
            title="Antrenman Türleri"
            subtitle="Son 30 gün · tür bazlı süre"
          />
          {workoutTypes.length > 0 ? (
            <ul className="space-y-4">
              {workoutTypes.map((w) => (
                <li key={w.type}>
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-1.5 font-medium text-ink/90">
                      <span aria-hidden="true">{w.info.emoji}</span>
                      {w.type}
                    </span>
                    <span className="tabular-nums text-muted">
                      {formatDuration(w.minutes)}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-line/60">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(4, Math.round((w.minutes / maxWorkoutType) * 100))}%`,
                        backgroundColor: w.info.color,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={<Dumbbell className="h-5 w-5" />}
              title="Son 30 günde antrenman yok"
              description="Antrenman kaydettiğinde tür dağılımı burada görünür."
            />
          )}
        </Card>

        {/* Alışkanlık uyumu */}
        <Card className="lg:col-span-2 xl:col-span-1">
          <SectionTitle
            icon={<Repeat2 className="h-[18px] w-[18px]" />}
            title="Alışkanlık Uyumu"
            subtitle={
              habitRows.length > 0
                ? `Son 30 gün · ortalama %${avgHabitPct} uyum`
                : "Son 30 gün · günlük tutarlılık"
            }
          />
          {habitRows.length > 0 ? (
            <ul className="space-y-4">
              {habitRows.slice(0, 7).map((r) => (
                <li key={r.habit.id}>
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                    <span className="flex min-w-0 items-center gap-1.5 font-medium text-ink/90">
                      <span aria-hidden="true">{r.habit.icon}</span>
                      <span className="truncate">{r.habit.name}</span>
                    </span>
                    <span className="shrink-0 tabular-nums text-muted">
                      {r.count}/30 · %{r.pct}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-line/60">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-500"
                      style={{ width: `${Math.max(r.pct > 0 ? 3 : 0, r.pct)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={<Target className="h-5 w-5" />}
              title="Henüz alışkanlık yok"
              description="Alışkanlık ekleyip işaretledikçe 30 günlük uyum oranın burada görünür."
            />
          )}
        </Card>
      </div>

      <p className="mt-6 text-center text-[11px] text-muted/60">
        Tüm grafikler yalnızca bu cihazdaki gerçek kayıtlardan hesaplanır.
      </p>
    </div>
  );
}
