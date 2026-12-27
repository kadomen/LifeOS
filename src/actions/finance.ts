"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { isValidDateStr, nowLocal, todayStr } from "@/lib/dates";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/lib/constants";

function refresh() {
  revalidatePath("/", "layout");
}

export async function createTransaction(formData: FormData): Promise<void> {
  const typeRaw = String(formData.get("type") ?? "");
  if (typeRaw !== "gelir" && typeRaw !== "gider") return;
  const type = typeRaw;

  const amountRaw = String(formData.get("amount") ?? "").replace(",", ".");
  const amount = Number(amountRaw);
  if (!Number.isFinite(amount) || amount <= 0) return;

  const dateRaw = String(formData.get("date") ?? "").trim();
  const date = isValidDateStr(dateRaw) ? dateRaw : todayStr();

  const categoryRaw = String(formData.get("category") ?? "").trim();
  const allowed = type === "gelir" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const category = (allowed as readonly string[]).includes(categoryRaw)
    ? categoryRaw
    : type === "gelir"
      ? "Diğer"
      : "Diğer";

  const description = String(formData.get("description") ?? "").trim();

  getDb()
    .prepare(
      `INSERT INTO transactions (date, type, category, amount, description, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(date, type, category, Math.round(amount * 100) / 100, description, nowLocal());

  refresh();
}

export async function deleteTransaction(formData: FormData): Promise<void> {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;
  getDb().prepare("DELETE FROM transactions WHERE id = ?").run(id);
  refresh();
}
