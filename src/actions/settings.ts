"use server";

import { revalidatePath } from "next/cache";
import * as repo from "@/lib/repository";

export async function updateProfile(formData: FormData): Promise<void> {
  const name = String(formData.get("display_name") ?? "").trim();
  if (!name) return;
  await repo.setSetting("display_name", [...name].slice(0, 40).join(""));
  revalidatePath("/", "layout");
}
