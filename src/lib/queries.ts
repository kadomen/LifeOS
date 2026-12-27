import { getDb } from "./db";
import type {
  Habit,
  HabitLog,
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
