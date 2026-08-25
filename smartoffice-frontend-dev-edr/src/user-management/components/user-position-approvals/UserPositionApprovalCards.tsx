import { ArrowRight } from "lucide-react";
import type { EmployeePositionChangeRequest } from "@/user-management/services/api/employeePositionChangeRequestService";
import { renderStatus } from "@/record-management/utils/renderDetails";
import UserPositionApprovalActions, {
  type UserPositionApprovalDecision,
} from "./UserPositionApprovalActions";
import { getDisplayName, getInitials } from "./userPositionApprovalUtils";

interface UserPositionApprovalCardsProps {
  items: EmployeePositionChangeRequest[];
  onDecision: (
    type: UserPositionApprovalDecision,
    item: EmployeePositionChangeRequest,
  ) => void;
}

export default function UserPositionApprovalCards({
  items,
  onDecision,
}: UserPositionApprovalCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => {
        const name = getDisplayName(item.employee?.name);
        return (
          <article
            key={item.id}
            className="group flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary dark:bg-primary/20">
                  {getInitials(name)}
                </span>
                <div>
                  <h2 className="font-semibold text-slate-900 dark:text-slate-100">
                    {name}
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {item.employee?.user?.email || "-"}
                  </p>
                </div>
              </div>
              {renderStatus(
                item.status || "pending",
                item.status || "pending",
              )}
            </div>

            <div className="my-4 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2.5 text-sm dark:bg-slate-800/60">
              <span className="rounded-full bg-white px-2.5 py-1 text-slate-600 shadow-xs dark:bg-slate-900 dark:text-slate-300">
                {getDisplayName(item.fromPosition?.name)}
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary dark:bg-primary/20">
                {getDisplayName(item.toPosition?.name)}
              </span>
            </div>

            <div className="mt-auto border-t border-slate-100 pt-4 dark:border-slate-800">
              <UserPositionApprovalActions item={item} onDecision={onDecision} />
            </div>
          </article>
        );
      })}
    </div>
  );
}
