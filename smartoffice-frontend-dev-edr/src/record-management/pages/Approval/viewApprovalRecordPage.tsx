import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import LetterViewer from "@/record-management/components/common/letterViewer";
import RequestFormOverlayPanel from "@/record-management/components/Approval/ApproveRecords/RequestFormOverlayPanel";
import { fetchApprovalTasks } from "@/record-management/services/api/approvalService";
import { useLocation, useParams, useSearchParams } from "react-router-dom";

const ViewApprovalDetail = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { id: recordId } = useParams<{ id: string }>();
  const pageIndex = searchParams.get("page") || "";
  const backUrl = `/record-management/approval/?page=${pageIndex}`;
  const approvalRowFromState =
    (location.state as { approvalRow?: any } | null)?.approvalRow ?? null;

  // Re-fetch the live task so currentStepDefinitionId / stamps stay in sync
  // after Accept and Forward (location.state alone goes stale).
  const { data: lookupResp } = useQuery({
    queryKey: ["approvalTaskByRecord", recordId],
    queryFn: () => fetchApprovalTasks({ take: 1000 }),
    enabled: !!recordId,
    staleTime: 0,
    refetchOnMount: "always",
  });

  const liveApprovalRow = useMemo(() => {
    const items: any[] = (lookupResp as any)?.items ?? [];
    if (!Array.isArray(items) || !recordId) return null;
    return items.find((t: any) => t?.record?.id === recordId) ?? null;
  }, [lookupResp, recordId]);

  const approvalRow = liveApprovalRow ?? approvalRowFromState;
  // The approval task row's own id is the workflow instance id (its record
  // lives under .record). Without the row (deep link) the panel still shows
  // the overlay, just without the Fill Budget action.
  const instanceId = approvalRow?.record?.id ? approvalRow.id : undefined;

  return (
    <>
      <LetterViewer
        backurl={backUrl}
        type="approval"
        shouldFetchInstance={false}
        actions="ApproveRecordsActions"
        actionRowData={approvalRow}
      />
      {recordId && (
        <RequestFormOverlayPanel
          recordId={recordId}
          instanceId={instanceId}
          currentStepDefinitionId={
            approvalRow?.currentStepDefinitionId ??
            approvalRow?.currentStepDefinition?.id
          }
        />
      )}
    </>
  );
};

export default ViewApprovalDetail;
