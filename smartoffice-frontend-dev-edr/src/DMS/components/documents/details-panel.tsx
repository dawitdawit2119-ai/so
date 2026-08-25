"use client";

import * as React from "react";
import { FileSearch, Files, Info, X } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useTranslation } from "react-i18next";

type DetailItem = { label: string; value?: React.ReactNode };

function DetailRows({
  title,
  description,
  items,
}: {
  title: string;
  description?: string;
  items: DetailItem[];
}) {
  const safeItems = React.useMemo(
    () =>
      (items ?? []).filter((it) => {
        const key = String(it.label || "").trim().toLowerCase();
        return key !== "id" && !key.endsWith(" id") && !key.endsWith("id");
      }),
    [items],
  );

  return (
    <div className="flex-1 overflow-y-auto px-5 pb-6">
      <div className="py-5">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-md bg-[#E8F0FE] text-[#1A73E8] bg-dms-accent-subtle text-dms-accent">
          <Info className="h-6 w-6" />
        </div>
        <h2 className="break-words pr-2 text-base font-semibold text-[#202124] text-dms-text">
          {title}
        </h2>
        {description ? (
          <p className="mt-1 break-words text-sm text-[#5F6368] text-dms-text-secondary">
            {description}
          </p>
        ) : null}
      </div>

      <div className="border-t border-[#E0E0E0] pt-3 border-dms-border">
        {safeItems.length ? (
          safeItems.map((it) => (
            <div key={String(it.label)} className="py-3">
              <div className="text-xs font-medium text-[#5F6368] text-dms-text-secondary">
                {it.label}
              </div>
              <div className="mt-1 min-w-0 break-words text-sm text-[#202124] text-dms-text">
                {it.value ?? <span className="text-[#9AA0A6]">-</span>}
              </div>
            </div>
          ))
        ) : (
          <p className="py-4 text-sm text-[#5F6368] text-dms-text-secondary">
            No details available.
          </p>
        )}
      </div>
    </div>
  );
}

function StateMessage({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#F1F3F4] text-[#5F6368] bg-dms-surface text-dms-text-secondary">
        {icon}
      </div>
      <h2 className="text-sm font-semibold text-[#202124] text-dms-text">
        {title}
      </h2>
      <p className="mt-2 max-w-[220px] text-sm leading-5 text-[#5F6368] text-dms-text-secondary">
        {description}
      </p>
    </div>
  );
}

function EmptyState() {
  const { t } = useTranslation();
  return (
    <StateMessage
      icon={<FileSearch className="h-8 w-8" />}
      title={t("dms.detailsPanel.emptyTitle", {
        defaultValue: "No file selected",
      })}
      description={t("dms.detailsPanel.empty", {
        defaultValue: "Select a document or folder to view its details.",
      })}
    />
  );
}

function MultipleState() {
  const { t } = useTranslation();
  return (
    <StateMessage
      icon={<Files className="h-8 w-8" />}
      title={t("dms.detailsPanel.multipleTitle", {
        defaultValue: "Multiple items selected",
      })}
      description={t("dms.detailsPanel.multiple", {
        defaultValue:
          "Select one document or folder to see its details in this panel.",
      })}
    />
  );
}

export type DetailsPanelState =
  | { kind: "closed" }
  | { kind: "empty" }
  | { kind: "multiple" }
  | {
      kind: "details";
      title: string;
      description?: string;
      items: DetailItem[];
    };

export type ResolvedDetails = {
  title: string;
  description?: string;
  items: DetailItem[];
};

export type DetailsPanelProps = {
  state: DetailsPanelState;
  onClose: () => void;
};

export function DetailsPanel({ state, onClose }: DetailsPanelProps) {
  const { t } = useTranslation();
  const isOpen = state.kind !== "closed";

  return (
    <aside
      className={cn(
        "mt-1 flex shrink-0 flex-col overflow-hidden border-l border-[#E0E0E0] bg-dms-surface border-dms-border bg-dms-bg",
        isOpen ? "w-[320px]" : "w-0 border-l-0",
        "transition-[width] duration-200 ease-in-out",
      )}
      aria-hidden={!isOpen}
    >
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#E0E0E0] px-4 border-dms-border">
        <span className="text-sm font-semibold text-[#202124] text-dms-text">
          {t("dms.detailsPanel.title", { defaultValue: "Details" })}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#5F6368] transition hover:bg-[#F1F3F4] text-dms-text-secondary hover:bg-dms-hover"
          aria-label={t("dms.detailsPanel.close", {
            defaultValue: "Close details",
          })}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col">
        {state.kind === "empty" && <EmptyState />}
        {state.kind === "multiple" && <MultipleState />}
        {state.kind === "details" && (
          <DetailRows
            title={state.title}
            description={state.description}
            items={state.items}
          />
        )}
      </div>
    </aside>
  );
}

export type UseDetailsPanelOptions = {
  selectedCount: number;
  selectedId: string | null;
  resolveDetails: (id: string) => ResolvedDetails | Promise<ResolvedDetails>;
};

export function useDetailsPanel(opts: UseDetailsPanelOptions) {
  const [panelOpen, setPanelOpen] = React.useState(false);
  const toggle = React.useCallback(() => setPanelOpen((p) => !p), []);
  const close = React.useCallback(() => setPanelOpen(false), []);
  const [resolved, setResolved] = React.useState<ResolvedDetails | null>(null);

  React.useEffect(() => {
    if (!panelOpen || opts.selectedCount !== 1 || !opts.selectedId) {
      setResolved(null);
      return;
    }

    let cancelled = false;
    Promise.resolve(opts.resolveDetails(opts.selectedId))
      .then((r) => {
        if (!cancelled) setResolved(r);
      })
      .catch(() => {
        if (!cancelled) setResolved({ title: "-", items: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [panelOpen, opts.selectedCount, opts.selectedId, opts.resolveDetails]);

  const panelState: DetailsPanelState = React.useMemo(() => {
    if (!panelOpen) return { kind: "closed" };
    if (opts.selectedCount === 0) return { kind: "empty" };
    if (opts.selectedCount > 1) return { kind: "multiple" };
    return resolved ? { kind: "details", ...resolved } : { kind: "empty" };
  }, [panelOpen, opts.selectedCount, resolved]);

  return { panelOpen, toggle, close, panelState };
}

export function DetailsPanelToggleButton({
  active,
  onClick,
}: {
  active: boolean;
  onClick: () => void;
}) {
  const { t } = useTranslation();
  const label = t("dms.detailsPanel.toggle", { defaultValue: "Details" });

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition",
        active
          ? "border-[#1A73E8] bg-[#E8F0FE] text-[#1A73E8] border-dms-accent bg-dms-accent-subtle text-dms-accent"
          : "border-[#DADCE0] bg-dms-surface text-[#5F6368] hover:bg-[#F1F3F4] border-dms-border bg-dms-surface text-dms-text-secondary hover:bg-dms-hover",
      )}
      title={label}
      aria-label={label}
      aria-pressed={active}
    >
      <Info className="h-4 w-4" />
    </button>
  );
}
