"use server";

import { revalidatePath } from "next/cache";
import * as repo from "@/lib/repository";

function refresh() {
  revalidatePath("/", "layout");
}

export async function createStudySession(formData: FormData): Promise<void> {
  await repo.createStudySession({
    subject: String(formData.get("subject") ?? ""),
    topic: String(formData.get("topic") ?? ""),
    durationMin: Number(formData.get("duration_min") ?? 0),
    date: String(formData.get("date") ?? ""),
    notes: String(formData.get("notes") ?? ""),
  });
  refresh();
}

export async function deleteStudySession(formData: FormData): Promise<void> {
  await repo.deleteStudySession(Number(formData.get("id")));
  refresh();
}
