"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { nowLocal } from "@/lib/dates";
import { TASK_CATEGORIES, TASK_PRIORITIES } from "@/lib/constants";

function refresh() {
  revalidatePath("/", "layout");
}

export async function createTask(formData: FormData): Promise<void> {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;

  const description = String(formData.get("description") ?? "").trim();
  const categoryRaw = String(formData.get("category") ?? "Genel");
  const category = (TASK_CATEGORIES as readonly string[]).includes(categoryRaw)
    ? categoryRaw
    : "Genel";
  const priorityRaw = String(formData.get("priority") ?? "orta");
  const priority = TASK_PRIORITIES.some((p) => p.value === priorityRaw)
    ? priorityRaw
    : "orta";
  const dueRaw = String(formData.get("due_date") ?? "").trim();
  const due_date = /^\d{4}-\d{2}-\d{2}$/.test(dueRaw) ? dueRaw : null;

  getDb()
    .prepare(
      `INSERT INTO tasks (title, description, category, priority, due_date, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(title, description, category, priority, due_date, nowLocal());

  refresh();
}

export async function toggleTask(formData: FormData): Promise<void> {
  const id = Number(formData.get("id"));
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

  refresh();
}

export async function deleteTask(formData: FormData): Promise<void> {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;
  getDb().prepare("DELETE FROM tasks WHERE id = ?").run(id);
  refresh();
}
