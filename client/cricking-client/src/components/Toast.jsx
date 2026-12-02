/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useMemo, useState } from "react";

const ToastContext = createContext(() => {});

// Small, non-blocking notifications that replace window.alert.
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const toast = useCallback((message, tone = "success") => {
    const id = Date.now() + Math.random();
    setToasts((list) => [...list.slice(-2), { id, message, tone }]);
    setTimeout(() => dismiss(id), 3800);
  }, [dismiss]);

  const api = useMemo(() => ({
    success: (m) => toast(m, "success"),
    error: (m) => toast(m, "error"),
  }), [toast]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[60] flex flex-col items-center gap-2 px-4" role="status" aria-live="polite">
        {toasts.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => dismiss(t.id)}
            className={`pointer-events-auto flex max-w-md items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm shadow-2xl backdrop-blur animate-fade-up ${
              t.tone === "error"
                ? "border-red-500/30 bg-red-950/90 text-red-100"
                : "border-pitch-500/30 bg-ink-850/95 text-zinc-100"
            }`}
          >
            <span className={`h-2 w-2 shrink-0 rounded-full ${t.tone === "error" ? "bg-red-400" : "bg-pitch-400"}`} />
            {t.message}
          </button>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
