import { addDays, formatShort, todayStr } from "./dates";
import { getActiveHabits, getGoals, getHabitLogsBetween, getTasks } from "./queries";
import type { AppNotification } from "./types";

/** Bildirim merkezi — yalnızca mevcut verilerden türetilir, sahte bildirim yok. */
export function getNotifications(): AppNotification[] {
  const today = todayStr();
  const list: AppNotification[] = [];

  const openTasks = getTasks().filter((t) => t.status !== "tamamlandi");
  const overdue = openTasks.filter((t) => t.due_date && t.due_date < today);
  const dueToday = openTasks.filter((t) => t.due_date === today);

  if (overdue.length > 0) {
    list.push({
      id: "overdue-tasks",
      title: "Gecikmiş görevler",
      description: `${overdue.length} görevin teslim tarihi geçti`,
      href: "/gorevler?durum=acik",
      tone: "danger",
    });
  }

  if (dueToday.length > 0) {
    list.push({
      id: "due-today",
      title: "Bugün teslim edilecek görevler",
      description: `${dueToday.length} görev bugün son gün`,
      href: "/gorevler",
      tone: "info",
    });
  }

  const habits = getActiveHabits();
  if (habits.length > 0) {
    const doneToday = new Set(
      getHabitLogsBetween(today, today).map((l) => l.habit_id),
    );
    const undone = habits.filter((h) => !doneToday.has(h.id)).length;
    if (undone > 0) {
      list.push({
        id: "habits-today",
        title: "Alışkanlık hatırlatması",
        description: `${undone} alışkanlık bugün henüz işaretlenmedi`,
        href: "/aliskanliklar",
        tone: "warning",
      });
    }
  }

  const soon = addDays(today, 7);
  const upcomingGoals = getGoals().filter(
    (g) => g.status === "aktif" && g.deadline && g.deadline >= today && g.deadline <= soon,
  );
  for (const goal of upcomingGoals.slice(0, 2)) {
    list.push({
      id: `goal-${goal.id}`,
      title: "Yaklaşan hedef tarihi",
      description: `${goal.title} — ${formatShort(goal.deadline as string)}`,
      href: "/hedefler",
      tone: "info",
    });
  }

  return list.slice(0, 6);
}
