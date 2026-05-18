export type ArrangementStatus = "pending" | "completed" | "later";

export type ArrangementSource = "manual" | "self" | "private" | "group";

export type ArrangementItem = {
  uid: string;
  title: string;
  status: ArrangementStatus;
  source: ArrangementSource;
  confirmed: boolean;
  dueTime: number | null;
  createdAt: number;
  updatedAt: number;
  completedAt: number | null;
  relatedPerson: string | null;
  location: string | null;
  sourceConversationId: string | null;
  sourceMessageText: string | null;
};
