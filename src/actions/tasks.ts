"use server";

import { revalidatePath } from "next/cache";
import * as repo from "@/lib/repository";

function refresh() {
  revalidatePath("/", "layout");
}

export async function createTask(formData: FormData): Promise<void> {
  await repo.createTask({
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    category: String(formData.get("category") ?? "Genel"),
    priority: String(formData.get("priority") ?? "orta"),
    dueDate: String(formData.get("due_date") ?? ""),
  });
  refresh();
}

export async function toggleTask(formData: FormData): Promise<void> {
  await repo.toggleTask(Number(formData.get("id")));
  refresh();
}

export async function deleteTask(formData: FormData): Promise<void> {
  await repo.deleteTask(Number(formData.get("id")));
  refresh();
}
