"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { isValidDateStr, nowLocal, todayStr } from "@/lib/dates";
import { HABIT_COLORS } from "@/lib/constants";

function refresh() {
  revalidatePath("/", "layout");
}

export async function createHabit(formData: FormData): Promise<void> {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;

  const iconRaw = String(formData.get("icon") ?? "✅").trim();
  const icon = iconRaw ? [...iconRaw].slice(0, 2).join("") : "✅";

  const colorRaw = String(formData.get("color") ?? "#6366f1");
  const color = HABIT_COLORS.some((c) => c.value === colorRaw) ? colorRaw : "#6366f1";

  const targetRaw = Number(formData.get("target_per_week") ?? 7);
  const target_per_week =
    Number.isFinite(targetRaw) && targetRaw >= 1 ? Math.min(7, Math.round(targetRaw)) : 7;

  getDb()
    .prepare(
      `INSERT INTO habits (name, icon, color, target_per_week, created_at)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(name, icon, color, target_per_week, nowLocal());

  refresh();
}

export async function toggleHabit(formData: FormData): Promise<void> {
  const habitId = Number(formData.get("habit_id"));
  const date = String(formData.get("date") ?? "");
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
    db.prepare("DELETE FROM habit_logs WHERE habit_id = ? AND date = ?").run(
      habitId,
      date,
    );
  } else {
    db.prepare("INSERT INTO habit_logs (habit_id, date) VALUES (?, ?)").run(
      habitId,
      date,
    );
  }

  refresh();
}

export async function deleteHabit(formData: FormData): Promise<void> {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;
  getDb().prepare("DELETE FROM habits WHERE id = ?").run(id);
  refresh();
}
