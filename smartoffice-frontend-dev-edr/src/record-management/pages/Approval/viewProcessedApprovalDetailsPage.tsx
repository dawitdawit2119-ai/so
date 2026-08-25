import LetterViewer from "@/record-management/components/common/letterViewer";
import RequestFormOverlayPanel from "@/record-management/components/Approval/ApproveRecords/RequestFormOverlayPanel";
import { useLocation, useParams, useSearchParams } from "react-router-dom";

const ViewProcessedApprovalDetail = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { id: recordId } = useParams<{ id: string }>();
  const pageIndex = searchParams.get("page") || "";
  const backUrl = `/record-management/approval/?page=${pageIndex}`;
  const approvalRow =
    (location.state as { approvalRow?: any } | null)?.approvalRow ?? null;

  return (
    <>
      <LetterViewer
        backurl={backUrl}
        type="approval"
        shouldFetchInstance={false}
        actions="MyApprovaRecordsActions"
        actionRowData={approvalRow}
      />
      {recordId && (
        <RequestFormOverlayPanel
          recordId={recordId}
          // Workflow is finished — no fill-budget action; still show full
          // prepared/checked/budget/approved status on the detail page.
        />
      )}
    </>
  );
};

export default ViewProcessedApprovalDetail;
