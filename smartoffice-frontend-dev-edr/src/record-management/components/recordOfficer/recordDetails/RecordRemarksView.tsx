import React from "react";
import WorkflowCommentHistory from "@/record-management/common/WorkflowCommentHistory";

interface RecordRemarksViewProps {
  recordId: string;
  /** Kept for back-compat with existing callers; not consumed. */
  error?: string;
}

const RecordRemarksView: React.FC<RecordRemarksViewProps> = ({ recordId }) => {
  return <WorkflowCommentHistory recordId={recordId} />;
};

export default RecordRemarksView;
