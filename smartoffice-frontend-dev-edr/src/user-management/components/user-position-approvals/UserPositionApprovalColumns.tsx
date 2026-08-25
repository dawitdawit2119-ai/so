import { ColumnDef } from "@tanstack/react-table";
import { ArrowRight } from "lucide-react";
import type { EmployeePositionChangeRequest } from "@/user-management/services/api/employeePositionChangeRequestService";
import UserPositionApprovalActions, {
  type UserPositionApprovalDecision,
} from "./UserPositionApprovalActions";
import { getDisplayName, getInitials } from "./userPositionApprovalUtils";
import { renderStatus } from "@/record-management/utils/renderDetails";

export const createUserPositionApprovalColumns = (
  onDecision: (
    type: UserPositionApprovalDecision,
    item: EmployeePositionChangeRequest,
  ) => void,
): ColumnDef<EmployeePositionChangeRequest>[] => [
  {
    accessorKey: "employee",
    header: () => "User",
    cell: ({ row }) => {
      const name = getDisplayName(row.original.employee?.name);
      return (
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary dark:bg-primary/20">
            {getInitials(name)}
          </span>
          <span className="font-medium text-slate-900 dark:text-slate-100">
            {name}
          </span>
        </div>
      );
    },
  },
  {
    id: "email",
    header: () => "Email",
    cell: ({ row }) => (
      <span className="text-slate-500 dark:text-slate-400">
        {row.original.employee?.user?.email || "-"}
      </span>
    ),
  },
  {
    id: "fromPosition",
    header: () => "From Position",
    cell: ({ row }) => (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
        {getDisplayName(row.original.fromPosition?.name)}
      </span>
    ),
  },
  {
    id: "toPosition",
    header: () => "To Position",
    cell: ({ row }) => (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-sm font-medium text-primary dark:bg-primary/20">
        <ArrowRight className="h-3.5 w-3.5 shrink-0" />
        {getDisplayName(row.original.toPosition?.name)}
      </span>
    ),
  },
  {
    accessorKey: "status",
    header: () => "Status",
    cell: ({ row }) => (
      <span>
        {renderStatus(
          row.original.status || "pending",
          row.original.status || "pending",
        )}
      </span>
    ),
  },
  {
    id: "actions",
    header: () => "Actions",
    cell: ({ row }) => (
      <UserPositionApprovalActions
        item={row.original}
        onDecision={onDecision}
      />
    ),
  },
];
