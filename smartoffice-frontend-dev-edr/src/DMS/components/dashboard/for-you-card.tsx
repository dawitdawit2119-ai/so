import * as React from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/shared/common/ui/card";
import { Button } from "@/shared/common/ui/button";
import { Clock } from "lucide-react";
import type { ForYouCardData } from "@/DMS/lib/types";
import { cx } from "@/DMS/lib/utils";
import {
  ExcelIcon,
  PdfIcon,
  PowerPointIcon,
  UserAvatar,
  VideoIconTile,
  WordIcon,
} from "@/DMS/lib/icons";

export function ForYouCard({
  card,
  onOpen,
  disabled,
}: {
  card: ForYouCardData;
  onOpen?: (card: ForYouCardData) => void;
  disabled?: boolean;
}) {
  const { t } = useTranslation();
  const uiLabels = React.useMemo(
    () => ({
      open: t("forYou.labels.open"),
      recentActivity: t("forYou.labels.recentActivity"),
    }),
    [t],
  );

  const Icon = (() => {
    if (card.type === "word") return WordIcon;
    if (card.type === "excel") return ExcelIcon;
    if (card.type === "ppt") return PowerPointIcon;
    if (card.type === "pdf") return PdfIcon;
    return null;
  })();

  const handleOpen = React.useCallback(
    (e?: React.SyntheticEvent) => {
      if (disabled) return;
      e?.preventDefault();
      e?.stopPropagation();
      onOpen?.(card);
    },
    [card, disabled, onOpen],
  );

  return (
    <Card
      role={onOpen && !disabled ? "button" : undefined}
      tabIndex={onOpen && !disabled ? 0 : undefined}
      aria-disabled={disabled || undefined}
      onClick={onOpen && !disabled ? handleOpen : undefined}
      onKeyDown={
        onOpen && !disabled
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") handleOpen(e);
            }
          : undefined
      }
      className={cx(
        "rounded-2xl border border-dms-border bg-dms-surface shadow-sm",
        "border-dms-border bg-dms-surface",
        "transition-all hover:shadow-md hover:-translate-y-[1px]",
        onOpen && !disabled && "cursor-pointer",
        (disabled || false) && "opacity-60 cursor-not-allowed",
      )}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3 min-w-0">
          <div
            className={cx(
              "flex h-10 w-10 items-center justify-center rounded-2xl",
              "bg-dms-bg ring-1 ring-dms-border",
              "bg-dms-surface-secondary ring-dms-border",
            )}
          >
            {Icon ? (
              <Icon className="h-7 w-7" />
            ) : (
              <VideoIconTile className="h-7 w-7" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold text-dms-text">
              {card.title}
            </div>

            <div className="mt-1 flex items-center gap-2 text-xs text-dms-text-secondary min-w-0">
              <UserAvatar name={card.userName} className="h-5 w-5" />
              <span className="truncate">
                <span className="font-semibold text-dms-text-strong">
                  {card.userName}
                </span>{" "}
                {card.actionText}
              </span>
            </div>

            {card.previewText ? (
              <div className="mt-3 rounded-xl border border-dms-border bg-dms-bg p-2 border-dms-border bg-dms-bg">
                <p className="text-[11px] leading-relaxed text-dms-text-secondary line-clamp-3">
                  {card.previewText}
                </p>
              </div>
            ) : (
              <div className="mt-3 rounded-xl border border-dms-border bg-dms-bg p-3 border-dms-border bg-dms-bg">
                <p className="text-[11px] leading-relaxed text-dms-text-secondary">
                  {uiLabels.recentActivity}
                </p>
              </div>
            )}

            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-1 text-[11px] text-[#8A8886] text-dms-text-secondary">
                <Clock className="h-3.5 w-3.5" />
                {card.timestamp}
              </div>

              <Button
                variant="outline"
                size="sm"
                type="button"
                disabled={disabled}
                onClick={handleOpen}
                className={cx(
                  "h-8 rounded-full px-4 text-xs",
                  "border-dms-border hover:bg-dms-surface-secondary",
                  "border-dms-border text-dms-text hover:bg-dms-hover",
                )}
              >
                {card.buttonLabel || uiLabels.open}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
