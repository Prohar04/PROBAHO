"use client";

import { Check } from "lucide-react";
import { useTheme } from "next-themes";
import { SimpleTable } from "@/components/data/simple-table";
import { THEMES } from "@/components/layout/topbar";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Segmented, Select, Switch } from "@/components/ui/fields";
import { useToast } from "@/components/ui/toast";
import { HORIZONS } from "@/lib/config/demo";
import { TEAM } from "@/lib/mock-data/workspace";
import { organizationSchema, preferencesSchema, profileSchema, useNotificationSettings, useOrganization, usePreferences, useProfile } from "@/lib/preferences";
import { useHydrated } from "@/lib/store";
import { SettingsForm } from "./form";

export function ProfileTab() {
  const [profile, save] = useProfile();
  return (
    <Card title="Profile" description="Demo values only. There is no sign-in in this prototype.">
      <SettingsForm schema={profileSchema} stored={profile} save={save}>
        {(d, set, e) => <>
          <div className="flex items-center gap-3">
            <span aria-hidden className="grid size-14 place-items-center rounded-full bg-primary-soft text-lg font-bold text-primary uppercase">{d.initials.slice(0, 3)}</span>
            <Input label="Avatar initials" value={d.initials} error={e.initials} maxLength={3} onChange={(x) => set("initials", x.target.value)} className="w-40" />
          </div>
          <Input label="Display name" value={d.name} error={e.name} onChange={(x) => set("name", x.target.value)} />
          <Input label="Email (demo value only)" type="email" value={d.email} error={e.email} onChange={(x) => set("email", x.target.value)} />
          <Input label="Role label" value={d.role} error={e.role} onChange={(x) => set("role", x.target.value)} />
        </>}
      </SettingsForm>
    </Card>
  );
}

export function OrganizationTab() {
  const [organization, save] = useOrganization();
  return (
    <Card title="Organization" description="Sample organization. The workspace name appears in the sidebar.">
      <SettingsForm schema={organizationSchema} stored={organization} save={save}>
        {(d, set, e) => <>
          <Input label="Workspace name" value={d.workspace} error={e.workspace} onChange={(x) => set("workspace", x.target.value)} />
          <Input label="Industry" value={d.industry} error={e.industry} onChange={(x) => set("industry", x.target.value)} />
          <Select label="Time zone" value={d.timeZone} onValue={(v) => set("timeZone", v as typeof d.timeZone)} hint="Stored preference. The demo schedule stays in Asia/Dhaka." options={["Asia/Dhaka", "Asia/Kolkata", "UTC"].map((z) => ({ value: z, label: z }))} />
          <Select label="Default unit" value={d.unit} onValue={(v) => set("unit", v as typeof d.unit)} hint="Stored preference. Demo quantities stay in sales units." options={["Sales units", "Cases"].map((z) => ({ value: z, label: z }))} />
        </>}
      </SettingsForm>
    </Card>
  );
}

export function PreferencesTab() {
  const [preferences, save] = usePreferences();
  return (
    <Card title="Preferences" description="Defaults applied across the workspace.">
      <SettingsForm schema={preferencesSchema} stored={preferences} save={save}>
        {(d, set) => <>
          <div><p className="mb-1 text-[13px] font-medium">Default overview range</p><Segmented label="Default overview range" value={d.overviewRange} onChange={(v) => set("overviewRange", v)} options={([7, 14, 30] as const).map((n) => ({ value: n, label: `${n} days` }))} /></div>
          <div><p className="mb-1 text-[13px] font-medium">Default demand horizon</p><Segmented label="Default demand horizon" value={d.demandHorizon} onChange={(v) => set("demandHorizon", v)} options={HORIZONS.map((n) => ({ value: n, label: `${n} days` }))} /></div>
          <Switch label="Compact tables" hint="Reduce row padding in data tables" checked={d.compactTables} onChange={(v) => set("compactTables", v)} />
        </>}
      </SettingsForm>
    </Card>
  );
}

export function NotificationsTab() {
  const [settings, save] = useNotificationSettings();
  const toast = useToast();
  const update = (next: typeof settings) => toast(save(next) ? "Saved on this device" : "This browser blocked saving");
  return (
    <Card title="Notifications" description="In-app demo notifications only. No email, SMS or WhatsApp is sent.">
      <div className="max-w-xl space-y-4">
        <Switch label="Inventory risk alerts" hint="Critical and At Risk SKUs" checked={settings.inventory} onChange={(inventory) => update({ ...settings, inventory })} />
        <Switch label="Production exceptions" hint="Overload, changeover, material and delay flags" checked={settings.production} onChange={(production) => update({ ...settings, production })} />
      </div>
    </Card>
  );
}

export function TeamTab() {
  return (
    <Card title="Team" description="Fictional sample roles." action={<Badge>Sample</Badge>}>
      <SimpleTable table={{ title: "Sample team", columns: ["Name", "Role"], rows: TEAM.map((m) => [m.name, m.role]) }} />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button disabled aria-describedby="invite-note">Invite member</Button>
        <p id="invite-note" className="text-[13px] text-secondary">Not available in prototype — there is no account provisioning.</p>
      </div>
    </Card>
  );
}

export function AppearanceTab() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const hydrated = useHydrated();
  const current = hydrated ? theme : undefined;
  return (
    <Card title="Appearance" description="Applies immediately and is remembered in this browser.">
      <div role="group" aria-label="Theme" className="grid max-w-xl gap-3 sm:grid-cols-3">
        {THEMES.map(({ value, label, icon: Icon }) => (
          <button key={value} type="button" aria-pressed={current === value} onClick={() => setTheme(value)}
            className={`rounded-lg border-2 p-3 text-left hover:bg-subtle ${current === value ? "border-primary" : "border-line"}`}>
            <span className="flex items-center justify-between"><Icon aria-hidden className="size-5" />{current === value ? <Check aria-hidden className="size-4 text-primary" /> : null}</span>
            <span className="mt-2 block font-semibold">{label}</span>
            <span className="block text-xs text-muted">{value === "system" ? "Follows your device setting" : `Always ${value}`}</span>
          </button>
        ))}
      </div>
      {hydrated ? <p role="status" className="mt-3 flex items-center gap-2 text-[13px] text-secondary">Showing now: <StatusBadge status="info" label={resolvedTheme === "dark" ? "Dark theme" : "Light theme"} /></p> : null}
    </Card>
  );
}
