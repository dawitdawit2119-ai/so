import React from "react";
import { QueuesTable } from "@/queue-management/components/Queues/QueuesTable";
import { useAuth } from "@/shared/context/AuthContext";
import { useUnitContext } from "@/shared/context/UnitContext";

export const QueuesListPage = () => {
  const { user } = useAuth();
  const organizationId =
    user?.employee?.length && user.employee.length > 0
      ? user.employee[0].organizationId
      : undefined;

  const unitContext = useUnitContext();
  const unitsQuery = unitContext?.getList(organizationId!, {
    take: 300,
    skip: 0,
  });

  // Get the first unit ID or use a default
  const unitId =
    unitsQuery?.data?.data?.items?.[0]?.id ||
    "8524ba74-6df6-4632-9515-7903cc93c229";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-2">
            Queue Management
          </h1>
          <p className="text-gray-600 text-lg">
            View and manage all queues for the selected unit
          </p>
        </div>

        <QueuesTable unitId={unitId} />
      </div>
    </div>
  );
};
