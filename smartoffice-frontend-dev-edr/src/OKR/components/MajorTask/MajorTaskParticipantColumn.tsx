import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/shared/common/ui/button";
import { Trash2, Edit, Briefcase } from "lucide-react";
import { t } from "i18next";
import i18n from "@/i18n";
import { format } from "date-fns";

export const MajorTaskParticipantColumnDefn = ({
  onDelete,
  onEdit,
}: {
  onDelete: (id: string) => void;
  onEdit: (participant: any) => void;
}): ColumnDef<any>[] => [
  {
    header: () => (
      <span className="font-semibold">{t("majorTask.position")}</span>
    ),
    accessorKey: "position",
    cell: ({ row }) => {
      const rowData = row.original;
      const lang = i18n.language;
      const positionName =
        lang === "am"
          ? rowData.position?.name?.am || rowData.position?.name?.en
          : rowData.position?.name?.en || rowData.position?.name?.am;
      return (
        <div className="flex items-center gap-2">
          <Briefcase className="h-4 w-4 text-gray-400 shrink-0" />
          <span className="font-medium text-gray-900">
            {positionName || rowData.positionId || "—"}
          </span>
        </div>
      );
    },
    enableHiding: false,
    size: 260,
  },
  {
    header: () => (
      <span className="font-semibold">{t("common.createdAt", "Created")}</span>
    ),
    accessorKey: "createdAt",
    cell: ({ row }) => {
      const rowData = row.original;
      if (!rowData.createdAt)
        return <span className="text-gray-400">—</span>;
      return (
        <span className="text-sm text-gray-600">
          {i18n.language === "am"
            ? rowData.amharicCreatedAt || "—"
            : format(new Date(rowData.createdAt), "MMM dd, yyyy")}
        </span>
      );
    },
    size: 140,
  },
  {
    header: () => (
      <span className="font-semibold">{t("common.actions")}</span>
    ),
    accessorKey: "actions",
    cell: ({ row }) => (
      <div className="flex space-x-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onEdit(row.original)}
          title={t("common.edit")}
          className="h-8 w-8 hover:bg-blue-50 hover:text-blue-600"
        >
          <Edit className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onDelete(row.original.id!)}
          title={t("common.delete")}
          className="h-8 w-8 hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    ),
    enableHiding: false,
    size: 100,
  },
];
