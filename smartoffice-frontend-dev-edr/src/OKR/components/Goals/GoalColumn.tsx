import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/shared/common/ui/button";
import { Trash2, Edit, Eye } from "lucide-react";
import { t } from "i18next";
import i18n from "@/i18n";
import { GoalDto } from "../../services/api";

export const GoalColumnDefn = ({
  navigate,
  onDelete,
  yearId,
  onViewDetails,
}: {
  navigate: (id: string) => void;
  onDelete: (id: string) => void;
  yearId?: string;
  onViewDetails?: (goal: GoalDto) => void;
}): ColumnDef<GoalDto>[] => [
  {
    header: () => <span className="font-semibold">{t("goals.title", "Goal Name")}</span>,
    accessorKey: "name",
    cell: ({ row }) => {
      const rowData = row.original;
      const lang = i18n.language;
      return (
        <div className="flex flex-col">
          <span className="font-medium text-gray-900">
            {lang === "am" ? rowData.name.am : rowData.name.en}
          </span>
          {rowData.description && (
            <span className="text-xs text-gray-500 truncate max-w-xs">
              {lang === "am" 
                ? rowData.description.am 
                : rowData.description.en}
            </span>
          )}
        </div>
      );
    },
    enableHiding: false,
    size: 250,
  },
  {
    accessorKey: "weight",
    header: () => <span className="font-semibold">{t("goals.weight", "Weight (%)")}</span>,
    cell: ({ row }) => {
      const rowData = row.original;
      return (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-900">{rowData.weight}%</span>
          </div>
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                rowData.weight >= 80 
                  ? "bg-green-500" 
                  : rowData.weight >= 50 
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
    accessorKey: "createdAt",
    header: () => <span className="font-semibold">{t("common.createdAt", "Created")}</span>,
    cell: ({ row }) => {
      const rowData = row.original as any;
      if (!rowData.createdAt) return "-";
      
      return (
        <span className="text-sm text-gray-600">
          {i18n.language === 'am' ? rowData?.amharicCreatedAt : new Date(rowData.createdAt).toLocaleDateString()}
        </span>
      );
    },
    enableHiding: true,
    size: 120,
  },
  {
    accessorKey: "actions",
    header: () => <span className="font-semibold">{t("common.actions", "Actions")}</span>,
    cell: ({ row }) => (
      <div className="flex space-x-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(`/objective-management/${yearId}/goals/${row.original.id}`)}
          title={t("common.view", "View")}
          className="h-8 w-8 hover:bg-blue-50 hover:text-blue-600">
          <Eye className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(`/objective-management/${yearId}/goals/${row.original.id}/edit`)}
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
    size: 150,
  },
];