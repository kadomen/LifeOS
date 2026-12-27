"use client";

import { Trash2 } from "lucide-react";

export function DeleteButton({
  action,
  fields,
  confirmText = "Bu kaydı silmek istediğine emin misin?",
  className = "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-400",
}: {
  action: (formData: FormData) => Promise<void>;
  fields: Record<string, string | number>;
  confirmText?: string;
  className?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(confirmText)) e.preventDefault();
      }}
      className="shrink-0"
    >
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <button type="submit" title="Sil" aria-label="Sil" className={className}>
        <Trash2 className="h-4 w-4" />
      </button>
    </form>
  );
}
