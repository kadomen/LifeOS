"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  GripVertical,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useStoredState } from "@/hooks/useStoredState";
import { useToast } from "@/components/Toast";

export type DashboardWidget = {
  id: string;
  title: string;
  description: string;
  /** Widget'ın 12 sütunlu ızgaradaki genişliği */
  colSpan: string;
  node: ReactNode;
};

const LAYOUT_KEY = "lifeos:dashboard-layout";

type LayoutPrefs = { order: string[]; hidden: string[] };

function parsePrefs(raw: string, defaultIds: string[]): LayoutPrefs {
  const fallback: LayoutPrefs = { order: defaultIds, hidden: [] };
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as { order?: unknown; hidden?: unknown };
    const savedOrder = Array.isArray(parsed.order)
      ? parsed.order.filter(
          (x): x is string => typeof x === "string" && defaultIds.includes(x),
        )
      : [];
    // Kayıtlı olmayan (yeni eklenen) widget'lar sona eklenir
    const order = [...new Set([...savedOrder, ...defaultIds])];
    const hidden = Array.isArray(parsed.hidden)
      ? parsed.hidden.filter((x): x is string => typeof x === "string" && order.includes(x))
      : [];
    // En az bir widget görünür kalmalı
    if (hidden.length >= order.length) hidden.length = order.length - 1;
    return { order, hidden };
  } catch {
    return fallback;
  }
}

export function DashboardWidgets({ widgets }: { widgets: DashboardWidget[] }) {
  const { toast } = useToast();
  const defaultIds = useMemo(() => widgets.map((w) => w.id), [widgets]);
  const byId = useMemo(() => new Map(widgets.map((w) => [w.id, w])), [widgets]);

  const [raw, setRaw] = useStoredState(LAYOUT_KEY, "");
  const prefs = useMemo(() => parsePrefs(raw, defaultIds), [raw, defaultIds]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const visibleIds = prefs.order.filter((id) => !prefs.hidden.includes(id));

  function save(next: LayoutPrefs) {
    setRaw(JSON.stringify(next));
  }

  function move(id: string, dir: -1 | 1) {
    const order = [...prefs.order];
    const i = order.indexOf(id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= order.length) return;
    [order[i], order[j]] = [order[j], order[i]];
    save({ order, hidden: prefs.hidden });
  }

  function toggleHidden(id: string) {
    const isHidden = prefs.hidden.includes(id);
    if (!isHidden && visibleIds.length <= 1) {
      toast({
        title: "En az bir widget görünür olmalı",
        description: "Diğerlerini gizlemeden önce başka bir widget'ı görünür yap.",
        tone: "warning",
      });
      return;
    }
    const hidden = isHidden
      ? prefs.hidden.filter((x) => x !== id)
      : [...prefs.hidden, id];
    save({ order: prefs.order, hidden });
  }

  function resetLayout() {
    setRaw("");
    toast({
      title: "Varsayılan düzen geri yüklendi",
      description: "Tüm widget'lar varsayılan sırasıyla görünüyor.",
      tone: "info",
    });
  }

  function closeDrawer() {
    setDrawerOpen(false);
    toast({
      title: "Pano düzeni kaydedildi",
      description: "Tercihlerin bu tarayıcıda saklanıyor.",
    });
  }

  return (
    <>
      {/* Araç çubuğu */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted">
          <span className="font-medium text-ink/80">
            {visibleIds.length} / {widgets.length}
          </span>{" "}
          widget görünür
          <span className="mx-1.5 text-line">•</span>
          <span className="text-muted/70">Düzenin otomatik kaydedilir</span>
        </p>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-line bg-elevated/60 px-3.5 py-2 text-xs font-medium text-ink transition duration-200 hover:border-primary/40 hover:bg-elevated active:scale-[0.98]"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-primary-soft" />
          Panoyu Özelleştir
        </button>
      </div>

      {/* Widget ızgarası */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-12">
        {visibleIds.map((id) => {
          const widget = byId.get(id);
          if (!widget) return null;
          return (
            <div key={id} className={`animate-fade-up min-w-0 ${widget.colSpan}`}>
              {widget.node}
            </div>
          );
        })}
      </div>

      {/* Özelleştirme çekmecesi */}
      <div
        className={`fixed inset-0 z-[60] overflow-hidden ${drawerOpen ? "" : "pointer-events-none"}`}
        aria-hidden={!drawerOpen}
      >
        <div
          onClick={closeDrawer}
          className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
            drawerOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Panoyu özelleştir"
          inert={!drawerOpen}
          className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-line bg-surface shadow-[-30px_0_80px_-30px_rgba(0,0,0,0.9)] transition-transform duration-300 ease-out ${
            drawerOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-start justify-between gap-3 border-b border-line/60 px-5 py-5">
            <div>
              <h2 className="text-base font-semibold text-ink">Panoyu Özelleştir</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Widget&apos;ları gizle, göster veya sırasını değiştir. Değişiklikler anında
                kaydedilir.
              </p>
            </div>
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Özelleştirme panelini kapat"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line/70 bg-card text-muted transition hover:bg-elevated hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <ul className="flex-1 space-y-2 overflow-y-auto p-5">
            {prefs.order.map((id, index) => {
              const widget = byId.get(id);
              if (!widget) return null;
              const hidden = prefs.hidden.includes(id);
              return (
                <li
                  key={id}
                  className={`flex items-center gap-2.5 rounded-xl border border-line/70 bg-card/70 p-3 transition ${
                    hidden ? "opacity-60" : ""
                  }`}
                >
                  <GripVertical className="hidden h-4 w-4 shrink-0 text-muted/40 sm:block" />
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-elevated text-[11px] font-semibold text-muted ring-1 ring-line/70">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-ink">{widget.title}</p>
                    <p className="truncate text-[11px] text-muted">{widget.description}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => move(id, -1)}
                      disabled={index === 0}
                      aria-label={`${widget.title} widget'ını yukarı taşı`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-line/70 text-muted transition hover:bg-elevated hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(id, 1)}
                      disabled={index === prefs.order.length - 1}
                      aria-label={`${widget.title} widget'ını aşağı taşı`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-line/70 text-muted transition hover:bg-elevated hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={!hidden}
                      aria-label={`${widget.title} widget'ını ${hidden ? "göster" : "gizle"}`}
                      title={hidden ? "Göster" : "Gizle"}
                      onClick={() => toggleHidden(id)}
                      className={`ml-1 flex h-7 w-12 items-center rounded-full border px-0.5 transition-colors duration-200 ${
                        hidden
                          ? "border-line bg-elevated text-muted"
                          : "border-primary/40 bg-primary/25 text-primary-soft"
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full bg-card shadow transition-transform duration-200 ${
                          hidden ? "translate-x-0" : "translate-x-5"
                        }`}
                      >
                        {hidden ? (
                          <EyeOff className="h-3 w-3" />
                        ) : (
                          <Eye className="h-3 w-3" />
                        )}
                      </span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="border-t border-line/60 p-5">
            <button
              type="button"
              onClick={resetLayout}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-elevated/60 px-4 py-2.5 text-sm font-medium text-ink transition duration-200 hover:bg-elevated active:scale-[0.98]"
            >
              <RotateCcw className="h-4 w-4" />
              Varsayılan Düzene Dön
            </button>
            <p className="mt-3 text-center text-[11px] text-muted/70">
              Tercihler tarayıcının yerel deposunda tutulur.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
