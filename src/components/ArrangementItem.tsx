import React from "react";
import { cn } from "@/lib/utils";
import { usePreferences } from "@/settings/preferences";
import type { ArrangementItem, ArrangementStatus } from "@/types/arrangement";
import { formatBubbleTime } from "@/lib/time";

type ArrangementItemCardProps = {
  item: ArrangementItem;
  onComplete: (uid: string) => void;
  onLater: (uid: string) => void;
  onDelete: (uid: string) => void;
  onEdit: (item: ArrangementItem) => void;
  onConfirm?: (uid: string) => void;
  onIgnore?: (uid: string) => void;
};

function StatusIcon({ status }: { status: ArrangementStatus }) {
  if (status === "completed") {
    return (
      <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 6L9 17l-5-5" />
        </svg>
      </span>
    );
  }

  if (status === "later") {
    return (
      <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-2 border-text-tertiary/40">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <path d="M12 6v6l4 2" />
          <circle cx="12" cy="12" r="10" />
        </svg>
      </span>
    );
  }

  return (
    <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-2 border-primary/60" />
  );
}

export default function ArrangementItemCard({
  item,
  onComplete,
  onLater,
  onDelete,
  onEdit,
  onConfirm,
  onIgnore,
}: ArrangementItemCardProps) {
  const { t } = usePreferences();
  const [showActions, setShowActions] = React.useState(false);

  const isCompleted = item.status === "completed";
  const isLater = item.status === "later";
  const isUnconfirmed = !item.confirmed;

  const handleComplete = () => {
    if (isCompleted) {
      onLater(item.uid);
    } else {
      onComplete(item.uid);
    }
    setShowActions(false);
  };

  const handleLater = () => {
    onLater(item.uid);
    setShowActions(false);
  };

  const handleDelete = () => {
    onDelete(item.uid);
    setShowActions(false);
  };

  return (
    <div className="relative">
      <div
        role="button"
        tabIndex={0}
        className={cn(
          "flex w-full items-start gap-3 rounded-[12px] bg-surface px-3.5 py-3 text-left transition active:scale-[0.99]",
          isCompleted && "opacity-60",
          isLater && "opacity-50",
          isUnconfirmed && "border border-dashed border-primary/30 bg-primary-soft/30"
        )}
        onClick={() => onEdit(item)}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onEdit(item); }}
        onContextMenu={(e) => {
          e.preventDefault();
          setShowActions(!showActions);
        }}
      >
        <button
          type="button"
          className="mt-0.5 shrink-0"
          onClick={(e) => {
            e.stopPropagation();
            handleComplete();
          }}
          aria-label={isCompleted ? t("arrangement.undoComplete") : t("arrangement.complete")}
        >
          <StatusIcon status={item.status} />
        </button>

        <div className="min-w-0 flex-1">
          <p className={cn(
            "text-[15px] leading-[22px] text-text",
            isCompleted && "line-through text-text-tertiary",
            isLater && "text-text-tertiary"
          )}>
            {item.title}
          </p>

          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            {isUnconfirmed && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-[11px] leading-4 text-primary">
                {item.source === "self" ? t("arrangement.sourceFromSelf") : t("arrangement.sourceFromChat")}
              </span>
            )}
            {item.dueTime !== null && (
              <span className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] leading-4",
                isCompleted
                  ? "bg-surface-muted text-text-tertiary"
                  : item.dueTime < Date.now()
                    ? "bg-surface-muted text-text-tertiary"
                    : "bg-primary-soft text-primary"
              )}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 6v6l4 2" />
                </svg>
                {formatBubbleTime(item.dueTime)}
              </span>
            )}
            {item.relatedPerson && (
              <span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2 py-0.5 text-[11px] leading-4 text-text-muted">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                {item.relatedPerson}
              </span>
            )}
            {item.location && (
              <span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2 py-0.5 text-[11px] leading-4 text-text-muted">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                {item.location}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-text-tertiary transition hover:bg-hover-overlay active:scale-[0.94]"
          onClick={(e) => {
            e.stopPropagation();
            if (isUnconfirmed) return;
            setShowActions(!showActions);
          }}
          aria-label={t("arrangement.actions")}
        >
          {!isUnconfirmed && (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="5" r="2" />
              <circle cx="12" cy="12" r="2" />
              <circle cx="12" cy="19" r="2" />
            </svg>
          )}
          {isUnconfirmed && (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          )}
        </button>
      </div>

      {isUnconfirmed && onConfirm && onIgnore && (
        <div className="mt-1.5 flex gap-2">
          <button
            type="button"
            className="flex-1 rounded-[8px] bg-primary py-1.5 text-center text-[13px] font-medium text-on-primary transition active:scale-[0.97]"
            onClick={() => onConfirm(item.uid)}
          >
            {t("arrangement.confirm")}
          </button>
          <button
            type="button"
            className="flex-1 rounded-[8px] bg-surface-muted py-1.5 text-center text-[13px] font-medium text-text-tertiary transition active:scale-[0.97]"
            onClick={() => onIgnore(item.uid)}
          >
            {t("arrangement.ignore")}
          </button>
        </div>
      )}

      {showActions && (
        <div className="absolute right-2 top-12 z-20 min-w-[120px] overflow-hidden rounded-[10px] bg-surface shadow-[0_4px_16px_rgba(0,0,0,0.12)]">
          {!isCompleted && (
            <button
              type="button"
              className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-[14px] text-text transition hover:bg-hover-overlay active:scale-[0.98]"
              onClick={handleComplete}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5" />
              </svg>
              {t("arrangement.complete")}
            </button>
          )}
          {isCompleted && (
            <button
              type="button"
              className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-[14px] text-text transition hover:bg-hover-overlay active:scale-[0.98]"
              onClick={handleComplete}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M3 12h18" />
              </svg>
              {t("arrangement.undoComplete")}
            </button>
          )}
          {!isLater && !isCompleted && (
            <button
              type="button"
              className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-[14px] text-text transition hover:bg-hover-overlay active:scale-[0.98]"
              onClick={handleLater}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" />
              </svg>
              {t("arrangement.later")}
            </button>
          )}
          <button
            type="button"
            className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-[14px] text-danger transition hover:bg-hover-overlay active:scale-[0.98]"
            onClick={handleDelete}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
            {t("arrangement.delete")}
          </button>
        </div>
      )}
    </div>
  );
}
