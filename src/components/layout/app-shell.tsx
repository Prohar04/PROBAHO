"use client";

import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Modal } from "@/components/ui/overlay";
import { ToastProvider } from "@/components/ui/toast";
import { usePreferences } from "@/lib/preferences";
import { useStored } from "@/lib/store";
import type { PriorityItem } from "@/lib/types";
import type { SearchEntry } from "./nav";
import { Brand, SidebarFooter, SidebarNav } from "./sidebar";
import { Topbar } from "./topbar";

type Mode = "auto" | "expanded" | "collapsed";
const isMode = (v: unknown) => v === "auto" || v === "expanded" || v === "collapsed";

export function AppShell({ children, index, notifications }: { children: ReactNode; index: SearchEntry[]; notifications: PriorityItem[] }) {
  const pathname = usePathname();
  const [mode, setMode] = useStored<Mode>("sidebar", "auto", isMode);
  const [preferences] = usePreferences();
  const [drawerPath, setDrawerPath] = useState<string | null>(null);

  const toggle = () => {
    const expanded = mode === "expanded" || (mode === "auto" && window.matchMedia("(min-width: 1025px)").matches);
    setMode(expanded ? "collapsed" : "expanded");
  };

  return (
    <ToastProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-ink-fg">Skip to content</a>
      <div data-sidebar={mode} data-density={preferences.compactTables ? "compact" : "comfortable"} className="flex min-h-dvh">
        <aside className="sidebar sticky top-0 flex h-dvh shrink-0 flex-col gap-5 overflow-y-auto border-r border-sidebar-line bg-sidebar px-3 py-3.5 transition-[width] duration-200 max-[769px]:hidden">
          <Brand />
          <SidebarNav />
          <div className="mt-auto"><SidebarFooter /></div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar index={index} notifications={notifications} onMenu={() => setDrawerPath(pathname)} onCollapse={toggle} />
          <main id="main" tabIndex={-1} className="mx-auto w-full max-w-[1600px] flex-1 p-4 outline-none sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
      {/* Open only on the page it was opened from, so any navigation closes it. */}
      <Modal open={drawerPath === pathname} title="Navigation" placement="left" bare onClose={() => setDrawerPath(null)}>
        <div data-sidebar="expanded" className="space-y-5">
          <div className="sidebar !w-full space-y-5">
            <Brand />
            <SidebarNav onNavigate={() => setDrawerPath(null)} />
            <SidebarFooter />
          </div>
        </div>
      </Modal>
    </ToastProvider>
  );
}
