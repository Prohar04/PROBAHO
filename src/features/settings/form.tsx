"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

type Errors = Record<string, string>;

/**
 * Edits a draft of a stored value and validates it before saving on this device.
 * The draft is only held once the user types, so stored values appear after hydration.
 */
export function SettingsForm<T extends Record<string, unknown>>({ schema, stored, save, children }: {
  schema: z.ZodType<T>;
  stored: T;
  save: (value: T) => boolean;
  children: (draft: T, set: <K extends keyof T>(key: K, value: T[K]) => void, errors: Errors) => ReactNode;
}) {
  const toast = useToast();
  const [edited, setEdited] = useState<T | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const draft = edited ?? stored;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const check = schema.safeParse(draft);
    if (!check.success) {
      setErrors(Object.fromEntries(check.error.issues.map((i) => [String(i.path[0]), i.message])));
      return;
    }
    setErrors({});
    const ok = save(check.data);
    if (ok) setEdited(null);
    toast(ok ? "Saved on this device" : "This browser blocked saving");
  };

  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-4">
      {children(draft, (key, value) => setEdited({ ...draft, [key]: value }), errors)}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" variant="primary" disabled={!edited}>Save changes</Button>
        <Button variant="ghost" disabled={!edited} onClick={() => { setEdited(null); setErrors({}); }}>Discard</Button>
        <span className="text-xs text-muted">Saved on this device only.</span>
      </div>
    </form>
  );
}
