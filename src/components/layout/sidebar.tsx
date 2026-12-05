"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BRAND } from "@/lib/config/demo";
import { useOrganization, useProfile } from "@/lib/preferences";
import { NAV } from "./nav";

export function Brand() {
  return (
    <Link href="/overview" className="flex min-w-0 items-center gap-2.5 rounded-md" aria-label={`${BRAND.name} — Operations Overview`}>
      <span aria-hidden lang="bn" className="grid size-9 shrink-0 place-items-center rounded-md bg-ink font-bangla text-lg font-bold text-ink-fg">প্র</span>
      <span className="sidebar-label min-w-0">
        <span className="flex items-baseline gap-1.5 leading-tight">
          <span className="text-[15px] font-bold tracking-wide">{BRAND.name}</span>
          <span lang="bn" className="font-bangla text-[13px] text-secondary">{BRAND.bangla}</span>
        </span>
        <span className="block text-[9px] leading-snug font-semibold tracking-[0.06em] text-balance text-muted">{BRAND.tagline}</span>
      </span>
    </Link>
  );
}

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Primary" className="space-y-4">
      {NAV.map((group) => (
        <div key={group.title}>
          <p className="sidebar-label mb-1 px-2.5 text-[11px] font-semibold tracking-wider text-muted uppercase">{group.title}</p>
          <ul className="space-y-0.5">
            {group.items.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <li key={href}>
                  <Link href={href} onClick={onNavigate} title={label} aria-current={active ? "page" : undefined}
                    className={`flex h-10 items-center gap-2.5 rounded-full px-3 text-[13px] font-medium transition-colors ${active ? "bg-ink text-ink-fg" : "text-secondary hover:bg-hover hover:text-foreground"}`}>
                    <Icon aria-hidden className="size-[18px] shrink-0" />
                    <span className="sidebar-label !whitespace-nowrap">{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function SidebarFooter() {
  const [profile] = useProfile();
  const [organization] = useOrganization();
  return (
    <div className="border-t border-sidebar-line pt-3">
      <div className="sidebar-label px-1">
        <p className="truncate text-[13px] font-semibold">{organization.workspace}</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted"><span aria-hidden className="size-1.5 rounded-full bg-primary" />Demo data only</p>
      </div>
      <Link href="/settings?tab=profile" title={`${profile.name} — profile`} className="mt-2 flex items-center gap-2.5 rounded-full p-1 hover:bg-hover">
        <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-bold text-primary uppercase">{profile.initials}</span>
        <span className="sidebar-label min-w-0">
          <span className="block truncate text-[13px] font-medium">{profile.name}</span>
          <span className="block truncate text-xs text-muted">{profile.role}</span>
        </span>
      </Link>
    </div>
  );
}
