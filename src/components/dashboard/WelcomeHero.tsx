"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock,
  Dumbbell,
  NotebookPen,
  Plus,
  Wallet,
} from "lucide-react";

const QUICK_ACTIONS = [
  { href: "/gorevler", label: "Yeni Görev", icon: Plus },
  { href: "/antrenman", label: "Antrenman Ekle", icon: Dumbbell },
  { href: "/finans", label: "İşlem Ekle", icon: Wallet },
  { href: "/notlar", label: "Yeni Not", icon: NotebookPen },
];

function motivation(pct: number, total: number): string {
  if (total === 0) {
    return "Bugün için planlanmış bir adım yok. Yeni bir görev veya alışkanlık ekleyerek güne yön verebilirsin.";
  }
  if (pct >= 100) {
    return "Harika iş! Bugünkü tüm adımlarını tamamladın. Yarın da aynı ivmeyle devam et.";
  }
  if (pct >= 60) {
    return "Çok iyi gidiyorsun — birkaç küçük adım daha bugünü tamamlamaya yeter.";
  }
  if (pct > 0) {
    return "Güzel bir başlangıç yaptın. Şimdi odaklanman gereken ilk adımı seç ve devam et.";
  }
  return "Yeni bir güne temiz bir sayfayla başlıyorsun. İlk küçük adımı atmak için doğru an.";
}

export function WelcomeHero({
  name,
  greeting,
  dateLabel,
  done,
  total,
}: {
  name: string;
  greeting: string;
  dateLabel: string;
  done: number;
  total: number;
}) {
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () =>
      setTime(
        new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit" }).format(
          new Date(),
        ),
      );
    update();
    const id = window.setInterval(update, 15_000);
    return () => window.clearInterval(id);
  }, []);

  const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
  const message = motivation(pct, total);

  const R = 34;
  const C = 2 * Math.PI * R;

  return (
    <section className="relative mb-6 overflow-hidden rounded-2xl border border-line/70 bg-gradient-to-br from-primary/[0.14] via-card to-accent/[0.08] p-6 shadow-[0_24px_60px_-36px_rgba(0,0,0,0.95)] sm:p-8">
      {/* İnce ızgara dokusu ve yumuşak ışıklar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14] [background-image:linear-gradient(to_right,rgba(255,255,255,0.35)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.35)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_75%_85%_at_82%_0%,black,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-primary/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-accent/15 blur-3xl"
      />

      <div className="relative flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line/70 bg-card/60 px-3 py-1 text-[11px] font-medium text-muted backdrop-blur">
              <CalendarDays className="h-3.5 w-3.5 text-primary-soft" />
              {dateLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line/70 bg-card/60 px-3 py-1 text-[11px] font-medium tabular-nums text-muted backdrop-blur">
              <Clock className="h-3.5 w-3.5 text-[#60a5fa]" />
              <span suppressHydrationWarning>{time || "--:--"}</span>
            </span>
          </div>

          <h1 className="mt-4 text-[26px] font-semibold leading-tight tracking-tight text-ink sm:text-[32px]">
            {greeting}, {name} <span aria-hidden="true">👋</span>
          </h1>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted">{message}</p>

          <div className="mt-5 flex flex-wrap gap-2">
            {QUICK_ACTIONS.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.href}
                  href={action.href}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line/70 bg-card/60 px-3 py-1.5 text-xs font-medium text-ink/90 backdrop-blur transition duration-200 hover:-translate-y-px hover:border-primary/40 hover:bg-elevated"
                >
                  <Icon className="h-3.5 w-3.5 text-primary-soft" />
                  {action.label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Günlük ilerleme halkası */}
        <div className="flex shrink-0 items-center gap-5">
          <div className="relative h-[104px] w-[104px]">
            <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90" aria-hidden="true">
              <defs>
                <linearGradient id="heroRing" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
              </defs>
              <circle
                cx="40"
                cy="40"
                r={R}
                fill="none"
                stroke="var(--color-line)"
                strokeWidth="6"
              />
              <circle
                cx="40"
                cy="40"
                r={R}
                fill="none"
                stroke="url(#heroRing)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - pct / 100)}
                className="transition-[stroke-dashoffset] duration-700 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-semibold tracking-tight text-ink">%{pct}</span>
              <span className="text-[10px] font-medium uppercase tracking-wider text-muted">
                günlük
              </span>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-ink">Günlük ilerleme</p>
            <p className="mt-1 text-xs text-muted">
              <span className="font-semibold text-ink/90">{done}</span> / {total} adım tamamlandı
            </p>
            <p className="mt-1 text-[11px] text-muted/70">Görevler + alışkanlıklar</p>
          </div>
        </div>
      </div>
    </section>
  );
}
