"use client";

import { Search, X } from "lucide-react";
import { useId, type ComponentProps, type ReactNode } from "react";

const control =
  "h-[38px] w-full min-w-0 rounded-md border border-line-strong bg-surface px-3 text-sm text-foreground placeholder:text-muted aria-invalid:border-danger";

type FieldProps = { label: string; hint?: string; error?: string; hideLabel?: boolean; className?: string };

function Field({ label, hint, error, hideLabel, className = "", id, children }: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className={hideLabel ? "sr-only" : "mb-1 block text-[13px] font-medium"}>{label}</label>
      {children}
      {error ? <p id={`${id}-note`} className="mt-1 text-xs text-danger">{error}</p> : hint ? <p id={`${id}-note`} className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

const describe = (id: string, { error, hint }: FieldProps) => ({
  id,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error || hint ? `${id}-note` : undefined,
});

export function Input({ label, hint, error, hideLabel, className, ...props }: FieldProps & ComponentProps<"input">) {
  const id = useId();
  const field = { label, hint, error, hideLabel, className };
  return (
    <Field {...field} id={id}>
      <input {...props} {...describe(id, field)} className={control} />
    </Field>
  );
}

export type Option = { value: string; label: string };

export function Select({ label, hint, error, hideLabel, className, options, onValue, ...props }: FieldProps & { options: Option[]; onValue: (value: string) => void } & ComponentProps<"select">) {
  const id = useId();
  const field = { label, hint, error, hideLabel, className };
  return (
    <Field {...field} id={id}>
      <select {...props} {...describe(id, field)} className={control} onChange={(e) => onValue(e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Field>
  );
}

export function SearchInput({ label, value, onValue, placeholder, className = "" }: { label: string; value: string; onValue: (v: string) => void; placeholder?: string; className?: string }) {
  const id = useId();
  return (
    <div className={`relative min-w-0 ${className}`}>
      <label htmlFor={id} className="sr-only">{label}</label>
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
      <input id={id} type="text" value={value} placeholder={placeholder ?? label} onChange={(e) => onValue(e.target.value)} className={`${control} px-9`} />
      {value ? (
        <button type="button" aria-label="Clear search" onClick={() => onValue("")} className="absolute top-1/2 right-1.5 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-hover">
          <X aria-hidden className="size-4" />
        </button>
      ) : null}
    </div>
  );
}

export function Switch({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <label htmlFor={id} className="block text-[13px] font-medium">{label}</label>
        {hint ? <p id={`${id}-note`} className="text-xs text-muted">{hint}</p> : null}
      </div>
      <button id={id} type="button" role="switch" aria-checked={checked} aria-describedby={hint ? `${id}-note` : undefined} onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors ${checked ? "border-primary bg-primary" : "border-line-strong bg-subtle"}`}>
        <span aria-hidden className={`absolute top-[3px] size-4 rounded-full transition-[left] ${checked ? "left-[23px] bg-primary-fg" : "left-[3px] bg-muted"}`} />
      </button>
    </div>
  );
}

/** Pill tabs for short, mutually exclusive choices. */
export function Segmented<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string; count?: number }[]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="inline-flex max-w-full flex-wrap gap-1 rounded-[22px] bg-subtle p-1">
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}
          className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-colors ${o.value === value ? "bg-ink text-ink-fg" : "text-secondary hover:bg-hover"}`}>
          {o.label}
          {o.count === undefined ? null : <span className="text-[11px] tabular-nums opacity-80">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}
