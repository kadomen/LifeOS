"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen,
  Dumbbell,
  LayoutDashboard,
  ListChecks,
  Menu,
  Repeat2,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";

const NAV = [
  { href: "/", label: "Genel Bakış", icon: LayoutDashboard, iconColor: "text-indigo-400" },
  { href: "/gorevler", label: "Görevler", icon: ListChecks, iconColor: "text-sky-400" },
  { href: "/aliskanliklar", label: "Alışkanlıklar", icon: Repeat2, iconColor: "text-emerald-400" },
  { href: "/antrenman", label: "Antrenman", icon: Dumbbell, iconColor: "text-orange-400" },
  { href: "/finans", label: "Finans", icon: Wallet, iconColor: "text-amber-400" },
  { href: "/ders", label: "Ders & Çalışma", icon: BookOpen, iconColor: "text-fuchsia-400" },
];

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/30">
        <Sparkles className="h-5 w-5 text-white" />
      </span>
      <span>
        <span className="block text-lg font-bold leading-tight tracking-tight text-white">
          LifeOS
        </span>
        <span className="block text-[11px] font-medium text-slate-500">
          Yaşam İşletim Sistemi
        </span>
      </span>
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Mobil üst bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.06] bg-[#070b14]/85 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Brand />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Menüyü aç"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-200"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {/* Mobil arka plan */}
      {open ? (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        />
      ) : null}

      {/* Kenar çubuğu */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/[0.06] bg-[#0a0f1c]/95 backdrop-blur-xl transition-transform duration-300 lg:w-64 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-6 pb-6 pt-7">
          <Brand />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Menüyü kapat"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.05] lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600">
            Menü
          </p>
          {NAV.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "border border-indigo-400/20 bg-gradient-to-r from-indigo-500/20 to-violet-500/10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                    : "border border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 transition ${
                    active ? "text-indigo-300" : item.iconColor
                  }`}
                />
                <span>{item.label}</span>
                {active ? (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-400 shadow-[0_0_10px_2px_rgba(129,140,248,0.6)]" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="m-4 rounded-xl border border-white/[0.06] bg-white/[0.03] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            Yerel Sunucu
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
            Tüm verilerin bu bilgisayarda SQLite ile güvenle saklanıyor.
          </p>
        </div>
      </aside>
    </>
  );
}
