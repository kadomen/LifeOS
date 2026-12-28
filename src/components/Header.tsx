"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Bell,
  ChevronDown,
  Menu,
  Search,
  Settings,
  Sparkles,
  Target,
} from "lucide-react";
import { initialsOf } from "@/lib/format";
import type { AppNotification } from "@/lib/types";

const TONE_DOT: Record<AppNotification["tone"], string> = {
  danger: "bg-negative",
  warning: "bg-warning",
  info: "bg-accent",
};

function NotificationsMenu({ notifications }: { notifications: AppNotification[] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Bildirimler${notifications.length ? ` (${notifications.length})` : ""}`}
        aria-expanded={open}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-line/70 bg-card/70 text-muted transition hover:border-line hover:bg-elevated hover:text-ink"
      >
        <Bell className="h-[18px] w-[18px]" />
        {notifications.length > 0 ? (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold leading-none text-white ring-2 ring-canvas">
            {notifications.length}
          </span>
        ) : null}
      </button>

      {open ? (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="animate-fade-up absolute right-0 top-full z-50 mt-2 w-[300px] rounded-2xl border border-line bg-card p-2 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.9)] sm:w-[340px]">
            <div className="flex items-center justify-between px-3 pb-2 pt-1.5">
              <p className="text-sm font-semibold text-ink">Bildirimler</p>
              <span className="rounded-md bg-elevated px-1.5 py-0.5 text-[11px] font-medium text-muted">
                {notifications.length}
              </span>
            </div>
            {notifications.length === 0 ? (
              <p className="px-3 pb-3 pt-2 text-xs leading-relaxed text-muted">
                Şu an yeni bildirim yok. Her şey yolunda görünüyor ✨
              </p>
            ) : (
              <ul className="max-h-[320px] space-y-0.5 overflow-y-auto">
                {notifications.map((n) => (
                  <li key={n.id}>
                    <Link
                      href={n.href}
                      onClick={() => setOpen(false)}
                      className="flex items-start gap-3 rounded-xl px-3 py-2.5 transition hover:bg-elevated/80"
                    >
                      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${TONE_DOT[n.tone]}`} />
                      <span className="min-w-0">
                        <span className="block text-[13px] font-medium text-ink">{n.title}</span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                          {n.description}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}

function ProfileMenu({ profileName }: { profileName: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Profil menüsü"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-xl border border-line/70 bg-card/70 p-1 pr-1 transition hover:border-line hover:bg-elevated sm:pr-2.5"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent text-[11px] font-bold text-white">
          {initialsOf(profileName)}
        </span>
        <span className="hidden text-[13px] font-medium text-ink sm:block">{profileName}</span>
        <ChevronDown
          className={`hidden h-3.5 w-3.5 text-muted transition-transform sm:block ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open ? (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="animate-fade-up absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-line bg-card p-2 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.9)]">
            <div className="flex items-center gap-3 px-3 py-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-sm font-bold text-white">
                {initialsOf(profileName)}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-ink">{profileName}</span>
                <span className="block text-xs text-muted">Yerel Profil</span>
              </span>
            </div>
            <div className="my-1.5 h-px bg-line/70" />
            <Link
              href="/ayarlar"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-muted transition hover:bg-elevated/80 hover:text-ink"
            >
              <Settings className="h-4 w-4" />
              Ayarlar
            </Link>
            <Link
              href="/hedefler"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-muted transition hover:bg-elevated/80 hover:text-ink"
            >
              <Target className="h-4 w-4" />
              Hedeflerim
            </Link>
            <div className="mt-1.5 rounded-xl bg-surface/70 px-3 py-2.5">
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
                <Sparkles className="h-3 w-3 text-primary-soft" />
                Veriler bu bilgisayarda, SQLite ile saklanır.
              </p>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

export function Header({
  profileName,
  notifications,
  onOpenMobileMenu,
  onOpenSearch,
}: {
  profileName: string;
  notifications: AppNotification[];
  onOpenMobileMenu: () => void;
  onOpenSearch: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line/60 bg-canvas/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onOpenMobileMenu}
        aria-label="Menüyü aç"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line/70 bg-card/70 text-muted transition hover:bg-elevated hover:text-ink lg:hidden"
      >
        <Menu className="h-[18px] w-[18px]" />
      </button>

      <Link href="/" className="flex items-center gap-2 lg:hidden">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary-soft shadow-[0_6px_18px_-6px_rgba(139,92,246,0.8)]">
          <Sparkles className="h-4 w-4 text-white" />
        </span>
        <span className="text-[15px] font-semibold tracking-tight text-ink">LifeOS</span>
      </Link>

      <button
        type="button"
        onClick={onOpenSearch}
        className="hidden w-full max-w-[360px] items-center gap-2.5 rounded-xl border border-line/70 bg-card/60 px-3.5 py-2 text-sm text-muted transition hover:border-line hover:bg-elevated/70 sm:flex"
      >
        <Search className="h-4 w-4 shrink-0" />
        <span className="flex-1 truncate text-left">Sayfa ara veya bir bölüme git…</span>
        <kbd className="shrink-0 rounded-md border border-line bg-elevated px-1.5 py-0.5 text-[10px] font-medium text-muted">
          Ctrl K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Ara"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-line/70 bg-card/70 text-muted transition hover:bg-elevated hover:text-ink sm:hidden"
        >
          <Search className="h-[18px] w-[18px]" />
        </button>
        <NotificationsMenu notifications={notifications} />
        <ProfileMenu profileName={profileName} />
      </div>
    </header>
  );
}
