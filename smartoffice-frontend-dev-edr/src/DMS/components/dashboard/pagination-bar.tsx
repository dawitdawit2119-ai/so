import * as React from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/shared/common/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/common/ui/select";

export function PaginationBar(props: {
  total: number;
  skip: number;
  take: number;
  loading: boolean;
  onPageChange: (page: number) => void;
  onTakeChange?: (take: number) => void;
  takeOptions?: number[];
}) {
  const { t } = useTranslation();
  const uiLabels = React.useMemo(
    () => ({
      previous: t("pagination.previous"),
      next: t("pagination.next"),
      perPage: t("pagination.perPage", "Per page"),
    }),
    [t],
  );
  const {
    total,
    skip,
    take,
    loading,
    onPageChange,
    onTakeChange,
    takeOptions = [10, 25, 50],
  } = props;

  if (total <= 0) return null;

  const currentPage = Math.floor(skip / take) + 1;
  const totalPages = Math.max(1, Math.ceil(total / take));

  return (
    <div className="flex flex-col gap-3 border-t border-dms-border pt-4 border-dms-border sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <div className="text-sm text-dms-text-secondary">
          {t("pagination.showing", {
            from: skip + 1,
            to: Math.min(skip + take, total),
            total: total,
          })}
        </div>

        {onTakeChange ? (
          <div className="flex items-center gap-2">
            <span className="text-sm text-dms-text-secondary">
              {uiLabels.perPage}
            </span>
            <Select
              value={take.toString()}
              onValueChange={(v) => onTakeChange(Number(v))}
              disabled={loading}
            >
              <SelectTrigger className="h-9 w-[88px] rounded-full border-dms-border bg-dms-surface text-dms-text border-dms-border bg-dms-surface text-dms-text">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-dms-surface border-dms-border bg-dms-surface">
                {takeOptions.map((option) => (
                  <SelectItem key={option} value={option.toString()}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1 || loading}
          className="border-dms-border hover:bg-dms-surface-secondary border-dms-border hover:bg-dms-hover"
        >
          {uiLabels.previous}
        </Button>

        <span className="text-sm text-dms-text-secondary">
          {t("pagination.pageInfo", {
            current: currentPage,
            total: totalPages,
          })}
        </span>

        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages || loading}
          className="border-dms-border hover:bg-dms-surface-secondary border-dms-border hover:bg-dms-hover"
        >
          {uiLabels.next}
        </Button>
      </div>
    </div>
  );
}
