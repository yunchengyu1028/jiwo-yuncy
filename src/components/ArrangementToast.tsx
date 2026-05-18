import React from "react";
import { cn } from "@/lib/utils";
import { usePreferences } from "@/settings/preferences";
import type { ArrangementIntentType } from "@/lib/arrangementIntent";

export type ArrangementToastData = {
  id: string;
  intentType: ArrangementIntentType;
  title: string;
  arrangementUid: string;
};

type ArrangementToastProps = {
  toast: ArrangementToastData;
  onConfirm?: (id: string, uid: string) => void;
  onIgnore?: (id: string, uid: string) => void;
  onUndo?: (id: string, uid: string) => void;
  onOk?: (id: string) => void;
  onDismiss?: (id: string) => void;
};

function ToastIcon({ type }: { type: ArrangementIntentType }) {
  if (type === "create") {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </span>
    );
  }
  if (type === "complete") {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-600">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 6L9 17l-5-5" />
        </svg>
      </span>
    );
  }
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </svg>
    </span>
  );
}

export default function ArrangementToast({
  toast,
  onConfirm,
  onIgnore,
  onUndo,
  onOk,
  onDismiss,
}: ArrangementToastProps) {
  const { t } = usePreferences();
  const [exiting, setExiting] = React.useState(false);

  const isCreate = toast.intentType === "create";

  React.useEffect(() => {
    if (isCreate) return;
    const timer = window.setTimeout(() => {
      setExiting(true);
      window.setTimeout(() => {
        onDismiss?.(toast.id);
      }, 300);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [toast.id, isCreate, onDismiss]);

  const handleDismiss = () => {
    setExiting(true);
    window.setTimeout(() => {
      onDismiss?.(toast.id);
    }, 300);
  };

  const handleConfirm = () => {
    setExiting(true);
    window.setTimeout(() => {
      onConfirm?.(toast.id, toast.arrangementUid);
    }, 200);
  };

  const handleIgnore = () => {
    setExiting(true);
    window.setTimeout(() => {
      onIgnore?.(toast.id, toast.arrangementUid);
    }, 200);
  };

  const handleOk = () => {
    setExiting(true);
    window.setTimeout(() => {
      onOk?.(toast.id);
    }, 200);
  };

  const handleUndo = () => {
    onUndo?.(toast.id, toast.arrangementUid);
    handleDismiss();
  };

  const labelKey =
    toast.intentType === "create"
      ? "arrangement.toastCreate"
      : toast.intentType === "complete"
        ? "arrangement.toastComplete"
        : "arrangement.toastLater";

  return (
    <div
      className={cn(
        "pointer-events-auto mx-3 mb-2 overflow-hidden rounded-[14px] bg-surface shadow-[0_2px_12px_rgba(0,0,0,0.1)] transition-all duration-300",
        exiting ? "translate-y-4 opacity-0" : "translate-y-0 opacity-100"
      )}
    >
      <div className="flex items-start gap-2.5 px-3.5 py-3">
        <ToastIcon type={toast.intentType} />
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-medium text-text-tertiary">
            {t(labelKey)}
          </p>
          <p className="mt-0.5 truncate text-[14px] leading-5 text-text">
            {toast.title}
          </p>
        </div>
      </div>

      <div className="flex border-t border-border-light">
        {isCreate ? (
          <>
            <button
              type="button"
              className="flex-1 py-2.5 text-center text-[13px] font-medium text-text-tertiary transition hover:bg-hover-overlay active:scale-[0.98]"
              onClick={handleIgnore}
            >
              {t("arrangement.ignore")}
            </button>
            <button
              type="button"
              className="flex-1 border-l border-border-light py-2.5 text-center text-[13px] font-medium text-primary transition hover:bg-hover-overlay active:scale-[0.98]"
              onClick={handleConfirm}
            >
              {t("arrangement.confirm")}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="flex-1 py-2.5 text-center text-[13px] font-medium text-text-tertiary transition hover:bg-hover-overlay active:scale-[0.98]"
              onClick={handleUndo}
            >
              {t("arrangement.undo")}
            </button>
            <button
              type="button"
              className="flex-1 border-l border-border-light py-2.5 text-center text-[13px] font-medium text-primary transition hover:bg-hover-overlay active:scale-[0.98]"
              onClick={handleOk}
            >
              {t("arrangement.ok")}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
