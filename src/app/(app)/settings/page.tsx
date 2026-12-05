import type { Metadata } from "next";
import Link from "next/link";
import { Page as Layout, PageHeader } from "@/components/layout/page-header";
import { AppearanceTab, NotificationsTab, OrganizationTab, PreferencesTab, ProfileTab, TeamTab } from "@/features/settings/tabs";

export const metadata: Metadata = { title: "Settings" };

const TABS = {
  profile: ["Profile", ProfileTab],
  organization: ["Organization", OrganizationTab],
  preferences: ["Preferences", PreferencesTab],
  notifications: ["Notifications", NotificationsTab],
  team: ["Team", TeamTab],
  appearance: ["Appearance", AppearanceTab],
} as const;

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  const active = tab && Object.hasOwn(TABS, tab) ? (tab as keyof typeof TABS) : "profile";
  const Panel = TABS[active][1];
  return (
    <Layout>
      <PageHeader title="Settings" description="Workspace and personal settings for this prototype." />
      <nav aria-label="Settings sections" className="max-w-full overflow-x-auto">
        <ul className="inline-flex gap-1 rounded-full bg-subtle p-1">
          {Object.entries(TABS).map(([key, [label]]) => (
            <li key={key}>
              <Link href={`/settings?tab=${key}`} aria-current={key === active ? "page" : undefined}
                className={`inline-flex h-8 items-center rounded-full px-3 text-[13px] font-medium whitespace-nowrap ${key === active ? "bg-ink text-ink-fg" : "text-secondary hover:bg-hover"}`}>{label}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <Panel />
    </Layout>
  );
}
