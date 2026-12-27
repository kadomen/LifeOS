"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

export function SubmitButton({
  children,
  className,
  pendingText = "Kaydediliyor...",
  title,
}: {
  children: ReactNode;
  className?: string;
  pendingText?: string;
  title?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className} title={title}>
      {pending ? pendingText : children}
    </button>
  );
}
