import type { Metadata } from "next";
import { BookOpen, CalendarRange, Clock, GraduationCap, Plus, Timer } from "lucide-react";
import { createStudySession, deleteStudySession } from "@/actions/study";
import { BarChart } from "@/components/charts";
import { DeleteButton } from "@/components/DeleteButton";
import { PomodoroTimer } from "@/components/PomodoroTimer";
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
} from "@/components/ui";
import { CHART_COLORS } from "@/lib/constants";
import {
  formatShort,
  lastNDays,
  todayStr,
  weekDays,
  weekdayShort,
} from "@/lib/dates";
import { formatDuration, formatNumber } from "@/lib/format";
import { getStudySessions } from "@/lib/queries";

export const metadata: Metadata = { title: "Ders & Çalışma" };
export const dynamic = "force-dynamic";

export default async function StudyPage() {
  const today = todayStr();
  const week = weekDays(today);
  const weekStart = week[0];
  const weekEnd = week[6];

  const allSessions = getStudySessions(2000);
  const todayMin = allSessions
    .filter((s) => s.date === today)
    .reduce((sum, s) => sum + s.duration_min, 0);
  const weekSessions = allSessions.filter((s) => s.date >= weekStart && s.date <= weekEnd);
  const weekMin = weekSessions.reduce((sum, s) => sum + s.duration_min, 0);
  const totalMin = allSessions.reduce((sum, s) => sum + s.duration_min, 0);

  // Derse göre toplamlar
  const subjectTotals = new Map<string, number>();
  for (const s of allSessions) {
    subjectTotals.set(s.subject, (subjectTotals.get(s.subject) ?? 0) + s.duration_min);
  }
  const subjectRows = [...subjectTotals.entries()].sort((a, b) => b[1] - a[1]);
  const favorite = subjectRows[0] ?? null;
  const maxSubjectMin = Math.max(1, ...subjectRows.map((r) => r[1]));
  const subjectColor = new Map(subjectRows.map(([name], i) => [name, CHART_COLORS[i % CHART_COLORS.length]]));

  // Son 7 gün grafiği
  const last7 = lastNDays(7, today);
  const minByDay = new Map<string, number>();
  for (const s of allSessions) {
    if (last7.includes(s.date)) {
      minByDay.set(s.date, (minByDay.get(s.date) ?? 0) + s.duration_min);
    }
  }
  const chartData = last7.map((d) => ({
    label: weekdayShort(d).replace(".", ""),
    value: minByDay.get(d) ?? 0,
    highlight: d === today,
  }));

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Ders & Çalışma"
        description="Çalışma oturumlarını kaydet, Pomodoro ile odaklan ve gelişimini izle."
        icon={<BookOpen className="h-6 w-6" />}
        accent="fuchsia"
      />

      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Bugünkü Çalışma"
          value={formatDuration(todayMin)}
          hint="bugün toplam"
          icon={<Clock className="h-4 w-4" />}
          accent="fuchsia"
        />
        <StatCard
          label="Bu Hafta"
          value={formatDuration(weekMin)}
          hint={`${weekSessions.length} oturum`}
          icon={<CalendarRange className="h-4 w-4" />}
          accent="indigo"
        />
        <StatCard
          label="Toplam Süre"
          value={formatDuration(totalMin)}
          hint={`${allSessions.length} oturum`}
          icon={<Timer className="h-4 w-4" />}
          accent="sky"
        />
        <StatCard
          label="En Çok Çalışılan"
          value={
            favorite ? (
              <span className="block truncate text-xl">{favorite[0]}</span>
            ) : (
              <span className="text-slate-500">—</span>
            )
          }
          hint={favorite ? formatDuration(favorite[1]) : "henüz veri yok"}
          icon={<GraduationCap className="h-4 w-4" />}
          accent="emerald"
        />
      </div>

      {/* Pomodoro + manuel ekleme */}
      <div className="mb-6 grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <SectionTitle
            icon={<Timer className="h-[18px] w-[18px]" />}
            title="Pomodoro Zamanlayıcı"
            subtitle="Odaklan, süre bitince otomatik kaydedilsin"
          />
          <PomodoroTimer />
        </Card>

        <Card className="lg:col-span-3">
          <SectionTitle
            icon={<Plus className="h-[18px] w-[18px]" />}
            title="Çalışma Oturumu Ekle"
            subtitle="Zamanlayıcı kullanmadan manuel kayıt"
          />
          <form action={createStudySession} className="grid grid-cols-2 gap-4 sm:grid-cols-6">
            <div className="col-span-2 sm:col-span-3">
              <label htmlFor="s-subject" className={labelCls}>
                Ders / Konu
              </label>
              <input
                id="s-subject"
                name="subject"
                required
                maxLength={80}
                placeholder="Örn. Fizik"
                className={inputCls}
              />
            </div>
            <div className="col-span-2 sm:col-span-3">
              <label htmlFor="s-topic" className={labelCls}>
                Alt Başlık <span className="normal-case text-slate-600">(opsiyonel)</span>
              </label>
              <input
                id="s-topic"
                name="topic"
                maxLength={120}
                placeholder="Örn. Newton yasaları"
                className={inputCls}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="s-duration" className={labelCls}>
                Süre (dk)
              </label>
              <input
                id="s-duration"
                name="duration_min"
                type="number"
                min={1}
                max={1440}
                required
                placeholder="45"
                className={inputCls}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="s-date" className={labelCls}>
                Tarih
              </label>
              <input
                id="s-date"
                name="date"
                type="date"
                defaultValue={today}
                className={inputCls}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="s-notes" className={labelCls}>
                Not <span className="normal-case text-slate-600">(opsiyonel)</span>
              </label>
              <input
                id="s-notes"
                name="notes"
                maxLength={300}
                placeholder="Kısa bir not..."
                className={inputCls}
              />
            </div>
            <div className="col-span-2 flex items-end sm:col-span-6">
              <SubmitButton className={`${btnPrimary} w-full sm:w-auto`} pendingText="Kaydediliyor...">
                <Plus className="h-4 w-4" />
                Oturumu Kaydet
              </SubmitButton>
            </div>
          </form>
        </Card>
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle
            icon={<CalendarRange className="h-[18px] w-[18px]" />}
            title="Son 7 Gün"
            subtitle="Günlük çalışma süresi (dakika)"
          />
          <BarChart data={chartData} gradient="from-fuchsia-500 to-purple-400" unit="dk" />
        </Card>

        <Card>
          <SectionTitle
            icon={<GraduationCap className="h-[18px] w-[18px]" />}
            title="Ders Dağılımı"
            subtitle="Derse göre toplam çalışma süresi"
          />
          {subjectRows.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="h-5 w-5" />}
              title="Henüz çalışma kaydı yok"
              description="İlk oturumunu eklediğinde ders dağılımın burada görünecek."
            />
          ) : (
            <ul className="space-y-3.5">
              {subjectRows.slice(0, 8).map(([name, min]) => (
                <li key={name}>
                  <div className="mb-1.5 flex items-center gap-2 text-sm">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: subjectColor.get(name) }}
                    />
                    <span className="flex-1 truncate font-medium text-slate-200">{name}</span>
                    <span className="text-xs font-semibold tabular-nums text-slate-400">
                      {formatDuration(min)}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(4, Math.round((min / maxSubjectMin) * 100))}%`,
                        backgroundColor: subjectColor.get(name),
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Geçmiş oturumlar */}
      <Card>
        <SectionTitle
          icon={<BookOpen className="h-[18px] w-[18px]" />}
          title="Çalışma Geçmişi"
          subtitle={`${allSessions.length} oturum`}
        />
        {allSessions.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="h-5 w-5" />}
            title="Henüz çalışma oturumu yok"
            description="Pomodoro zamanlayıcıyı başlat ya da yukarıdaki formdan manuel oturum ekle."
          />
        ) : (
          <ul className="space-y-2.5">
            {allSessions.slice(0, 20).map((s) => {
              const color = subjectColor.get(s.subject) ?? "#94a3b8";
              return (
                <li
                  key={s.id}
                  className="flex items-start gap-4 rounded-xl border border-white/[0.05] bg-white/[0.02] p-4 transition hover:bg-white/[0.04]"
                >
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold"
                    style={{
                      backgroundColor: `${color}22`,
                      color,
                      boxShadow: `inset 0 0 0 1px ${color}44`,
                    }}
                  >
                    {s.subject.slice(0, 2).toLocaleUpperCase("tr-TR")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <p className="text-sm font-semibold text-slate-100">{s.subject}</p>
                      {s.topic ? <span className="text-xs text-slate-400">· {s.topic}</span> : null}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <Badge tone="fuchsia">
                        <Clock className="h-3 w-3" />
                        {formatDuration(s.duration_min)}
                      </Badge>
                      <Badge tone="slate">{formatShort(s.date)}</Badge>
                    </div>
                    {s.notes ? (
                      <p className="mt-2 text-xs leading-relaxed text-slate-400">{s.notes}</p>
                    ) : null}
                  </div>
                  <DeleteButton
                    action={deleteStudySession}
                    fields={{ id: s.id }}
                    confirmText={`"${s.subject}" çalışma oturumunu silmek istediğine emin misin?`}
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
