"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { CommandPalette } from "./CommandPalette";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { ToastProvider } from "./Toast";
import { useStoredState } from "@/hooks/useStoredState";
import type { AppNotification } from "@/lib/types";

const COLLAPSE_KEY = "lifeos:sidebar-collapsed";

export function AppShell({
  children,
  profileName,
  notifications,
}: {
  children: ReactNode;
  profileName: string;
  notifications: AppNotification[];
}) {
  const [collapsedRaw, setCollapsedRaw] = useStoredState(COLLAPSE_KEY, "0");
  const collapsed = collapsedRaw === "1";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Klavye kısayolları: Ctrl/Cmd+K → hızlı arama, Esc → kapat
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      } else if (e.key === "Escape") {
        setMobileOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleCollapsed = useCallback(() => {
    setCollapsedRaw(collapsed ? "0" : "1");
  }, [collapsed, setCollapsedRaw]);

  const closeMobile = useCallback(() => setMobileOpen(false), []);
  const openMobile = useCallback(() => setMobileOpen(true), []);
  const openSearch = useCallback(() => setPaletteOpen(true), []);
  const closeSearch = useCallback(() => setPaletteOpen(false), []);

  return (
    <ToastProvider>
      <div className="min-h-screen">
        <Sidebar
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          onToggleCollapse={toggleCollapsed}
          onCloseMobile={closeMobile}
          profileName={profileName}
        />
        <div
          className={`flex min-h-screen flex-col transition-[padding] duration-300 ease-out ${
            collapsed ? "lg:pl-[76px]" : "lg:pl-[264px]"
          }`}
        >
          <Header
            profileName={profileName}
            notifications={notifications}
            onOpenMobileMenu={openMobile}
            onOpenSearch={openSearch}
          />
          <main className="flex-1">
            <div className="mx-auto w-full max-w-[1400px] px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-8">
              {children}
            </div>
          </main>
        </div>
      </div>
      <CommandPalette open={paletteOpen} onClose={closeSearch} />
    </ToastProvider>
  );
}
