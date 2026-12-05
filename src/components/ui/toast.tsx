"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

const Context = createContext<(message: string) => void>(() => {});
export const useToast = () => useContext(Context);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ message: string; n: number } | null>(null);
  const show = useCallback((message: string) => setToast((t) => ({ message, n: (t?.n ?? 0) + 1 })), []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);
  return (
    <Context.Provider value={show}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
        {toast ? <p key={toast.n} className="animate-rise rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-ink-fg shadow-lg">{toast.message}</p> : null}
      </div>
    </Context.Provider>
  );
}
