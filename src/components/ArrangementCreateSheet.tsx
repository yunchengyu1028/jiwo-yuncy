import React from "react";
import { usePreferences } from "@/settings/preferences";

type ArrangementCreateSheetProps = {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    dueTime: number | null;
    relatedPerson: string | null;
    location: string | null;
  }) => void;
};

export default function ArrangementCreateSheet({
  open,
  onClose,
  onSubmit,
}: ArrangementCreateSheetProps) {
  const { t } = usePreferences();
  const [title, setTitle] = React.useState("");
  const [dueDate, setDueDate] = React.useState("");
  const [dueTime, setDueTime] = React.useState("");
  const [relatedPerson, setRelatedPerson] = React.useState("");
  const [location, setLocation] = React.useState("");

  React.useEffect(() => {
    if (!open) {
      setTitle("");
      setDueDate("");
      setDueTime("");
      setRelatedPerson("");
      setLocation("");
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = () => {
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

    onSubmit({
      title: trimmedTitle,
      dueTime: dueTimeMs,
      relatedPerson: relatedPerson.trim() || null,
      location: location.trim() || null,
    });
    onClose();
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
              {t("arrangement.createTitle")}
            </h2>
            <p className="mt-1 text-xs text-text-muted">
              {t("arrangement.createDesc")}
            </p>
          </div>
          <button
            type="button"
            className="flex h-9 items-center rounded-full px-3 text-sm font-medium text-primary transition hover:bg-hover-overlay active:scale-[0.98]"
            onClick={handleSubmit}
            disabled={!title.trim()}
          >
            {t("arrangement.createAction")}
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
                placeholder={t("arrangement.titlePlaceholder")}
                className="h-11 w-full rounded-[12px] border border-border-light bg-bg px-3 text-[15px] text-text placeholder:text-input-placeholder focus:border-primary focus:outline-none"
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
                placeholder={t("arrangement.personPlaceholder")}
                className="h-11 w-full rounded-[12px] border border-border-light bg-bg px-3 text-[15px] text-text placeholder:text-input-placeholder focus:border-primary focus:outline-none"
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
                placeholder={t("arrangement.locationPlaceholder")}
                className="h-11 w-full rounded-[12px] border border-border-light bg-bg px-3 text-[15px] text-text placeholder:text-input-placeholder focus:border-primary focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
