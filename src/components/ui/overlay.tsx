"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

const placements = {
  center: "m-auto w-[min(560px,calc(100vw-32px))] max-h-[85dvh] rounded-xl max-sm:m-0 max-sm:h-dvh max-sm:max-h-dvh max-sm:w-screen max-sm:max-w-none max-sm:rounded-none",
  right: "mr-0 ml-auto h-dvh max-h-dvh w-[min(420px,100vw)] max-sm:w-screen max-sm:max-w-none",
  left: "mr-auto ml-0 h-dvh max-h-dvh w-[min(280px,85vw)]",
};

/** Native modal dialog: focus containment, Escape and inert background come from the platform. */
export function Modal({ open, title, onClose, children, placement = "center", bare = false }: { open: boolean; title: string; onClose: () => void; children: ReactNode; placement?: keyof typeof placements; bare?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} aria-labelledby={titleId} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}
      className={`border border-line bg-surface p-0 ${placements[placement]}`}>
      {open ? (
        <div className="flex h-full max-h-[inherit] flex-col">
          <header className={`flex items-center justify-between gap-3 px-4 py-3 ${bare ? "justify-end" : "border-b border-line"}`}>
            <h2 id={titleId} className={bare ? "sr-only" : "text-base font-semibold"}>{title}</h2>
            <button type="button" aria-label="Close" onClick={onClose} className="grid size-9 shrink-0 place-items-center rounded-full text-secondary hover:bg-hover">
              <X aria-hidden className="size-4" />
            </button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
        </div>
      ) : null}
    </dialog>
  );
}

/** Button with a dropdown panel; closes on Escape, outside press or when a link is followed. */
export function Popover({ label, trigger, triggerClass, children, panelClass = "w-64" }: { label: string; trigger: ReactNode; triggerClass: string; children: (close: () => void) => ReactNode; panelClass?: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const press = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", press);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", press);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <div ref={root} className="sm:relative" onBlur={(e) => e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <button ref={button} type="button" aria-label={label} aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen(!open)} className={triggerClass}>
        {trigger}
      </button>
      {open ? (
        <div id={id} className={`absolute z-30 animate-rise rounded-lg border border-line bg-surface p-2 shadow-xl max-sm:fixed max-sm:inset-x-3 max-sm:top-16 max-sm:w-auto sm:top-full sm:right-0 sm:mt-2 ${panelClass}`}>
          {children(() => setOpen(false))}
        </div>
      ) : null}
    </div>
  );
}
