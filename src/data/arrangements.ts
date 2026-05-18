import type { ArrangementItem, ArrangementStatus } from "@/types/arrangement";

const storageKey = "arkme-demo.arrangements";

function normalizeArrangement(value: unknown): ArrangementItem | null {
  if (!value || typeof value !== "object") return null;

  const item = value as Partial<ArrangementItem>;
  if (
    typeof item.uid !== "string" ||
    typeof item.title !== "string" ||
    typeof item.status !== "string" ||
    typeof item.source !== "string" ||
    typeof item.createdAt !== "number" ||
    typeof item.updatedAt !== "number" ||
    !Number.isFinite(item.createdAt) ||
    !Number.isFinite(item.updatedAt)
  ) {
    return null;
  }

  return {
    uid: item.uid,
    title: item.title,
    status: item.status as ArrangementStatus,
    source: item.source ?? "manual",
    confirmed: typeof item.confirmed === "boolean" ? item.confirmed : true,
    dueTime: typeof item.dueTime === "number" && Number.isFinite(item.dueTime) ? item.dueTime : null,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    completedAt: typeof item.completedAt === "number" && Number.isFinite(item.completedAt) ? item.completedAt : null,
    relatedPerson: typeof item.relatedPerson === "string" ? item.relatedPerson : null,
    location: typeof item.location === "string" ? item.location : null,
    sourceConversationId: typeof item.sourceConversationId === "string" ? item.sourceConversationId : null,
    sourceMessageText: typeof item.sourceMessageText === "string" ? item.sourceMessageText : null,
  };
}

export function loadArrangements(): ArrangementItem[] {
  if (typeof window === "undefined") return [];

  try {
    const storedValue = window.localStorage.getItem(storageKey);
    if (!storedValue) return [];

    const parsedValue = JSON.parse(storedValue);
    if (!Array.isArray(parsedValue)) return [];

    return parsedValue
      .map(normalizeArrangement)
      .filter((item): item is ArrangementItem => Boolean(item));
  } catch {
    return [];
  }
}

export function persistArrangements(items: ArrangementItem[]): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(storageKey, JSON.stringify(items));
  } catch {
    // Storage can be unavailable in private modes
  }
}

export function createArrangement(
  title: string,
  options?: {
    dueTime?: number | null;
    relatedPerson?: string | null;
    location?: string | null;
    source?: ArrangementItem["source"];
    sourceConversationId?: string | null;
    sourceMessageText?: string | null;
    confirmed?: boolean;
  }
): ArrangementItem {
  const now = Date.now();
  return {
    uid: `arr-${now}-${Math.random().toString(36).slice(2, 8)}`,
    title,
    status: "pending",
    source: options?.source ?? "manual",
    confirmed: options?.confirmed ?? true,
    dueTime: options?.dueTime ?? null,
    createdAt: now,
    updatedAt: now,
    completedAt: null,
    relatedPerson: options?.relatedPerson ?? null,
    location: options?.location ?? null,
    sourceConversationId: options?.sourceConversationId ?? null,
    sourceMessageText: options?.sourceMessageText ?? null,
  };
}

export function updateArrangementStatus(
  items: ArrangementItem[],
  uid: string,
  status: ArrangementStatus
): ArrangementItem[] {
  return items.map((item) => {
    if (item.uid !== uid) return item;
    const now = Date.now();
    return {
      ...item,
      status,
      updatedAt: now,
      completedAt: status === "completed" ? now : null,
    };
  });
}

export function updateArrangement(
  items: ArrangementItem[],
  uid: string,
  updates: Partial<Pick<ArrangementItem, "title" | "dueTime" | "relatedPerson" | "location">>
): ArrangementItem[] {
  return items.map((item) => {
    if (item.uid !== uid) return item;
    return {
      ...item,
      ...updates,
      updatedAt: Date.now(),
    };
  });
}

export function deleteArrangement(
  items: ArrangementItem[],
  uid: string
): ArrangementItem[] {
  return items.filter((item) => item.uid !== uid);
}

export function getPendingArrangements(items: ArrangementItem[]): ArrangementItem[] {
  return items.filter((item) => item.status === "pending");
}

export function getCompletedArrangements(items: ArrangementItem[]): ArrangementItem[] {
  return items.filter((item) => item.status === "completed");
}

export function getLaterArrangements(items: ArrangementItem[]): ArrangementItem[] {
  return items.filter((item) => item.status === "later");
}

export function sortArrangements(items: ArrangementItem[]): ArrangementItem[] {
  return [...items].sort((a, b) => {
    if (a.status !== b.status) {
      const order: Record<ArrangementStatus, number> = { pending: 0, later: 1, completed: 2 };
      return order[a.status] - order[b.status];
    }
    if (a.dueTime !== null && b.dueTime !== null) return a.dueTime - b.dueTime;
    if (a.dueTime !== null) return -1;
    if (b.dueTime !== null) return 1;
    return b.createdAt - a.createdAt;
  });
}

export function confirmArrangement(
  items: ArrangementItem[],
  uid: string
): ArrangementItem[] {
  return items.map((item) => {
    if (item.uid !== uid) return item;
    return { ...item, confirmed: true, updatedAt: Date.now() };
  });
}

export function getUnconfirmedArrangements(items: ArrangementItem[]): ArrangementItem[] {
  return items.filter((item) => !item.confirmed && item.status === "pending");
}

export function findArrangementByTitle(
  items: ArrangementItem[],
  title: string
): ArrangementItem | null {
  const normalizedTitle = title.trim().toLowerCase();
  if (!normalizedTitle) return null;

  const pendingItems = items.filter(
    (item) => item.status === "pending" && item.confirmed
  );

  let bestMatch: ArrangementItem | null = null;
  let bestScore = 0;

  for (const item of pendingItems) {
    const itemTitle = item.title.toLowerCase();
    if (itemTitle === normalizedTitle) {
      return item;
    }
    if (itemTitle.includes(normalizedTitle) || normalizedTitle.includes(itemTitle)) {
      const score = Math.min(itemTitle.length, normalizedTitle.length) /
        Math.max(itemTitle.length, normalizedTitle.length);
      if (score > bestScore) {
        bestScore = score;
        bestMatch = item;
      }
    }
  }

  return bestScore >= 0.4 ? bestMatch : null;
}
