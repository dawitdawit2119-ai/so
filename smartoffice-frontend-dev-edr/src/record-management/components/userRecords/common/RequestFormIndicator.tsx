import React from "react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/shared/common/ui/badge";
import { CheckCircle2, AlertCircle, XCircle } from "lucide-react";
import {
  detectRequestFormType,
  hasRequestFormAttachment,
  hasRequestFormTemplateAttachment,
} from "./requestFormUtils";
import type { RecordWorkflowType } from "./formSchema";

interface RequestFormIndicatorProps {
  dmsAttachments: any[];
  workflowType?: RecordWorkflowType;
}

const requestFormTypeLabels: Record<string, string> = {
  travel_advance: "Travel Advance",
  payment_request: "Payment Request",
  payment_summary: "Payment Summary",
  memo: "Memo",
};

export const RequestFormIndicator: React.FC<RequestFormIndicatorProps> = ({
  dmsAttachments,
  workflowType = "standard",
}) => {
  const { t } = useTranslation();

  const hasRequestForm = hasRequestFormAttachment(dmsAttachments);
  const requestType = detectRequestFormType(dmsAttachments);

  if (workflowType === "standard") {
    if (!hasRequestFormTemplateAttachment(dmsAttachments)) {
      return null;
    }
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-3 flex items-start gap-3 dark:bg-red-950 dark:border-red-900">
        <XCircle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
        <p className="text-sm font-medium text-red-900 dark:text-red-200">
          {t(
            "recordForm.requestFormDocOnStandardWorkflow",
            "This document was created from a Request Form Template. Please select 'Request Form Workflow' or attach a standard document."
          )}
        </p>
      </div>
    );
  }

  if (!hasRequestForm || !requestType) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 flex items-start gap-3 dark:bg-amber-950 dark:border-amber-900">
        <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
        <p className="text-sm font-medium text-amber-900 dark:text-amber-200">
          {t(
            "recordForm.requestFormDocRequired",
            "Please attach a valid Request Form document created from a Request Form Template."
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 flex items-start gap-3 dark:bg-blue-950 dark:border-blue-900">
      <CheckCircle2 className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
      <div>
        <p className="text-sm font-medium text-blue-900 dark:text-blue-200 flex items-center gap-2">
          {t("recordForm.requestFormDetected", "Request Form Detected")}
          <Badge
            variant="secondary"
            className="ml-2 bg-blue-600 hover:bg-blue-700 text-white"
          >
            {requestFormTypeLabels[requestType] || requestType}
          </Badge>
        </p>
        <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
          {t(
            "recordForm.requestFormWillUseWorkflow",
            "This record will use the Request Form Workflow and will be automatically routed to approvers."
          )}
        </p>
      </div>
    </div>
  );
};
