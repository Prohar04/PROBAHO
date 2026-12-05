import type { ReactNode } from "react";

export function PageHeader({ title, description, badge, actions }: { title: string; description: string; badge?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-[30px] sm:leading-tight">{title}</h1>
          {badge}
        </div>
        <p className="mt-1 max-w-2xl text-secondary">{description}</p>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

/** Vertical rhythm and container-query root shared by every page. */
export function Page({ children }: { children: ReactNode }) {
  return <div className="@container animate-rise space-y-5">{children}</div>;
}
