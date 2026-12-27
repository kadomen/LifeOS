"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { isValidDateStr, nowLocal, todayStr } from "@/lib/dates";

function refresh() {
  revalidatePath("/", "layout");
}

export async function createStudySession(formData: FormData): Promise<void> {
  const subject = String(formData.get("subject") ?? "").trim();
  if (!subject) return;

  const topic = String(formData.get("topic") ?? "").trim();
  const durationRaw = Number(formData.get("duration_min") ?? 0);
  if (!Number.isFinite(durationRaw) || durationRaw <= 0) return;
  const duration_min = Math.min(1440, Math.round(durationRaw));

  const dateRaw = String(formData.get("date") ?? "").trim();
  const date = isValidDateStr(dateRaw) ? dateRaw : todayStr();

  const notes = String(formData.get("notes") ?? "").trim();

  getDb()
    .prepare(
      `INSERT INTO study_sessions (date, subject, topic, duration_min, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(date, subject, topic, duration_min, notes, nowLocal());

  refresh();
}

export async function deleteStudySession(formData: FormData): Promise<void> {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;
  getDb().prepare("DELETE FROM study_sessions WHERE id = ?").run(id);
  refresh();
}
