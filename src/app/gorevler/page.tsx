import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  CalendarClock,
  Check,
  CheckCircle2,
  ListChecks,
  Plus,
} from "lucide-react";
import { createTask, deleteTask, toggleTask } from "@/actions/tasks";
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
  type BadgeTone,
} from "@/components/ui";
import { PRIORITY_LABEL, TASK_CATEGORIES, TASK_PRIORITIES } from "@/lib/constants";
import { formatShort, todayStr } from "@/lib/dates";
import { getTasks } from "@/lib/queries";
import type { Task, TaskPriority } from "@/lib/types";

export const metadata: Metadata = { title: "Görevler" };
export const dynamic = "force-dynamic";

const PRIORITY_TONE: Record<TaskPriority, BadgeTone> = {
  yuksek: "rose",
  orta: "amber",
  dusuk: "slate",
};

const FILTERS = [
  { value: "tumu", label: "Tümü" },
  { value: "acik", label: "Açık" },
  { value: "tamamlanan", label: "Tamamlanan" },
] as const;

type Filter = (typeof FILTERS)[number]["value"];

function TaskList({ tasks, today }: { tasks: Task[]; today: string }) {
  return (
    <ul className="space-y-2">
      {tasks.map((t) => {
        const done = t.status === "tamamlandi";
        const overdue = !done && !!t.due_date && t.due_date < today;
        return (
          <li
            key={t.id}
            className={`flex items-start gap-3 rounded-xl border p-4 transition ${
              done
                ? "border-white/[0.04] bg-white/[0.015]"
                : "border-white/[0.06] bg-white/[0.025] hover:border-white/[0.12] hover:bg-white/[0.04]"
            }`}
          >
            <form action={toggleTask}>
              <input type="hidden" name="id" value={t.id} />
              <button
                type="submit"
                aria-label={done ? "Görevi geri al" : "Görevi tamamla"}
                title={done ? "Geri al" : "Tamamla"}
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
              {t.description ? (
                <p
                  className={`mt-1 text-xs leading-relaxed ${
                    done ? "text-slate-600" : "text-slate-400"
                  }`}
                >
                  {t.description}
                </p>
              ) : null}
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <Badge tone={PRIORITY_TONE[t.priority]}>{PRIORITY_LABEL[t.priority]}</Badge>
                <Badge tone="slate">{t.category}</Badge>
                {t.due_date ? (
                  <Badge tone={overdue ? "rose" : done ? "slate" : "sky"}>
                    <CalendarClock className="h-3 w-3" />
                    {overdue ? "Gecikmiş · " : ""}
                    {formatShort(t.due_date)}
                  </Badge>
                ) : null}
              </div>
            </div>

            <DeleteButton
              action={deleteTask}
              fields={{ id: t.id }}
              confirmText={`"${t.title}" görevini silmek istediğine emin misin?`}
            />
          </li>
        );
      })}
    </ul>
  );
}

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ durum?: string }>;
}) {
  const sp = await searchParams;
  const filter: Filter =
    sp.durum === "acik" || sp.durum === "tamamlanan" ? sp.durum : "tumu";

  const tasks = getTasks();
  const today = todayStr();

  const open = tasks.filter((t) => t.status !== "tamamlandi");
  const completed = tasks.filter((t) => t.status === "tamamlandi");
  const doneToday = completed.filter((t) => (t.completed_at ?? "").startsWith(today)).length;
  const overdue = open.filter((t) => !!t.due_date && t.due_date < today).length;

  const counts: Record<Filter, number> = {
    tumu: tasks.length,
    acik: open.length,
    tamamlanan: completed.length,
  };
  const visible = filter === "acik" ? open : filter === "tamamlanan" ? completed : tasks;

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Görevler"
        description="Yapılacaklarını planla, önceliklendir ve takip et."
        icon={<ListChecks className="h-6 w-6" />}
        accent="sky"
      />

      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Açık Görev"
          value={open.length}
          hint="tamamlanmayı bekliyor"
          icon={<ListChecks className="h-4 w-4" />}
          accent="sky"
        />
        <StatCard
          label="Bugün Tamamlanan"
          value={doneToday}
          hint="bugün bitirilen görev"
          icon={<CheckCircle2 className="h-4 w-4" />}
          accent="emerald"
        />
        <StatCard
          label="Gecikmiş"
          value={overdue}
          hint="teslim tarihi geçmiş"
          icon={<AlertTriangle className="h-4 w-4" />}
          accent={overdue > 0 ? "rose" : "indigo"}
        />
        <StatCard
          label="Toplam Tamamlanan"
          value={completed.length}
          hint="tüm zamanlar"
          icon={<Check className="h-4 w-4" />}
          accent="indigo"
        />
      </div>

      {/* Yeni görev */}
      <Card className="mb-6">
        <h2 className="mb-4 text-base font-semibold text-slate-100">Yeni Görev Ekle</h2>
        <form action={createTask} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-6">
            <label htmlFor="task-title" className={labelCls}>
              Görev
            </label>
            <input
              id="task-title"
              name="title"
              required
              maxLength={160}
              placeholder="Örn. Haftalık raporu hazırla"
              className={inputCls}
            />
          </div>
          <div className="lg:col-span-2">
            <label htmlFor="task-category" className={labelCls}>
              Kategori
            </label>
            <select id="task-category" name="category" className={selectCls} defaultValue="Genel">
              {TASK_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-2">
            <label htmlFor="task-priority" className={labelCls}>
              Öncelik
            </label>
            <select id="task-priority" name="priority" className={selectCls} defaultValue="orta">
              {TASK_PRIORITIES.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-2">
            <label htmlFor="task-due" className={labelCls}>
              Son Tarih
            </label>
            <input id="task-due" name="due_date" type="date" className={inputCls} />
          </div>
          <div className="sm:col-span-2 lg:col-span-10">
            <label htmlFor="task-desc" className={labelCls}>
              Açıklama <span className="normal-case text-slate-600">(opsiyonel)</span>
            </label>
            <input
              id="task-desc"
              name="description"
              maxLength={400}
              placeholder="Detaylar, bağlantılar veya notlar..."
              className={inputCls}
            />
          </div>
          <div className="flex items-end sm:col-span-2 lg:col-span-2">
            <SubmitButton className={`${btnPrimary} w-full`} pendingText="Ekleniyor...">
              <Plus className="h-4 w-4" />
              Görev Ekle
            </SubmitButton>
          </div>
        </form>
      </Card>

      {/* Filtreler */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <Link
            key={f.value}
            href={f.value === "tumu" ? "/gorevler" : `/gorevler?durum=${f.value}`}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition ${
              filter === f.value
                ? "border-indigo-400/30 bg-indigo-500/15 text-indigo-200"
                : "border-white/[0.07] bg-white/[0.02] text-slate-400 hover:bg-white/[0.05] hover:text-slate-200"
            }`}
          >
            {f.label}
            <span
              className={`rounded-md px-1.5 py-0.5 text-[11px] tabular-nums ${
                filter === f.value
                  ? "bg-indigo-400/20 text-indigo-200"
                  : "bg-white/[0.06] text-slate-500"
              }`}
            >
              {counts[f.value]}
            </span>
          </Link>
        ))}
      </div>

      {/* Liste */}
      {tasks.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ListChecks className="h-5 w-5" />}
            title="Henüz görev yok"
            description="Yukarıdaki formu kullanarak ilk görevini ekle. Küçük başla, tutarlı ol!"
          />
        </Card>
      ) : filter === "tumu" ? (
        <div className="space-y-6">
          <Card>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-100">Açık Görevler</h2>
              <Badge tone="sky">{open.length}</Badge>
            </div>
            {open.length === 0 ? (
              <EmptyState
                icon={<CheckCircle2 className="h-5 w-5" />}
                title="Tüm görevler tamam!"
                description="Açık görev kalmadı, harika iş çıkardın."
              />
            ) : (
              <TaskList tasks={open} today={today} />
            )}
          </Card>
          <Card>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-100">Tamamlananlar</h2>
              <Badge tone="emerald">{completed.length}</Badge>
            </div>
            {completed.length === 0 ? (
              <EmptyState
                icon={<Check className="h-5 w-5" />}
                title="Henüz tamamlanan görev yok"
                description="Bir görevi bitirdiğinde burada görünecek."
              />
            ) : (
              <TaskList tasks={completed} today={today} />
            )}
          </Card>
        </div>
      ) : (
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-100">
              {filter === "acik" ? "Açık Görevler" : "Tamamlananlar"}
            </h2>
            <Badge tone={filter === "acik" ? "sky" : "emerald"}>{visible.length}</Badge>
          </div>
          {visible.length === 0 ? (
            <EmptyState
              icon={<ListChecks className="h-5 w-5" />}
              title={
                filter === "acik" ? "Açık görev kalmadı" : "Henüz tamamlanan görev yok"
              }
              description={
                filter === "acik"
                  ? "Tebrikler, tüm görevlerini tamamladın!"
                  : "Bir görevi tamamladığında burada listelenir."
              }
            />
          ) : (
            <TaskList tasks={visible} today={today} />
          )}
        </Card>
      )}
    </div>
  );
}
