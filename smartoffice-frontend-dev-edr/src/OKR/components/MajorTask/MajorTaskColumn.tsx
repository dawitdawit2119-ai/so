import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/shared/common/ui/button";
import { Trash2, Edit, Eye, Users } from "lucide-react";
import { t } from "i18next";
import i18n from "@/i18n";
import { format } from "date-fns";
import { MajorTaskDto } from "../../services/majorTaskApi";
import { Badge } from "@/shared/common/ui/badge";
import { useLocalizedName } from "@/shared/common/localizedName";

export const MajorTaskColumnDefn = ({
  navigate,
  onDelete,
  yearId,
  onManageParticipants,
}: {
  navigate: (id: string) => void;
  onDelete: (id: string) => void;
  yearId?: string;
  onManageParticipants?: (majorTaskId: string, majorTaskName: string) => void;
}): ColumnDef<MajorTaskDto>[] => {
  const getLocalizedName = useLocalizedName();

  return [
  {
    header: () => (
      <span className="font-semibold">{t("majorTask.title", "Task Name")}</span>
    ),
    accessorKey: "name",
    cell: ({ row }) => {
      const rowData = row.original;
      const name = getLocalizedName(rowData.name);
      return (
        <span className="font-medium text-gray-900 truncate" title={name}>
          {name}
        </span>
      );
    },
    enableHiding: false,
    size: 250,
  },
  {
    accessorKey: "weight",
    header: () => (
      <span className="font-semibold">
        {t("majorTask.weight", "Weight (%)")}
      </span>
    ),
    cell: ({ row }) => {
      const rowData = row.original;
      return (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-900">
              {rowData.weight}%
            </span>
          </div>
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                rowData.weight >= 50
                  ? "bg-green-500"
                  : rowData.weight >= 30
                  ? "bg-blue-500"
                  : "bg-yellow-500"
              }`}
              style={{ width: `${Math.min(rowData.weight, 100)}%` }}
            />
          </div>
        </div>
      );
    },
    enableHiding: true,
    size: 150,
  },
  {
    accessorKey: "weightFromPlanYear",
    header: () => (
      <span className="font-semibold">
        {t("majorTask.weightFromPlanYear", "Weight from Plan Year (%)")}
      </span>
    ),
    cell: ({ row }) => {
      const rowData = row.original;
      const weight = rowData.weightFromPlanYear || 0;
      return (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-blue-600">
              {weight.toFixed(2)}%
            </span>
          </div>
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 transition-all duration-300"
              style={{ width: `${Math.min(weight, 100)}%` }}
            />
          </div>
        </div>
      );
    },
    enableHiding: true,
    size: 180,
  },
  {
    accessorKey: "participants",
    header: () => (
      <span className="font-semibold">{t("majorTask.participants")}</span>
    ),
    cell: ({ row }) => {
      const rowData = row.original as any;
      const participantCount = rowData.majorTaskParticipants?.length || 0;
      return (
        <Badge
          variant="outline"
          className="bg-purple-50 text-purple-700 border-purple-200">
          <Users className="w-3 h-3 mr-1" />
          {participantCount}
        </Badge>
      );
    },
    enableHiding: true,
    size: 120,
  },
  {
    accessorKey: "createdAt",
    header: () => (
      <span className="font-semibold">{t("common.createdAt", "Created")}</span>
    ),
    cell: ({ row }) => {
      const rowData = row.original as any;
      if (!rowData.createdAt) return "-";

      
      return (
        <span className="text-sm text-gray-600">
          {i18n.language === "am"
            ? rowData?.amharicCreatedAt
            : format(new Date(rowData.createdAt), "MMM dd, yyyy")}
        </span>
      );
    },
    enableHiding: true,
    size: 120,
  },
  {
    accessorKey: "actions",
    header: () => (
      <span className="font-semibold">{t("common.actions", "Actions")}</span>
    ),
    cell: ({ row }) => (
      <div className="flex space-x-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            if (onManageParticipants) {
              const name = getLocalizedName(row.original.name);
              onManageParticipants(row.original.id!, name);
            }
          }}
          title={t("majorTask.manageParticipants")}
          className="h-8 w-8 hover:bg-purple-50 hover:text-purple-600">
          <Users className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            const goalId = (row.original as any).goalId;
            navigate(`/objective-management/${yearId}/goals/${goalId}/major-tasks/${row.original.id}`);
          }}
          title={t("common.view", "View")}
          className="h-8 w-8 hover:bg-blue-50 hover:text-blue-600">
          <Eye className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() =>
            navigate(
              `/objective-management/${yearId}/Major-Task/${row.original.id}/edit`
            )
          }
          title={t("common.edit", "Edit")}
          className="h-8 w-8 hover:bg-primary-50 hover:text-primary-600">
          <Edit className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onDelete(row.original.id!)}
          title={t("common.delete", "Delete")}
          className="h-8 w-8 hover:bg-red-50 hover:text-red-600">
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    ),
    enableHiding: false,
    size: 160,
  },
  ];
};
