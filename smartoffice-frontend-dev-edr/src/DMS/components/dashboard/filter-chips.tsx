import * as React from "react";
import { useTranslation } from "react-i18next";
import { cx } from "@/DMS/lib/utils";
import {
  ExcelIcon,
  GenericFileIcon,
  PdfIcon,
  PowerPointIcon,
  WordIcon,
} from "@/DMS/lib/icons";
import { DocumentType } from "@/DMS/lib/types";

export function FilterChips({
  active,
  onChange,
}: {
  active: DocumentType;
  onChange: (v: DocumentType) => void;
}) {
  const { t } = useTranslation();
  const chips = React.useMemo(
    () => [
      {
        key: "all" as DocumentType,
        label: t("filters.all"),
        icon: <GenericFileIcon className="h-5 w-5" />,
      },
      {
        key: "word" as DocumentType,
        label: t("filters.word"),
        icon: <WordIcon className="h-5 w-5" />,
      },
      {
        key: "cell" as DocumentType,
        label: t("filters.excel"),
        icon: <ExcelIcon className="h-5 w-5" />,
      },
      {
        key: "slide" as DocumentType,
        label: t("filters.powerpoint"),
        icon: <PowerPointIcon className="h-5 w-5" />,
      },
      {
        key: "pdf" as DocumentType,
        label: t("filters.pdf"),
        icon: <PdfIcon className="h-5 w-5" />,
      },

    ],
    [t],
  );
  return (
    <div className="flex flex-wrap items-center gap-2 min-w-0">
      {chips.map((c) => {
        const isActive = active === c.key;

        return (
          <button
            key={c.key}
            type="button"
            onClick={() => onChange(c.key)}
            className={cx(
              "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-dms-accent text-white shadow-sm"
                : [
                    "bg-dms-surface text-dms-text-secondary border border-dms-border hover:bg-dms-surface-secondary",
                    "bg-dms-surface text-dms-text-secondary border-dms-border hover:bg-dms-hover",
                  ].join(" "),
            )}
          >
            <span className={cx(isActive && "[&_*]:opacity-95")}>{c.icon}</span>
            {c.label}
          </button>
        );
      })}
    </div>
  );
}
