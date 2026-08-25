import { useState } from "react";
import { useTranslation } from "react-i18next";
import i18n from "i18next";
import { Eye, EyeOff } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/common/ui/dialog";
import { Badge } from "@/shared/common/ui/badge";
import { useLocalizedName } from "@/shared/common/localizedName";
import {
  RecordDto,
  RecordSeenDetailDto,
} from "@/record-management/dto/userRecords/userRecordsDto";

const formatSeenDate = (detail: RecordSeenDetailDto) => {
  if (i18n.language === "am" && detail.amharicSeenAt) {
    return detail.amharicSeenAt;
  }

  return detail.seenAt
    ? new Date(detail.seenAt).toLocaleDateString(i18n.language, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
      })
    : "-";
};

/**
 * SeenStatusCell
 * Shows seen/unseen status of a dispatched record on the receiving
 * organization side. When seen, the badge is clickable and opens a
 * dialog listing who saw it and when.
 */
export const SeenStatusCell = ({ record }: { record: RecordDto }) => {
  const { t } = useTranslation();
  const localizedName = useLocalizedName();
  const [open, setOpen] = useState(false);

  const seenDetails = (record.seenDetails || []).filter(
    (detail) => detail.seenAt || detail.seenBy,
  );
  const isSeen = record.hasSeen || seenDetails.length > 0;

  if (!isSeen) {
    return (
      <Badge
        variant="outline"
        className="gap-1 text-gray-500 dark:text-gray-400 border-gray-300 dark:border-gray-600"
      >
        <EyeOff className="h-3 w-3" />
        {t("userIncoming.Unseen")}
      </Badge>
    );
  }

  return (
    <>
      <Badge
        role="button"
        tabIndex={0}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className="gap-1 cursor-pointer bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/40 dark:text-green-300 dark:hover:bg-green-900/60"
      >
        <Eye className="h-3 w-3" />
        {t("userIncoming.Seen")}
      </Badge>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t("userIncoming.SeenDetails")}</DialogTitle>
            <DialogDescription>
              {t("userIncoming.SeenDetailsDescription")}
            </DialogDescription>
          </DialogHeader>

          {seenDetails.length > 0 ? (
            <div className="space-y-3 max-h-[50vh] overflow-y-auto">
              {seenDetails.map((detail, idx) => (
                <div
                  key={detail.id || idx}
                  className="rounded-md border border-gray-200 dark:border-gray-700 p-3 space-y-1 text-sm"
                >
                  {detail.unit?.name && (
                    <div className="font-medium">
                      {localizedName(detail.unit.name)}
                    </div>
                  )}
                  <div className="flex justify-between gap-2">
                    <span className="text-gray-500 dark:text-gray-400">
                      {t("userIncoming.SeenBy")}
                    </span>
                    <span className="text-right">
                      {detail.seenBy?.employee?.name
                        ? localizedName(detail.seenBy.employee.name)
                        : "-"}
                      {detail.seenBy?.position?.name && (
                        <span className="block text-xs text-gray-500 dark:text-gray-400">
                          {localizedName(detail.seenBy.position.name)}
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-gray-500 dark:text-gray-400">
                      {t("userIncoming.SeenAt")}
                    </span>
                    <span>{formatSeenDate(detail)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {t("userIncoming.NoSeenInfo")}
            </p>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
