"use server";

import { revalidatePath } from "next/cache";
import * as repo from "@/lib/repository";

function refresh() {
  revalidatePath("/", "layout");
}

export async function createHabit(formData: FormData): Promise<void> {
  await repo.createHabit({
    name: String(formData.get("name") ?? ""),
    icon: String(formData.get("icon") ?? "✅"),
    color: String(formData.get("color") ?? "#6366f1"),
    targetPerWeek: Number(formData.get("target_per_week") ?? 7),
  });
  refresh();
}

export async function toggleHabit(formData: FormData): Promise<void> {
  await repo.toggleHabit(Number(formData.get("habit_id")), String(formData.get("date") ?? ""));
  refresh();
}

export async function deleteHabit(formData: FormData): Promise<void> {
  await repo.deleteHabit(Number(formData.get("id")));
  refresh();
}
