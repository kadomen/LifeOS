"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, Sparkles, X } from "lucide-react";
import { initialsOf } from "@/lib/format";
import { NAV_GROUPS, SETTINGS_ITEM } from "./navigation";

function isActiveRoute(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar({
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
  profileName,
}: {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  profileName: string;
}) {
  const pathname = usePathname();
  const SettingsIcon = SETTINGS_ITEM.icon;
  const settingsActive = isActiveRoute(pathname, SETTINGS_ITEM.href);

  return (
    <>
      {/* Mobil arka plan */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      ) : null}

      <aside
        aria-label="Kenar çubuğu"
        className={`fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-line/60 bg-surface/95 backdrop-blur-xl transition-[transform,width] duration-300 ease-out lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "lg:w-[76px]" : "lg:w-[264px]"}`}
      >
        {/* Logo */}
        <div
          className={`flex h-16 shrink-0 items-center gap-3 border-b border-line/50 px-5 ${
            collapsed ? "lg:justify-center lg:px-0" : ""
          }`}
        >
          <Link href="/" onClick={onCloseMobile} className="flex items-center gap-3">
            <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-soft shadow-[0_8px_20px_-8px_rgba(139,92,246,0.9)]">
              <Sparkles className="h-[18px] w-[18px] text-white" />
            </span>
            <span className={collapsed ? "lg:hidden" : ""}>
              <span className="block text-[15px] font-semibold leading-tight tracking-tight text-ink">
                LifeOS
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-muted/70">
                Personal OS
              </span>
            </span>
          </Link>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Menüyü kapat"
            className="ml-auto flex h-9 w-9 items-center justify-center rounded-lg text-muted transition hover:bg-elevated hover:text-ink lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Gezinme */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4">
          {NAV_GROUPS.map((group, groupIndex) => (
            <div key={group.label} className={groupIndex > 0 ? "mt-5" : ""}>
              <p
                className={`mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted/60 ${
                  collapsed ? "lg:hidden" : ""
                }`}
              >
                {group.label}
              </p>
              {collapsed ? (
                <div className="mx-auto mb-2 hidden h-px w-7 bg-line/70 lg:block" />
              ) : null}
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active = isActiveRoute(pathname, item.href);
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onCloseMobile}
                        title={collapsed ? item.label : undefined}
                        aria-current={active ? "page" : undefined}
                        className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors duration-200 ${
                          collapsed ? "lg:justify-center lg:px-0" : ""
                        } ${
                          active
                            ? "bg-primary/10 text-ink"
                            : "text-muted hover:bg-elevated/70 hover:text-ink"
                        }`}
                      >
                        {active ? (
                          <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-primary" />
                        ) : null}
                        <Icon
                          className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                            active ? "text-primary-soft" : "text-muted/80 group-hover:text-ink"
                          }`}
                        />
                        <span className={`truncate ${collapsed ? "lg:hidden" : ""}`}>
                          {item.label}
                        </span>
                        {active ? (
                          <span
                            className={`ml-auto h-1.5 w-1.5 rounded-full bg-primary ${
                              collapsed ? "lg:hidden" : ""
                            }`}
                          />
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Profil + ayarlar */}
        <div className="shrink-0 border-t border-line/50 p-3">
          {/* Genişletilmiş görünüm */}
          <div
            className={`flex items-center gap-2.5 rounded-xl border border-line/70 bg-card/70 p-2 ${
              collapsed ? "lg:hidden" : ""
            }`}
          >
            <Link
              href="/ayarlar"
              onClick={onCloseMobile}
              className="flex min-w-0 flex-1 items-center gap-2.5"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent text-[11px] font-bold text-white">
                {initialsOf(profileName)}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-medium text-ink">
                  {profileName}
                </span>
                <span className="block text-[11px] text-muted">Yerel Profil</span>
              </span>
            </Link>
            <Link
              href={SETTINGS_ITEM.href}
              onClick={onCloseMobile}
              title="Ayarlar"
              aria-label="Ayarlar"
              aria-current={settingsActive ? "page" : undefined}
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                settingsActive
                  ? "bg-primary/15 text-primary-soft"
                  : "text-muted hover:bg-elevated hover:text-ink"
              }`}
            >
              <SettingsIcon className="h-4 w-4" />
            </Link>
          </div>

          {/* Daraltılmış görünüm (yalnız masaüstü) */}
          <div className={`hidden flex-col items-center gap-1.5 ${collapsed ? "lg:flex" : ""}`}>
            <Link
              href="/ayarlar"
              title={profileName}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-[11px] font-bold text-white"
            >
              {initialsOf(profileName)}
            </Link>
            <Link
              href={SETTINGS_ITEM.href}
              title="Ayarlar"
              aria-label="Ayarlar"
              className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
                settingsActive
                  ? "bg-primary/15 text-primary-soft"
                  : "text-muted hover:bg-elevated hover:text-ink"
              }`}
            >
              <SettingsIcon className="h-[18px] w-[18px]" />
            </Link>
          </div>
        </div>

        {/* Daralt / genişlet düğmesi */}
        <button
          type="button"
          onClick={onToggleCollapse}
          title={collapsed ? "Kenar çubuğunu genişlet" : "Kenar çubuğunu daralt"}
          aria-label={collapsed ? "Kenar çubuğunu genişlet" : "Kenar çubuğunu daralt"}
          aria-expanded={!collapsed}
          className="absolute -right-3 top-[70px] hidden h-6 w-6 items-center justify-center rounded-full border border-line bg-card text-muted shadow-md transition hover:border-primary/50 hover:text-ink lg:flex"
        >
          {collapsed ? (
            <ChevronRight className="h-3.5 w-3.5" />
          ) : (
            <ChevronLeft className="h-3.5 w-3.5" />
          )}
        </button>
      </aside>
    </>
  );
}
