"use server";

import { revalidatePath } from "next/cache";
import * as repo from "@/lib/repository";

function refresh() {
  revalidatePath("/", "layout");
}

export async function createGoal(formData: FormData): Promise<void> {
  await repo.createGoal({
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    category: String(formData.get("category") ?? "Kişisel"),
    targetValue: Number(formData.get("target_value") ?? 0),
    currentValue: Number(formData.get("current_value") ?? 0),
    unit: String(formData.get("unit") ?? ""),
    deadline: String(formData.get("deadline") ?? ""),
  });
  refresh();
}

export async function addGoalProgress(formData: FormData): Promise<void> {
  await repo.addGoalProgress(Number(formData.get("id")), Number(formData.get("delta")));
  refresh();
}

export async function deleteGoal(formData: FormData): Promise<void> {
  await repo.deleteGoal(Number(formData.get("id")));
  refresh();
}
