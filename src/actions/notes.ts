"use server";

import { revalidatePath } from "next/cache";
import * as repo from "@/lib/repository";

function refresh() {
  revalidatePath("/", "layout");
}

export async function createNote(formData: FormData): Promise<void> {
  await repo.createNote({
    title: String(formData.get("title") ?? ""),
    content: String(formData.get("content") ?? ""),
    color: String(formData.get("color") ?? "violet"),
  });
  refresh();
}

export async function updateNote(formData: FormData): Promise<void> {
  await repo.updateNote(Number(formData.get("id")), {
    title: String(formData.get("title") ?? ""),
    content: String(formData.get("content") ?? ""),
    color: String(formData.get("color") ?? "violet"),
  });
  refresh();
}

export async function toggleNotePin(formData: FormData): Promise<void> {
  await repo.toggleNotePin(Number(formData.get("id")));
  refresh();
}

export async function deleteNote(formData: FormData): Promise<void> {
  await repo.deleteNote(Number(formData.get("id")));
  refresh();
}
