import React from "react";
import { cn } from "@/lib/utils";
import { usePreferences } from "@/settings/preferences";
import type { ArrangementItem } from "@/types/arrangement";
import {
  loadArrangements,
  persistArrangements,
  createArrangement,
  updateArrangementStatus,
  deleteArrangement,
  confirmArrangement,
  sortArrangements,
  getPendingArrangements,
  getCompletedArrangements,
  getLaterArrangements,
  getUnconfirmedArrangements,
} from "@/data/arrangements";
import ArrangementItemCard from "@/components/ArrangementItem";
import ArrangementCreateSheet from "@/components/ArrangementCreateSheet";

type FilterTab = "unconfirmed" | "pending" | "later" | "completed";

export default function Arrangements() {
  const { t } = usePreferences();
  const [items, setItems] = React.useState<ArrangementItem[]>(loadArrangements);
  const [activeTab, setActiveTab] = React.useState<FilterTab>("pending");
  const [showCreate, setShowCreate] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState<ArrangementItem | null>(null);

  const unconfirmedItems = React.useMemo(() => getUnconfirmedArrangements(items), [items]);
  const pendingItems = React.useMemo(() => getPendingArrangements(items).filter((i) => i.confirmed), [items]);
  const laterItems = React.useMemo(() => getLaterArrangements(items), [items]);
  const completedItems = React.useMemo(() => getCompletedArrangements(items), [items]);

  const currentItems = React.useMemo(() => {
    const source = activeTab === "unconfirmed" ? unconfirmedItems : activeTab === "pending" ? pendingItems : activeTab === "later" ? laterItems : completedItems;
    return sortArrangements(source);
  }, [activeTab, unconfirmedItems, pendingItems, laterItems, completedItems]);

  const persist = (newItems: ArrangementItem[]) => {
    setItems(newItems);
    persistArrangements(newItems);
  };

  const handleCreate = React.useCallback(
    (data: { title: string; dueTime: number | null; relatedPerson: string | null; location: string | null }) => {
      const newItem = createArrangement(data.title, {
        dueTime: data.dueTime,
        relatedPerson: data.relatedPerson,
        location: data.location,
      });
      persist([newItem, ...items]);
    },
    [items]
  );

  const handleComplete = React.useCallback(
    (uid: string) => {
      persist(updateArrangementStatus(items, uid, "completed"));
    },
    [items]
  );

  const handleLater = React.useCallback(
    (uid: string) => {
      persist(updateArrangementStatus(items, uid, "later"));
    },
    [items]
  );

  const handleDelete = React.useCallback(
    (uid: string) => {
      persist(deleteArrangement(items, uid));
    },
    [items]
  );

  const handleEdit = React.useCallback(
    (item: ArrangementItem) => {
      setEditingItem(item);
    },
    []
  );

  const handleConfirm = React.useCallback(
    (uid: string) => {
      persist(confirmArrangement(items, uid));
    },
    [items]
  );

  const handleIgnore = React.useCallback(
    (uid: string) => {
      persist(deleteArrangement(items, uid));
    },
    [items]
  );

  const tabs: Array<{ key: FilterTab; label: string; count: number }> = [
    ...(unconfirmedItems.length > 0
      ? [{ key: "unconfirmed" as FilterTab, label: t("arrangement.tabUnconfirmed"), count: unconfirmedItems.length }]
      : []),
    { key: "pending", label: t("arrangement.tabPending"), count: pendingItems.length },
    { key: "later", label: t("arrangement.tabLater"), count: laterItems.length },
    { key: "completed", label: t("arrangement.tabCompleted"), count: completedItems.length },
  ];

  return (
    <div className="flex h-full flex-col bg-bg">
      <header className="shrink-0 border-b border-border-light bg-bg px-4 pb-0 pt-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-text">{t("arrangement.title")}</h1>
          <button
            type="button"
            className="flex h-9 items-center rounded-full bg-primary px-4 text-sm font-medium text-on-primary transition active:scale-[0.96]"
            onClick={() => setShowCreate(true)}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="mr-1.5">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {t("arrangement.createAction")}
          </button>
        </div>

        <div className="mt-3 flex gap-6">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={cn(
                "relative pb-2.5 text-[14px] leading-5 transition",
                activeTab === tab.key
                  ? "font-semibold text-primary"
                  : "font-normal text-text-tertiary"
              )}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className={cn(
                  "ml-1 text-[11px]",
                  activeTab === tab.key ? "text-primary" : "text-text-tertiary"
                )}>
                  {tab.count}
                </span>
              )}
              {activeTab === tab.key && (
                <span className="absolute bottom-0 left-1/2 h-0.5 w-5 -translate-x-1/2 rounded-full bg-primary" />
              )}
            </button>
          ))}
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
        {currentItems.length > 0 ? (
          <div className="space-y-2">
            {currentItems.map((item) => (
              <ArrangementItemCard
                key={item.uid}
                item={item}
                onComplete={handleComplete}
                onLater={handleLater}
                onDelete={handleDelete}
                onEdit={handleEdit}
                onConfirm={handleConfirm}
                onIgnore={handleIgnore}
              />
            ))}
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center px-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-surface text-text-tertiary">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <p className="mt-4 text-sm font-semibold text-text">
              {activeTab === "unconfirmed"
                ? t("arrangement.emptyUnconfirmed")
                : activeTab === "pending"
                  ? t("arrangement.emptyPending")
                  : activeTab === "later"
                    ? t("arrangement.emptyLater")
                    : t("arrangement.emptyCompleted")}
            </p>
            <p className="mt-1 text-xs text-text-muted">
              {activeTab === "unconfirmed"
                ? t("arrangement.emptyUnconfirmedDesc")
                : activeTab === "pending"
                  ? t("arrangement.emptyPendingDesc")
                  : activeTab === "later"
                    ? t("arrangement.emptyLaterDesc")
                    : t("arrangement.emptyCompletedDesc")}
            </p>
          </div>
        )}
      </div>

      <ArrangementCreateSheet
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onSubmit={handleCreate}
      />

      <EditArrangementSheet
        item={editingItem}
        onClose={() => setEditingItem(null)}
        onSave={(uid, updates) => {
          const newItems = items.map((item) => {
            if (item.uid !== uid) return item;
            return { ...item, ...updates, updatedAt: Date.now() };
          });
          persist(newItems);
          setEditingItem(null);
        }}
        onComplete={handleComplete}
        onLater={handleLater}
        onDelete={handleDelete}
      />
    </div>
  );
}

function EditArrangementSheet({
  item,
  onClose,
  onSave,
  onComplete,
  onLater,
  onDelete,
}: {
  item: ArrangementItem | null;
  onClose: () => void;
  onSave: (uid: string, updates: Partial<Pick<ArrangementItem, "title" | "dueTime" | "relatedPerson" | "location">>) => void;
  onComplete: (uid: string) => void;
  onLater: (uid: string) => void;
  onDelete: (uid: string) => void;
}) {
  const { t } = usePreferences();
  const [title, setTitle] = React.useState("");
  const [dueDate, setDueDate] = React.useState("");
  const [dueTime, setDueTime] = React.useState("");
  const [relatedPerson, setRelatedPerson] = React.useState("");
  const [location, setLocation] = React.useState("");

  React.useEffect(() => {
    if (!item) return;
    setTitle(item.title);
    setRelatedPerson(item.relatedPerson ?? "");
    setLocation(item.location ?? "");

    if (item.dueTime !== null) {
      const d = new Date(item.dueTime);
      setDueDate(d.toISOString().slice(0, 10));
      setDueTime(d.toISOString().slice(11, 16));
    } else {
      setDueDate("");
      setDueTime("");
    }
  }, [item]);

  if (!item) return null;

  const handleSave = () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    let dueTimeMs: number | null = null;
    if (dueDate) {
      const dateStr = dueTime ? `${dueDate}T${dueTime}` : `${dueDate}T09:00`;
      const parsed = new Date(dateStr).getTime();
      if (Number.isFinite(parsed)) {
        dueTimeMs = parsed;
      }
    }

    onSave(item.uid, {
      title: trimmedTitle,
      dueTime: dueTimeMs,
      relatedPerson: relatedPerson.trim() || null,
      location: location.trim() || null,
    });
  };

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end">
      <button
        type="button"
        className="absolute inset-0 bg-overlay-light"
        onClick={onClose}
        aria-label={t("arrangement.closeCreate")}
      />
      <div className="relative max-h-[80%] overflow-hidden rounded-t-[22px] bg-surface shadow-[0_-10px_30px_rgba(0,0,0,0.12)]">
        <div className="flex items-center justify-between px-4 pb-2 pt-4">
          <div>
            <h2 className="text-lg font-semibold leading-6 text-text">
              {t("arrangement.editTitle")}
            </h2>
          </div>
          <button
            type="button"
            className="flex h-9 items-center rounded-full px-3 text-sm font-medium text-primary transition hover:bg-hover-overlay active:scale-[0.98]"
            onClick={handleSave}
            disabled={!title.trim()}
          >
            {t("arrangement.saveAction")}
          </button>
        </div>

        <div className="max-h-[560px] overflow-y-auto px-4 pb-8 pt-2">
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-text-tertiary">
                {t("arrangement.titleLabel")}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="h-11 w-full rounded-[12px] border border-border-light bg-bg px-3 text-[15px] text-text focus:border-primary focus:outline-none"
                autoFocus
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-text-tertiary">
                  {t("arrangement.dueDateLabel")}
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="h-11 w-full rounded-[12px] border border-border-light bg-bg px-3 text-[14px] text-text focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-text-tertiary">
                  {t("arrangement.dueTimeLabel")}
                </label>
                <input
                  type="time"
                  value={dueTime}
                  onChange={(e) => setDueTime(e.target.value)}
                  className="h-11 w-full rounded-[12px] border border-border-light bg-bg px-3 text-[14px] text-text focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-text-tertiary">
                {t("arrangement.personLabel")}
              </label>
              <input
                type="text"
                value={relatedPerson}
                onChange={(e) => setRelatedPerson(e.target.value)}
                className="h-11 w-full rounded-[12px] border border-border-light bg-bg px-3 text-[15px] text-text focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-text-tertiary">
                {t("arrangement.locationLabel")}
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="h-11 w-full rounded-[12px] border border-border-light bg-bg px-3 text-[15px] text-text focus:border-primary focus:outline-none"
              />
            </div>

            <div className="mt-4 flex gap-2 border-t border-border-light pt-4">
              {item.status !== "completed" && (
                <button
                  type="button"
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-primary-soft py-2.5 text-[14px] font-medium text-primary transition active:scale-[0.97]"
                  onClick={() => {
                    onComplete(item.uid);
                    onClose();
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  {t("arrangement.complete")}
                </button>
              )}
              {item.status !== "later" && item.status !== "completed" && (
                <button
                  type="button"
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-surface-muted py-2.5 text-[14px] font-medium text-text-muted transition active:scale-[0.97]"
                  onClick={() => {
                    onLater(item.uid);
                    onClose();
                  }}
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
                className="flex flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-surface-muted py-2.5 text-[14px] font-medium text-danger transition active:scale-[0.97]"
                onClick={() => {
                  onDelete(item.uid);
                  onClose();
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
                {t("arrangement.delete")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
