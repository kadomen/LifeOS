"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CornerDownLeft, Search } from "lucide-react";
import { ALL_NAV_ITEMS } from "./navigation";

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;
  return <PaletteDialog onClose={onClose} />;
}

function PaletteDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);

  const results = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr-TR");
    if (!q) return ALL_NAV_ITEMS;
    return ALL_NAV_ITEMS.filter((item) =>
      `${item.label} ${item.description}`.toLocaleLowerCase("tr-TR").includes(q),
    );
  }, [query]);

  const activeIndex = results.length === 0 ? -1 : Math.min(index, results.length - 1);

  function go(href: string) {
    onClose();
    router.push(href);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndex(Math.min(results.length - 1, activeIndex + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndex(Math.max(0, activeIndex - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = results[activeIndex];
      if (item) go(item.href);
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center bg-black/60 px-4 pt-[10vh] backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Hızlı arama"
        onKeyDown={onKeyDown}
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-up w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-card shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)]"
      >
        <div className="flex items-center gap-3 border-b border-line/70 px-4">
          <Search className="h-4 w-4 shrink-0 text-muted" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
            }}
            placeholder="Sayfa ara veya bir bölüme git…"
            aria-label="Sayfa ara"
            className="h-13 w-full bg-transparent py-4 text-sm text-ink placeholder:text-muted/60 outline-none"
          />
          <kbd className="hidden shrink-0 rounded-md border border-line bg-elevated px-1.5 py-0.5 text-[10px] font-medium text-muted sm:block">
            ESC
          </kbd>
        </div>

        <ul className="max-h-[340px] overflow-y-auto p-2" role="listbox" aria-label="Sonuçlar">
          {results.length === 0 ? (
            <li className="px-3 py-8 text-center text-sm text-muted">
              &quot;{query}&quot; için sonuç bulunamadı.
            </li>
          ) : (
            results.map((item, i) => {
              const Icon = item.icon;
              const active = i === activeIndex;
              return (
                <li key={item.href} role="option" aria-selected={active}>
                  <button
                    type="button"
                    onMouseEnter={() => setIndex(i)}
                    onClick={() => go(item.href)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                      active ? "bg-primary/12 text-ink" : "text-muted hover:bg-elevated/70"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ${
                        active
                          ? "bg-primary/15 text-primary-soft ring-primary/25"
                          : "bg-elevated text-muted ring-line/70"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-ink">{item.label}</span>
                      <span className="block truncate text-xs text-muted">{item.description}</span>
                    </span>
                    {active ? <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-muted" /> : null}
                  </button>
                </li>
              );
            })
          )}
        </ul>

        <div className="flex items-center justify-between border-t border-line/70 px-4 py-2.5 text-[11px] text-muted">
          <span>
            <kbd className="rounded border border-line bg-elevated px-1 py-0.5">↑</kbd>{" "}
            <kbd className="rounded border border-line bg-elevated px-1 py-0.5">↓</kbd> gezin
          </span>
          <span>
            <kbd className="rounded border border-line bg-elevated px-1 py-0.5">Enter</kbd> aç
          </span>
        </div>
      </div>
    </div>
  );
}
