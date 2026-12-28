import { getDb } from "./db";
import type {
  Goal,
  Habit,
  HabitLog,
  Note,
  StudySession,
  Task,
  Transaction,
  Workout,
} from "./types";

/* ------------------------------- Görevler ------------------------------- */

export function getTasks(): Task[] {
  return getDb()
    .prepare(
      `SELECT * FROM tasks
       ORDER BY CASE status WHEN 'tamamlandi' THEN 1 ELSE 0 END,
                CASE priority WHEN 'yuksek' THEN 0 WHEN 'orta' THEN 1 ELSE 2 END,
                COALESCE(due_date, '9999-12-31') ASC,
                id DESC`,
    )
    .all() as unknown as Task[];
}

export function getFocusTasks(today: string, limit = 8): Task[] {
  return getDb()
    .prepare(
      `SELECT * FROM tasks
       WHERE status != 'tamamlandi' AND (due_date IS NULL OR due_date <= ?)
       ORDER BY CASE priority WHEN 'yuksek' THEN 0 WHEN 'orta' THEN 1 ELSE 2 END,
                COALESCE(due_date, '9999-12-31') ASC, id DESC
       LIMIT ?`,
    )
    .all(today, limit) as unknown as Task[];
}

export function getTasksCompletedOn(day: string): Task[] {
  return getDb()
    .prepare(
      `SELECT * FROM tasks WHERE status = 'tamamlandi' AND completed_at LIKE ?
       ORDER BY completed_at DESC`,
    )
    .all(`${day}%`) as unknown as Task[];
}

/* ----------------------------- Alışkanlıklar ----------------------------- */

export function getActiveHabits(): Habit[] {
  return getDb()
    .prepare("SELECT * FROM habits WHERE archived = 0 ORDER BY id ASC")
    .all() as unknown as Habit[];
}

export function getHabitLogsBetween(start: string, end: string): HabitLog[] {
  return getDb()
    .prepare("SELECT habit_id, date FROM habit_logs WHERE date >= ? AND date <= ?")
    .all(start, end) as unknown as HabitLog[];
}

export function getAllHabitLogs(): HabitLog[] {
  return getDb()
    .prepare("SELECT habit_id, date FROM habit_logs ORDER BY date ASC")
    .all() as unknown as HabitLog[];
}

/* ------------------------------ Antrenman ------------------------------- */

export function getWorkouts(limit = 30): Workout[] {
  return getDb()
    .prepare("SELECT * FROM workouts ORDER BY date DESC, id DESC LIMIT ?")
    .all(limit) as unknown as Workout[];
}

export function getWorkoutsBetween(start: string, end: string): Workout[] {
  return getDb()
    .prepare(
      "SELECT * FROM workouts WHERE date >= ? AND date <= ? ORDER BY date DESC, id DESC",
    )
    .all(start, end) as unknown as Workout[];
}

/* -------------------------------- Finans -------------------------------- */

export function getTransactionsByMonth(ym: string): Transaction[] {
  return getDb()
    .prepare(
      "SELECT * FROM transactions WHERE date LIKE ? ORDER BY date DESC, id DESC",
    )
    .all(`${ym}-%`) as unknown as Transaction[];
}

export function getRecentTransactions(limit = 5): Transaction[] {
  return getDb()
    .prepare("SELECT * FROM transactions ORDER BY date DESC, id DESC LIMIT ?")
    .all(limit) as unknown as Transaction[];
}

/* --------------------------------- Ders --------------------------------- */

export function getStudySessions(limit = 30): StudySession[] {
  return getDb()
    .prepare("SELECT * FROM study_sessions ORDER BY date DESC, id DESC LIMIT ?")
    .all(limit) as unknown as StudySession[];
}

export function getStudyBetween(start: string, end: string): StudySession[] {
  return getDb()
    .prepare(
      "SELECT * FROM study_sessions WHERE date >= ? AND date <= ? ORDER BY date DESC, id DESC",
    )
    .all(start, end) as unknown as StudySession[];
}

/* ---------------------------- Dashboard ekstra --------------------------- */

/** Son n gün için günlük tamamlanan görev sayıları */
export function getCompletedTasksByDay(startDay: string): { day: string; count: number }[] {
  return getDb()
    .prepare(
      `SELECT substr(completed_at, 1, 10) AS day, COUNT(*) AS count
       FROM tasks WHERE status = 'tamamlandi' AND completed_at >= ?
       GROUP BY day ORDER BY day ASC`,
    )
    .all(`${startDay} 00:00:00`) as unknown as { day: string; count: number }[];
}

/** Son n gün için günlük alışkanlık işaretleme sayıları */
export function getHabitCheckinsByDay(
  start: string,
  end: string,
): { date: string; count: number }[] {
  return getDb()
    .prepare(
      `SELECT date, COUNT(*) AS count FROM habit_logs
       WHERE date >= ? AND date <= ? GROUP BY date ORDER BY date ASC`,
    )
    .all(start, end) as unknown as { date: string; count: number }[];
}

export function getRecentCompletedTasks(limit = 5): Task[] {
  return getDb()
    .prepare(
      `SELECT * FROM tasks WHERE status = 'tamamlandi' AND completed_at IS NOT NULL
       ORDER BY completed_at DESC LIMIT ?`,
    )
    .all(limit) as unknown as Task[];
}

/** Bugün ve sonrası için teslim tarihi olan açık görevler */
export function getUpcomingTasks(today: string, limit = 6): Task[] {
  return getDb()
    .prepare(
      `SELECT * FROM tasks
       WHERE status != 'tamamlandi' AND due_date IS NOT NULL AND due_date >= ?
       ORDER BY due_date ASC, id DESC LIMIT ?`,
    )
    .all(today, limit) as unknown as Task[];
}

/* -------------------------------- Hedefler ------------------------------- */

export function getGoals(): Goal[] {
  return getDb()
    .prepare(
      `SELECT * FROM goals
       ORDER BY CASE status WHEN 'aktif' THEN 0 ELSE 1 END,
                CASE WHEN deadline IS NULL THEN 1 ELSE 0 END, deadline ASC, id DESC`,
    )
    .all() as unknown as Goal[];
}

/* --------------------------------- Notlar -------------------------------- */

export function getNotes(): Note[] {
  return getDb()
    .prepare("SELECT * FROM notes ORDER BY pinned DESC, updated_at DESC, id DESC")
    .all() as unknown as Note[];
}

/* -------------------------------- Ayarlar -------------------------------- */

export function getSetting(key: string, fallback: string): string {
  const row = getDb().prepare("SELECT value FROM settings WHERE key = ?").get(key) as
    | { value?: string }
    | undefined;
  return row?.value ?? fallback;
}

/* --------------------------- Takvim / Analiz ----------------------------- */

export function getAllTransactions(): Transaction[] {
  return getDb()
    .prepare("SELECT * FROM transactions ORDER BY date DESC, id DESC")
    .all() as unknown as Transaction[];
}
