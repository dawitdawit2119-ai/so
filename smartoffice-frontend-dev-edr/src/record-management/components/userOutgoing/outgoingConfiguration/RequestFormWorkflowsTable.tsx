import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { AdvancedTable } from "@/shared/common/ui/table/AdvancedTable";
import Loader from "@/record-management/components/Loader/loader";
import { RequestFormWorkflow } from "@/record-management/dto/outgoingConfiguration/requestFormWorkflowDto";
import { getRequestFormWorkflowColumnsWithActions } from "./requestFormWorkflowColumns";

interface RequestFormWorkflowsTableProps {
  workflows: RequestFormWorkflow[];
  isLoading: boolean;
  error?: Error | null;
  onEdit?: (workflow: RequestFormWorkflow) => void;
  onDelete?: (workflow: RequestFormWorkflow) => void;
}

export const RequestFormWorkflowsTable: React.FC<RequestFormWorkflowsTableProps> = ({
  workflows,
  isLoading,
  error,
  onEdit,
  onDelete,
}) => {
  const { t } = useTranslation();
  const [pageIndex, setPageIndex] = useState(0);
  const columns = getRequestFormWorkflowColumnsWithActions({ onEdit, onDelete });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4">
        <p className="text-red-800 text-sm">
          {t("outgoingConfig.loadError", "Failed to load workflows")}
        </p>
      </div>
    );
  }

  if (!workflows || workflows.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center">
        <p className="text-gray-600 text-sm">
          {t(
            "outgoingConfig.emptyState",
            "No Request Form Workflows configured"
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <AdvancedTable<RequestFormWorkflow, unknown>
        columns={columns}
        data={workflows}
        isLoading={isLoading}
        tableName={t("outgoingConfig.requestFormWorkflows", "Request Form Workflows")}
        itemCount={workflows.length}
        pageIndex={pageIndex}
        onPageChange={setPageIndex}
        nextFunction={() => setPageIndex((p) => p + 1)}
        prevFunction={() => setPageIndex((p) => Math.max(0, p - 1))}
      />
    </div>
  );
};
