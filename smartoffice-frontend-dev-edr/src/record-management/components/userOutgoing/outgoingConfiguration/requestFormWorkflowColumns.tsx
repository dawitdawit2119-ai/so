import { ColumnDef } from "@tanstack/react-table";
import { RequestFormWorkflow } from "@/record-management/dto/outgoingConfiguration/requestFormWorkflowDto";
import { t } from "i18next";
import i18n from "i18next";
import { Badge } from "@/shared/common/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/common/ui/dropdown-menu";
import { Button } from "@/shared/common/ui/button";
import { MoreHorizontal, Edit2, Trash2 } from "lucide-react";
import { localeText } from "@/record-management/components/userRecords/common/requestFormUtils";

interface ActionCallbacks {
  onEdit?: (workflow: RequestFormWorkflow) => void;
  onDelete?: (workflow: RequestFormWorkflow) => void;
}

const requestTypeLabel = (key: string) =>
  t(`requestForm.types.${key}`, key.replace(/_/g, " "));

const getBaseColumns = (): ColumnDef<RequestFormWorkflow>[] => [
  {
    accessorKey: "requestTypeKey",
    header: () => t("outgoingConfig.requestType", "Request Type"),
    cell: ({ row }) => (
      <div className="font-medium capitalize">
        {requestTypeLabel(row.original.requestTypeKey)}
      </div>
    ),
  },
  {
    accessorKey: "name",
    header: () => t("outgoingConfig.workflowName", "Workflow Name"),
    cell: ({ row }) => (
      <div>{localeText(row.original.name, i18n.language)}</div>
    ),
  },
  {
    accessorKey: "description",
    header: () => t("outgoingConfig.description", "Description"),
    cell: ({ row }) => (
      <div className="text-sm text-muted-foreground">
        {localeText(row.original.description, i18n.language)}
      </div>
    ),
  },
  {
    accessorKey: "steps",
    header: () => t("outgoingConfig.steps", "Steps"),
    cell: ({ row }) => <div>{row.original.steps?.length || 0}</div>,
  },
  {
    accessorKey: "isActive",
    header: () => t("outgoingConfig.status", "Status"),
    cell: ({ row }) => (
      <Badge variant={row.original.isActive ? "default" : "secondary"}>
        {row.original.isActive
          ? t("outgoingConfig.active", "Active")
          : t("outgoingConfig.inactive", "Inactive")}
      </Badge>
    ),
  },
];

export const requestFormWorkflowColumns = getBaseColumns();

export const getRequestFormWorkflowColumnsWithActions = (
  callbacks: ActionCallbacks,
): ColumnDef<RequestFormWorkflow>[] => [
  ...getBaseColumns(),
  {
    id: "actions",
    header: () => t("common.actions", "Actions"),
    cell: ({ row }) => {
      const workflow = row.original;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {callbacks.onEdit && (
              <DropdownMenuItem onClick={() => callbacks.onEdit?.(workflow)}>
                <Edit2 className="mr-2 h-4 w-4" />
                {t("common.edit", "Edit")}
              </DropdownMenuItem>
            )}
            {callbacks.onDelete && (
              <DropdownMenuItem
                onClick={() => callbacks.onDelete?.(workflow)}
                className="text-red-600"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                {t("common.delete", "Delete")}
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
