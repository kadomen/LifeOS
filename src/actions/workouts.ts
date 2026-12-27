"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { isValidDateStr, nowLocal, todayStr } from "@/lib/dates";
import { WORKOUT_INTENSITIES, WORKOUT_TYPES } from "@/lib/constants";

function refresh() {
  revalidatePath("/", "layout");
}

export async function createWorkout(formData: FormData): Promise<void> {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;

  const dateRaw = String(formData.get("date") ?? "").trim();
  const date = isValidDateStr(dateRaw) ? dateRaw : todayStr();

  const typeRaw = String(formData.get("type") ?? "");
  const type = WORKOUT_TYPES.some((t) => t.value === typeRaw) ? typeRaw : "Diğer";

  const durationRaw = Number(formData.get("duration_min") ?? 0);
  const duration_min =
    Number.isFinite(durationRaw) && durationRaw > 0 ? Math.min(1440, Math.round(durationRaw)) : 0;

  const caloriesRaw = Number(formData.get("calories") ?? 0);
  const calories =
    Number.isFinite(caloriesRaw) && caloriesRaw > 0 ? Math.min(20000, Math.round(caloriesRaw)) : 0;

  const intensityRaw = String(formData.get("intensity") ?? "Orta");
  const intensity = (WORKOUT_INTENSITIES as readonly string[]).includes(intensityRaw)
    ? intensityRaw
    : "Orta";

  const notes = String(formData.get("notes") ?? "").trim();

  getDb()
    .prepare(
      `INSERT INTO workouts (date, title, type, duration_min, calories, intensity, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(date, title, type, duration_min, calories, intensity, notes, nowLocal());

  refresh();
}

export async function deleteWorkout(formData: FormData): Promise<void> {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;
  getDb().prepare("DELETE FROM workouts WHERE id = ?").run(id);
  refresh();
}
