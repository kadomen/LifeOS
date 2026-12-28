"use server";

import { revalidatePath } from "next/cache";
import * as repo from "@/lib/repository";

function refresh() {
  revalidatePath("/", "layout");
}

export async function createTransaction(formData: FormData): Promise<void> {
  const amountRaw = String(formData.get("amount") ?? "").replace(",", ".");
  await repo.createTransaction({
    type: String(formData.get("type") ?? ""),
    amount: Number(amountRaw),
    category: String(formData.get("category") ?? ""),
    date: String(formData.get("date") ?? ""),
    description: String(formData.get("description") ?? ""),
  });
  refresh();
}

export async function deleteTransaction(formData: FormData): Promise<void> {
  await repo.deleteTransaction(Number(formData.get("id")));
  refresh();
}
