"use client";

import { z } from "zod";
import { BRAND } from "@/lib/config/demo";
import { useStored } from "@/lib/store";

const text = (label: string, max = 60) => z.string().trim().min(2, `${label} needs at least 2 characters`).max(max, `${label} is limited to ${max} characters`);

export const profileSchema = z.object({
  name: text("Display name"),
  email: z.email("Enter a valid email address (demo value only)"),
  role: text("Role"),
  initials: z.string().trim().regex(/^[A-Za-z]{1,3}$/, "Use 1–3 letters"),
});
export const organizationSchema = z.object({
  workspace: text("Workspace name"),
  industry: text("Industry"),
  timeZone: z.enum(["Asia/Dhaka", "Asia/Kolkata", "UTC"]),
  unit: z.enum(["Sales units", "Cases"]),
});
export const preferencesSchema = z.object({
  overviewRange: z.union([z.literal(7), z.literal(14), z.literal(30)]),
  demandHorizon: z.union([z.literal(7), z.literal(14), z.literal(30), z.literal(60), z.literal(90)]),
  compactTables: z.boolean(),
});
export const notificationSchema = z.object({ inventory: z.boolean(), production: z.boolean() });

const validator = (schema: z.ZodType) => (value: unknown) => schema.safeParse(value).success;
const isProfile = validator(profileSchema);
const isOrganization = validator(organizationSchema);
const isPreferences = validator(preferencesSchema);
const isNotifications = validator(notificationSchema);

const PROFILE: z.infer<typeof profileSchema> = { name: "Demo User", email: "demo.user@example.com", role: "Planner", initials: "DU" };
const ORGANIZATION: z.infer<typeof organizationSchema> = { workspace: BRAND.workspace, industry: "FMCG manufacturing", timeZone: "Asia/Dhaka", unit: "Sales units" };
const PREFERENCES: z.infer<typeof preferencesSchema> = { overviewRange: 14, demandHorizon: 30, compactTables: false };
const NOTIFICATIONS: z.infer<typeof notificationSchema> = { inventory: true, production: true };

export function useProfile() {
  return useStored("profile", PROFILE, isProfile);
}
export function useOrganization() {
  return useStored("organization", ORGANIZATION, isOrganization);
}
export function usePreferences() {
  return useStored("preferences", PREFERENCES, isPreferences);
}
export function useNotificationSettings() {
  return useStored("notifications", NOTIFICATIONS, isNotifications);
}
