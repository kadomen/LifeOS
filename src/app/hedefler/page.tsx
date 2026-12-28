import type { Metadata } from "next";
import { CalendarClock, CheckCircle2, Minus, Plus, Target } from "lucide-react";
import { addGoalProgress, createGoal, deleteGoal } from "@/actions/goals";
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
import { GOAL_CATEGORIES } from "@/lib/constants";
import { formatShort, todayStr } from "@/lib/dates";
import { formatNumber } from "@/lib/format";
import { getGoals } from "@/lib/queries";
import type { Goal } from "@/lib/types";

export const metadata: Metadata = { title: "Hedefler" };
export const dynamic = "force-dynamic";

function pctOf(g: Goal): number {
  if (g.status === "tamamlandi") return 100;
  if (g.target_value <= 0) return 0;
  return Math.min(100, Math.round((g.current_value / g.target_value) * 100));
}

function stepOf(g: Goal): number {
  // hedef büyüklüğüne göre makul bir adım
  const raw = g.target_value / 10;
  if (raw >= 10) return Math.round(raw);
  if (raw >= 1) return Number(raw.toFixed(1));
  return Number(Math.max(raw, 0.01).toFixed(2));
}

function GoalCard({ goal, today }: { goal: Goal; today: string }) {
  const pct = pctOf(goal);
  const done = goal.status === "tamamlandi";
  const step = stepOf(goal);
  const overdue = !done && !!goal.deadline && goal.deadline < today;
  const daysLeft = goal.deadline
    ? Math.round(
        (new Date(`${goal.deadline}T00:00:00`).getTime() -
          new Date(`${today}T00:00:00`).getTime()) /
          86_400_000,
      )
    : null;

  return (
    <li className="group flex flex-col rounded-2xl border border-line/60 bg-surface/40 p-4 transition duration-300 hover:border-line hover:bg-elevated/40">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone={done ? "emerald" : "violet"}>{goal.category}</Badge>
            {goal.deadline ? (
              <Badge tone={overdue ? "rose" : "slate"}>
                <CalendarClock className="h-3 w-3" />
                {formatShort(goal.deadline)}
                {!done && daysLeft !== null
                  ? overdue
                    ? " · gecikmiş"
                    : daysLeft === 0
                      ? " · bugün"
                      : ` · ${daysLeft} gün`
                  : ""}
              </Badge>
            ) : null}
          </div>
          <h3
            className={`mt-2.5 text-[15px] font-semibold ${
              done ? "text-muted line-through" : "text-ink"
            }`}
          >
            {goal.title}
          </h3>
          {goal.description ? (
            <p className="mt-1 text-xs leading-relaxed text-muted">{goal.description}</p>
          ) : null}
        </div>
        <DeleteButton
          action={deleteGoal}
          fields={{ id: goal.id }}
          confirmText={`"${goal.title}" hedefini silmek istediğine emin misin?`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-negative/10 hover:text-negative"
        />
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-baseline justify-between gap-2">
          <span className="text-xs tabular-nums text-muted">
            {formatNumber(goal.current_value)} / {formatNumber(goal.target_value)} {goal.unit}
          </span>
          <span
            className={`text-sm font-semibold tabular-nums ${
              done ? "text-positive" : "text-primary-soft"
            }`}
          >
            %{pct}
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-line/60">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              done ? "bg-gradient-to-r from-positive to-[#6ee7b7]" : "bg-gradient-to-r from-primary to-accent"
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {done ? (
        <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-positive">
          <CheckCircle2 className="h-4 w-4" /> Hedefe ulaşıldı
        </p>
      ) : (
        <div className="mt-4 flex items-center gap-2">
          <form action={addGoalProgress}>
            <input type="hidden" name="id" value={goal.id} />
            <input type="hidden" name="delta" value={-step} />
            <button
              type="submit"
              aria-label={`${goal.title} ilerlemesini ${step} azalt`}
              title={`-${formatNumber(step)} azalt`}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-line text-muted transition hover:bg-elevated hover:text-ink active:scale-95"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
          </form>
          <form action={addGoalProgress} className="flex-1">
            <input type="hidden" name="id" value={goal.id} />
            <input type="hidden" name="delta" value={step} />
            <SubmitButton
              className="w-full rounded-lg border border-primary/35 bg-primary/12 px-3 py-1.5 text-xs font-semibold text-primary-soft transition hover:bg-primary/20 active:scale-[0.98]"
              pendingText="…"
            >
              + {formatNumber(step)} {goal.unit} ilerle
            </SubmitButton>
          </form>
        </div>
      )}
    </li>
  );
}

export default async function GoalsPage() {
  const goals = getGoals();
  const today = todayStr();
  const active = goals.filter((g) => g.status === "aktif");
  const done = goals.filter((g) => g.status === "tamamlandi");
  const avg =
    active.length > 0
      ? Math.round(active.reduce((s, g) => s + pctOf(g), 0) / active.length)
      : goals.length > 0
        ? 100
        : 0;

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Hedefler"
        description="Uzun vadeli hedeflerini tanımla, ilerlemeni adım adım kaydet."
        icon={<Target className="h-6 w-6" />}
        accent="indigo"
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Aktif Hedef"
          value={active.length}
          hint="üzerinde çalışılan hedefler"
          icon={<Target className="h-[18px] w-[18px]" />}
          accent="indigo"
        />
        <StatCard
          label="Tamamlanan"
          value={done.length}
          hint="ulaşılan hedefler"
          icon={<CheckCircle2 className="h-[18px] w-[18px]" />}
          accent="emerald"
        />
        <StatCard
          label="Ortalama İlerleme"
          value={`%${avg}`}
          hint={active.length > 0 ? "aktif hedeflerin ortalaması" : "tamamlanan hedefler"}
          icon={<CalendarClock className="h-[18px] w-[18px]" />}
          accent="sky"
          progress={{ value: avg, max: 100 }}
        />
      </div>

      <Card className="mb-6">
        <h2 className="mb-4 text-base font-semibold text-ink">Yeni Hedef Ekle</h2>
        <form action={createGoal} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-5">
            <label htmlFor="goal-title" className={labelCls}>
              Hedef
            </label>
            <input
              id="goal-title"
              name="title"
              required
              maxLength={120}
              placeholder="Örn. 12 kitap oku"
              className={inputCls}
            />
          </div>
          <div className="lg:col-span-2">
            <label htmlFor="goal-category" className={labelCls}>
              Kategori
            </label>
            <select id="goal-category" name="category" className={selectCls} defaultValue="Kişisel">
              {GOAL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:col-span-2 lg:col-span-5">
            <div>
              <label htmlFor="goal-current" className={labelCls}>
                Mevcut
              </label>
              <input
                id="goal-current"
                name="current_value"
                type="number"
                min={0}
                step="any"
                defaultValue={0}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="goal-target" className={labelCls}>
                Hedef
              </label>
              <input
                id="goal-target"
                name="target_value"
                type="number"
                min={0.01}
                step="any"
                required
                defaultValue={100}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="goal-unit" className={labelCls}>
                Birim
              </label>
              <input
                id="goal-unit"
                name="unit"
                maxLength={12}
                placeholder="kitap, km…"
                className={inputCls}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:col-span-2 lg:col-span-12 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <label htmlFor="goal-deadline" className={labelCls}>
                Son Tarih <span className="normal-case text-muted/60">(opsiyonel)</span>
              </label>
              <input id="goal-deadline" name="deadline" type="date" className={inputCls} />
            </div>
            <div className="lg:col-span-7">
              <label htmlFor="goal-desc" className={labelCls}>
                Açıklama <span className="normal-case text-muted/60">(opsiyonel)</span>
              </label>
              <input
                id="goal-desc"
                name="description"
                maxLength={300}
                placeholder="Neden bu hedef? Nasıl ölçeceksin?"
                className={inputCls}
              />
            </div>
            <div className="flex items-end lg:col-span-2">
              <SubmitButton className={`${btnPrimary} w-full`} pendingText="Ekleniyor...">
                <Plus className="h-4 w-4" />
                Hedef Ekle
              </SubmitButton>
            </div>
          </div>
        </form>
      </Card>

      {goals.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Target className="h-5 w-5" />}
            title="Henüz hedef yok"
            description="Yukarıdaki formdan ilk hedefini ekle. Küçük, ölçülebilir hedeflerle başlamak en iyisidir."
          />
        </Card>
      ) : (
        <div className="space-y-6">
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold text-ink">Aktif Hedefler</h2>
              <Badge tone="violet">{active.length}</Badge>
            </div>
            {active.length === 0 ? (
              <EmptyState
                icon={<CheckCircle2 className="h-5 w-5" />}
                title="Aktif hedef kalmadı"
                description="Yeni bir hedef ekleyerek yeni bir yolculuğa başlayabilirsin."
              />
            ) : (
              <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {active.map((g) => (
                  <GoalCard key={g.id} goal={g} today={today} />
                ))}
              </ul>
            )}
          </section>

          {done.length > 0 ? (
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-semibold text-ink">Tamamlanan Hedefler</h2>
                <Badge tone="emerald">{done.length}</Badge>
              </div>
              <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {done.map((g) => (
                  <GoalCard key={g.id} goal={g} today={today} />
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}
