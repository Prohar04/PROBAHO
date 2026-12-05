"use client";

import { Bell, ChevronRight, Menu, Monitor, Moon, PanelLeft, Search, Sun, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useState } from "react";
import { Button, buttonClass } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/fields";
import { Modal, Popover } from "@/components/ui/overlay";
import { StatusBadge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { useNotificationSettings, useProfile } from "@/lib/preferences";
import { clearStored, useHydrated, useStored } from "@/lib/store";
import type { PriorityItem } from "@/lib/types";
import { NAV, type SearchEntry } from "./nav";

const iconButton = buttonClass("ghost", "icon", "relative");
const menuItem = "flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-[13px] font-medium hover:bg-hover";

function Breadcrumbs({ index }: { index: SearchEntry[] }) {
  const pathname = usePathname();
  const top = NAV.flatMap((g) => g.items).find((i) => pathname === i.href || pathname.startsWith(`${i.href}/`));
  if (!top) return <div className="flex-1" />;
  const nested = pathname !== top.href;
  const leaf = nested ? (index.find((e) => e.href === pathname)?.label ?? "Details") : null;
  return (
    <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
      <ol className="flex min-w-0 items-center gap-1.5 text-[13px]">
        <li className={`truncate ${nested ? "max-sm:hidden" : ""}`}>
          {nested ? <Link href={top.href} className="text-secondary hover:text-foreground">{top.label}</Link> : <span aria-current="page" className="font-medium">{top.label}</span>}
        </li>
        {leaf ? (
          <>
            <li aria-hidden className="max-sm:hidden"><ChevronRight className="size-3.5 text-muted" /></li>
            <li aria-current="page" className="truncate font-medium">{leaf}</li>
          </>
        ) : null}
      </ol>
    </nav>
  );
}

function SearchDialog({ index }: { index: SearchEntry[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = words.length ? index.filter((e) => words.every((w) => `${e.label} ${e.kind} ${e.keywords}`.toLowerCase().includes(w))).slice(0, 12) : [];
  const close = () => {
    setOpen(false);
    setQuery("");
  };
  return (
    <>
      <button type="button" aria-label="Search the workspace" onClick={() => setOpen(true)} className={`${iconButton} lg:w-56 lg:justify-start lg:border lg:border-line-strong lg:bg-surface lg:px-3`}>
        <Search aria-hidden className="size-4" /><span className="text-[13px] text-muted max-lg:hidden">Search…</span>
      </button>
      <Modal open={open} title="Search the workspace" onClose={close}>
        <form onSubmit={(e) => { e.preventDefault(); if (results[0]) { router.push(results[0].href); close(); } }}>
          <SearchInput label="Search SKUs, lines, machines and reports" value={query} onValue={setQuery} />
        </form>
        <p role="status" className="mt-3 text-xs text-muted">
          {!words.length ? "Search covers the local demo catalogue only." : `${results.length} result${results.length === 1 ? "" : "s"} shown`}
        </p>
        <ul className="mt-2">
          {results.map((r) => (
            <li key={r.href}>
              <Link href={r.href} onClick={close} className="flex justify-between gap-3 rounded-md px-2.5 py-2 hover:bg-hover">
                <span className="min-w-0 truncate font-medium">{r.label}</span>
                <span className="shrink-0 text-xs text-muted">{r.kind}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Modal>
    </>
  );
}

const NONE: string[] = [];
const isIds = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x === "string");

function Notifications({ items }: { items: PriorityItem[] }) {
  const [settings] = useNotificationSettings();
  const [read, setRead] = useStored<string[]>("read", NONE, isIds);
  const visible = items.filter((i) => (i.id.startsWith("SKU") ? settings.inventory : settings.production));
  const unread = visible.filter((i) => !read.includes(i.id));
  return (
    <Popover label={`Notifications, ${unread.length} unread`} panelClass="w-80" triggerClass={iconButton}
      trigger={<><Bell aria-hidden className="size-4" />{unread.length ? <span aria-hidden className="absolute top-1 right-0.5 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-fg">{unread.length}</span> : null}</>}>
      {(close) => (
        <>
          <div className="flex items-center justify-between gap-2 px-1 pb-2">
            <p className="text-[13px] font-semibold">Demo notifications</p>
            <Button variant="ghost" size="sm" disabled={!unread.length} onClick={() => setRead(visible.map((i) => i.id))}>Mark all read</Button>
          </div>
          {visible.length ? (
            <ul className="max-h-[60dvh] overflow-y-auto">
              {visible.map((i) => (
                <li key={i.id}>
                  <Link href={i.href} onClick={() => { if (!read.includes(i.id)) setRead([...read, i.id]); close(); }} className="block rounded-md p-2 hover:bg-hover">
                    <span className="flex items-center gap-2">
                      {read.includes(i.id) ? null : <span className="size-1.5 shrink-0 rounded-full bg-primary"><span className="sr-only">Unread</span></span>}
                      <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{i.subject}</span>
                      <StatusBadge status={i.severity} />
                    </span>
                    <span className="mt-1 line-clamp-2 block text-xs text-secondary">{i.explanation}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="px-2 py-4 text-center text-[13px] text-secondary">No notifications. Check your preferences in Settings.</p>}
          <Link href="/settings?tab=notifications" onClick={close} className={`${menuItem} mt-1 justify-center border-t border-line text-secondary`}>Notification preferences</Link>
        </>
      )}
    </Popover>
  );
}

export const THEMES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

function Appearance() {
  const { theme, setTheme } = useTheme();
  const hydrated = useHydrated();
  const current = THEMES.find((t) => t.value === (hydrated ? theme : "system")) ?? THEMES[2];
  return (
    <Popover label={`Appearance: ${current.label}`} panelClass="w-44" triggerClass={`${iconButton} max-[430px]:hidden`} trigger={<current.icon aria-hidden className="size-4" />}>
      {(close) => THEMES.map(({ value, label, icon: Icon }) => (
        <button key={value} type="button" aria-pressed={current.value === value} onClick={() => { setTheme(value); close(); }} className={`${menuItem} ${current.value === value ? "bg-subtle" : ""}`}>
          <Icon aria-hidden className="size-4" />{label}
        </button>
      ))}
    </Popover>
  );
}

function UserMenu() {
  const [profile] = useProfile();
  const toast = useToast();
  return (
    <Popover label="User menu" panelClass="w-60" triggerClass={iconButton} trigger={<UserRound aria-hidden className="size-4" />}>
      {(close) => (
        <>
          <div className="border-b border-line px-2.5 pb-2">
            <p className="truncate text-[13px] font-semibold">{profile.name}</p>
            <p className="truncate text-xs text-muted">{profile.role} · demo profile</p>
          </div>
          <Link href="/settings?tab=profile" onClick={close} className={`${menuItem} mt-1`}>Profile</Link>
          <Link href="/settings?tab=appearance" onClick={close} className={menuItem}>Appearance</Link>
          <Link href="/help" onClick={close} className={menuItem}>Help &amp; Documentation</Link>
          <button type="button" className={menuItem} onClick={() => { clearStored(); close(); toast("Saved scenarios and settings on this device were reset"); }}>
            Reset data saved on this device
          </button>
        </>
      )}
    </Popover>
  );
}

export function Topbar({ index, notifications, onMenu, onCollapse }: { index: SearchEntry[]; notifications: PriorityItem[]; onMenu: () => void; onCollapse: () => void }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-1.5 border-b border-line bg-background/95 px-3 sm:gap-2 sm:px-6">
      <Button variant="ghost" size="icon" aria-label="Open navigation" onClick={onMenu} className="min-[769px]:hidden"><Menu aria-hidden className="size-5" /></Button>
      <Button variant="ghost" size="icon" aria-label="Collapse or expand sidebar" onClick={onCollapse} className="max-[769px]:hidden"><PanelLeft aria-hidden className="size-4" /></Button>
      <Breadcrumbs index={index} />
      <SearchDialog index={index} />
      <span className="rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-primary">Demo<span className="max-sm:hidden"> Data</span></span>
      <Notifications items={notifications} />
      <Appearance />
      <UserMenu />
    </header>
  );
}
