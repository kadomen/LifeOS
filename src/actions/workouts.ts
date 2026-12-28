"use server";

import { revalidatePath } from "next/cache";
import * as repo from "@/lib/repository";

function refresh() {
  revalidatePath("/", "layout");
}

export async function createWorkout(formData: FormData): Promise<void> {
  await repo.createWorkout({
    title: String(formData.get("title") ?? ""),
    date: String(formData.get("date") ?? ""),
    type: String(formData.get("type") ?? ""),
    durationMin: Number(formData.get("duration_min") ?? 0),
    calories: Number(formData.get("calories") ?? 0),
    intensity: String(formData.get("intensity") ?? "Orta"),
    notes: String(formData.get("notes") ?? ""),
  });
  refresh();
}

export async function deleteWorkout(formData: FormData): Promise<void> {
  await repo.deleteWorkout(Number(formData.get("id")));
  refresh();
}
