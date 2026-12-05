import { AppShell } from "@/components/layout/app-shell";
import { getSearchIndex } from "@/lib/services/search";
import { getPriorityItems } from "@/lib/services/overview";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const [index, notifications] = await Promise.all([getSearchIndex(), getPriorityItems()]);
  return <AppShell index={index} notifications={notifications}>{children}</AppShell>;
}
