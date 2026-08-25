import { ColumnDef } from "@tanstack/react-table";
import { Button } from "../../../shared/common/ui/button";
import { ArrowUpDown, Eye } from "lucide-react";
import { OrganizationAdminsDto } from "@/shared/dto/organization/organizationDto";
import { StatusCell } from "./StatusCell";
import { t } from "i18next";
import { useLocalizedName } from "@/shared/common/localizedName";
import { Link } from "react-router-dom";
import OrganizationAdminsActions from "./OrganizationAdminsActions";

export const OrganizationAdminsColumnDefn = (
  localizedName: (name?: { am?: string; en?: string }) => string,
): ColumnDef<OrganizationAdminsDto>[] => {
  return [
    {
      accessorKey: "name",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="p-0 hover:bg-transparent text-gray-700 dark:text-gray-300"
            style={{
              padding: 0,
            }}
          >
            {t("organization.name")}
            <ArrowUpDown className="p-0 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => (
        <div className="font-medium">{localizedName(row.original.name)}</div>
      ),
    },
    {
      accessorKey: "status",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="p-0 hover:bg-transparent text-gray-700 dark:text-gray-300"
          style={{
            padding: 0,
          }}
        >
          {t("dashboard.Status")}
          <ArrowUpDown className="h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const id = row.original.id;
        return (
          <StatusCell
            id={id}
            // isAssigned={row.original.isAssigned}
            adminsCount={row.original.adminsCount}
          />
        );
      },
    },
    {
      accessorKey: "actions",
      header: t("organization.actions") || "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Link to={`/super-admin/organizations/${row.original.id}`}>
            <Button variant="ghost" size="sm">
              <Eye className="h-4 w-4" />
            </Button>
          </Link>
          <OrganizationAdminsActions rowData={row.original as any} />
        </div>
      ),
    },
  ];
};
