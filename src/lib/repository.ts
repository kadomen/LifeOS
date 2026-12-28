/**
 * Repository katmanı — tüm yazma işlemleri (ve doğrulama/normalizasyon) burada.
 *
 * Faz 2'de Supabase'e geçerken sadece bu dosyadaki fonksiyonların gövdeleri
 * Supabase sorgularıyla değiştirilir; server action'lar ve arayüz aynı kalır.
 * Tüm fonksiyonlar bilinçli olarak asenkron imzaya sahiptir.
 */

import { getDb } from "./db";
import { isValidDateStr, nowLocal, todayStr } from "./dates";
import {
  EXPENSE_CATEGORIES,
  GOAL_CATEGORIES,
  HABIT_COLORS,
  INCOME_CATEGORIES,
  NOTE_COLORS,
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  WORKOUT_INTENSITIES,
  WORKOUT_TYPES,
} from "./constants";

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/* -------------------------------- Görevler ------------------------------- */

export type CreateTaskInput = {
  title: string;
  description?: string;
  category?: string;
  priority?: string;
  dueDate?: string;
};

export async function createTask(input: CreateTaskInput): Promise<void> {
  const title = input.title.trim();
  if (!title) return;

  const description = (input.description ?? "").trim();
  const category = (TASK_CATEGORIES as readonly string[]).includes(input.category ?? "")
    ? (input.category as string)
    : "Genel";
  const priority = TASK_PRIORITIES.some((p) => p.value === input.priority)
    ? (input.priority as string)
    : "orta";
  const dueRaw = (input.dueDate ?? "").trim();
  const due_date = isValidDateStr(dueRaw) ? dueRaw : null;

  getDb()
    .prepare(
      `INSERT INTO tasks (title, description, category, priority, due_date, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(title, description, category, priority, due_date, nowLocal());
}

export async function toggleTask(id: number): Promise<void> {
  if (!Number.isInteger(id)) return;
  const db = getDb();
  const row = db.prepare("SELECT status FROM tasks WHERE id = ?").get(id) as
    | { status?: string }
    | undefined;
  if (!row) return;

  if (row.status === "tamamlandi") {
    db.prepare(
      "UPDATE tasks SET status = 'yapilacak', completed_at = NULL WHERE id = ?",
    ).run(id);
  } else {
    db.prepare(
      "UPDATE tasks SET status = 'tamamlandi', completed_at = ? WHERE id = ?",
    ).run(nowLocal(), id);
  }
}

export async function deleteTask(id: number): Promise<void> {
  if (!Number.isInteger(id)) return;
  getDb().prepare("DELETE FROM tasks WHERE id = ?").run(id);
}

/* ------------------------------ Alışkanlıklar ----------------------------- */

export type CreateHabitInput = {
  name: string;
  icon?: string;
  color?: string;
  targetPerWeek?: number;
};

export async function createHabit(input: CreateHabitInput): Promise<void> {
  const name = input.name.trim();
  if (!name) return;

  const iconRaw = (input.icon ?? "✅").trim();
  const icon = iconRaw ? [...iconRaw].slice(0, 2).join("") : "✅";
  const color = HABIT_COLORS.some((c) => c.value === input.color)
    ? (input.color as string)
    : "#6366f1";
  const target = Number(input.targetPerWeek ?? 7);
  const target_per_week = Number.isFinite(target) && target >= 1 ? clamp(Math.round(target), 1, 7) : 7;

  getDb()
    .prepare(
      `INSERT INTO habits (name, icon, color, target_per_week, created_at)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(name, icon, color, target_per_week, nowLocal());
}

export async function toggleHabit(habitId: number, date: string): Promise<void> {
  if (!Number.isInteger(habitId) || !isValidDateStr(date)) return;
  // Gelecek günler işaretlenemez
  if (date > todayStr()) return;

  const db = getDb();
  const habit = db.prepare("SELECT id FROM habits WHERE id = ?").get(habitId);
  if (!habit) return;

  const existing = db
    .prepare("SELECT 1 AS x FROM habit_logs WHERE habit_id = ? AND date = ?")
    .get(habitId, date);
  if (existing) {
    db.prepare("DELETE FROM habit_logs WHERE habit_id = ? AND date = ?").run(habitId, date);
  } else {
    db.prepare("INSERT INTO habit_logs (habit_id, date) VALUES (?, ?)").run(habitId, date);
  }
}

export async function deleteHabit(id: number): Promise<void> {
  if (!Number.isInteger(id)) return;
  getDb().prepare("DELETE FROM habits WHERE id = ?").run(id);
}

/* ------------------------------- Antrenman ------------------------------- */

export type CreateWorkoutInput = {
  title: string;
  date?: string;
  type?: string;
  durationMin?: number;
  calories?: number;
  intensity?: string;
  notes?: string;
};

export async function createWorkout(input: CreateWorkoutInput): Promise<void> {
  const title = input.title.trim();
  if (!title) return;

  const date = input.date && isValidDateStr(input.date) ? input.date : todayStr();
  const type = WORKOUT_TYPES.some((t) => t.value === input.type) ? (input.type as string) : "Diğer";

  const durationRaw = Number(input.durationMin ?? 0);
  const duration_min = Number.isFinite(durationRaw) && durationRaw > 0 ? clamp(Math.round(durationRaw), 1, 1440) : 0;

  const caloriesRaw = Number(input.calories ?? 0);
  const calories = Number.isFinite(caloriesRaw) && caloriesRaw > 0 ? clamp(Math.round(caloriesRaw), 0, 20000) : 0;

  const intensity = (WORKOUT_INTENSITIES as readonly string[]).includes(input.intensity ?? "")
    ? (input.intensity as string)
    : "Orta";

  const notes = (input.notes ?? "").trim();

  getDb()
    .prepare(
      `INSERT INTO workouts (date, title, type, duration_min, calories, intensity, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(date, title, type, duration_min, calories, intensity, notes, nowLocal());
}

export async function deleteWorkout(id: number): Promise<void> {
  if (!Number.isInteger(id)) return;
  getDb().prepare("DELETE FROM workouts WHERE id = ?").run(id);
}

/* --------------------------------- Finans -------------------------------- */

export type CreateTransactionInput = {
  type: string;
  amount: number;
  category?: string;
  date?: string;
  description?: string;
};

export async function createTransaction(input: CreateTransactionInput): Promise<void> {
  if (input.type !== "gelir" && input.type !== "gider") return;
  const type = input.type;

  const amount = Number(input.amount);
  if (!Number.isFinite(amount) || amount <= 0) return;

  const date = input.date && isValidDateStr(input.date) ? input.date : todayStr();
  const allowed = type === "gelir" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const category = (allowed as readonly string[]).includes(input.category ?? "")
    ? (input.category as string)
    : "Diğer";
  const description = (input.description ?? "").trim();

  getDb()
    .prepare(
      `INSERT INTO transactions (date, type, category, amount, description, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(date, type, category, round2(amount), description, nowLocal());
}

export async function deleteTransaction(id: number): Promise<void> {
  if (!Number.isInteger(id)) return;
  getDb().prepare("DELETE FROM transactions WHERE id = ?").run(id);
}

/* ---------------------------------- Ders --------------------------------- */

export type CreateStudySessionInput = {
  subject: string;
  topic?: string;
  durationMin: number;
  date?: string;
  notes?: string;
};

export async function createStudySession(input: CreateStudySessionInput): Promise<void> {
  const subject = input.subject.trim();
  if (!subject) return;

  const durationRaw = Number(input.durationMin);
  if (!Number.isFinite(durationRaw) || durationRaw <= 0) return;
  const duration_min = clamp(Math.round(durationRaw), 1, 1440);

  const date = input.date && isValidDateStr(input.date) ? input.date : todayStr();
  const topic = (input.topic ?? "").trim();
  const notes = (input.notes ?? "").trim();

  getDb()
    .prepare(
      `INSERT INTO study_sessions (date, subject, topic, duration_min, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(date, subject, topic, duration_min, notes, nowLocal());
}

export async function deleteStudySession(id: number): Promise<void> {
  if (!Number.isInteger(id)) return;
  getDb().prepare("DELETE FROM study_sessions WHERE id = ?").run(id);
}

/* -------------------------------- Hedefler ------------------------------- */

export type CreateGoalInput = {
  title: string;
  description?: string;
  category?: string;
  targetValue?: number;
  currentValue?: number;
  unit?: string;
  deadline?: string;
};

export async function createGoal(input: CreateGoalInput): Promise<void> {
  const title = input.title.trim();
  if (!title) return;

  const description = (input.description ?? "").trim();
  const category = (GOAL_CATEGORIES as readonly string[]).includes(input.category ?? "")
    ? (input.category as string)
    : "Kişisel";

  const targetRaw = Number(input.targetValue ?? 100);
  const target_value =
    Number.isFinite(targetRaw) && targetRaw > 0 ? round2(clamp(targetRaw, 0.01, 1_000_000_000)) : 100;

  const currentRaw = Number(input.currentValue ?? 0);
  const current_value = Number.isFinite(currentRaw)
    ? round2(clamp(currentRaw, 0, target_value))
    : 0;

  const unit = (input.unit ?? "").trim().slice(0, 12);
  const deadlineRaw = (input.deadline ?? "").trim();
  const deadline = isValidDateStr(deadlineRaw) ? deadlineRaw : null;
  const status = current_value >= target_value ? "tamamlandi" : "aktif";

  getDb()
    .prepare(
      `INSERT INTO goals (title, description, category, target_value, current_value, unit, deadline, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(title, description, category, target_value, current_value, unit, deadline, status, nowLocal());
}

export async function addGoalProgress(id: number, delta: number): Promise<void> {
  if (!Number.isInteger(id) || !Number.isFinite(delta) || delta === 0) return;
  const db = getDb();
  const row = db
    .prepare("SELECT target_value, current_value FROM goals WHERE id = ?")
    .get(id) as { target_value?: number; current_value?: number } | undefined;
  if (!row || row.target_value == null || row.current_value == null) return;

  const next = round2(clamp(row.current_value + delta, 0, row.target_value));
  const status = next >= row.target_value ? "tamamlandi" : "aktif";
  db.prepare("UPDATE goals SET current_value = ?, status = ? WHERE id = ?").run(next, status, id);
}

export async function deleteGoal(id: number): Promise<void> {
  if (!Number.isInteger(id)) return;
  getDb().prepare("DELETE FROM goals WHERE id = ?").run(id);
}

/* --------------------------------- Notlar -------------------------------- */

export type NoteInput = {
  title: string;
  content?: string;
  color?: string;
};

export async function createNote(input: NoteInput): Promise<void> {
  const title = input.title.trim();
  if (!title) return;
  const content = (input.content ?? "").trim();
  const color = NOTE_COLORS.some((c) => c.value === input.color)
    ? (input.color as string)
    : "violet";
  const now = nowLocal();
  getDb()
    .prepare(
      `INSERT INTO notes (title, content, color, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(title, content, color, now, now);
}

export async function updateNote(id: number, input: NoteInput): Promise<void> {
  if (!Number.isInteger(id)) return;
  const title = input.title.trim();
  if (!title) return;
  const content = (input.content ?? "").trim();
  const color = NOTE_COLORS.some((c) => c.value === input.color)
    ? (input.color as string)
    : "violet";
  getDb()
    .prepare("UPDATE notes SET title = ?, content = ?, color = ?, updated_at = ? WHERE id = ?")
    .run(title, content, color, nowLocal(), id);
}

export async function toggleNotePin(id: number): Promise<void> {
  if (!Number.isInteger(id)) return;
  getDb()
    .prepare("UPDATE notes SET pinned = CASE pinned WHEN 1 THEN 0 ELSE 1 END WHERE id = ?")
    .run(id);
}

export async function deleteNote(id: number): Promise<void> {
  if (!Number.isInteger(id)) return;
  getDb().prepare("DELETE FROM notes WHERE id = ?").run(id);
}

/* -------------------------------- Ayarlar -------------------------------- */

export async function setSetting(key: string, value: string): Promise<void> {
  getDb()
    .prepare(
      "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    )
    .run(key, value);
}
