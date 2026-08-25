import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ChevronLeft } from "lucide-react";

import { Button } from "@/shared/common/ui/button";
import Loader from "@/record-management/components/Loader/loader";
import FileList from "@/record-management/common/fileListComponent";
import { useRecordById } from "@/record-management/components/hooks/useRecordById";
import {
  getNonFormAttachments,
  getRequestFormFormAttachments,
} from "@/record-management/components/userRecords/common/requestFormUtils";
import { FormProcessingRowActions } from "@/record-management/components/formProcessor/FormProcessingTabs";

const Box = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4">
    <label className="block text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
      {title}
    </label>
    {children}
  </div>
);

/**
 * Dedicated Form Processing detail — deliberately minimal: file name and
 * attached files only, plus the workflow actions valid for this record's
 * current state (workflowActions.availableActions, passed via location
 * state from the To process table). Lives under /form-processor/* so the
 * Form Processor nav item stays active.
 */
const FormProcessingRecordDetailPage = () => {
  const { recordId } = useParams<{ recordId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();

  const approvalRow = (location.state as any)?.approvalRow ?? null;
  const { data: record, isLoading, isError } = useRecordById(recordId ?? "");

  const recordAny = record as any;
  const content = Array.isArray(recordAny?.content)
    ? recordAny.content[0]
    : undefined;
  const allAttachments = content?.recordAttachments ?? [];
  const formAttachments = getRequestFormFormAttachments(allAttachments);
  const supportingAttachments = getNonFormAttachments(allAttachments);
  const fileName =
    recordAny?.letterName || content?.subject || recordAny?.subject || "-";

  const backToList = () => navigate("/record-management/form-processor");

  if (isLoading) return <Loader />;

  return (
    <div className="p-4 md:p-6 space-y-4">
      <Button
        variant="ghost"
        onClick={backToList}
        className="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 px-0"
      >
        <ChevronLeft className="h-4 w-4" />
        {t("common.back")}
      </Button>

      <div className="flex items-start justify-between flex-wrap gap-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          {t("formProcessing.recordDetail", "Form Detail")}
        </h2>
        {approvalRow?.workflowActions && (
          <FormProcessingRowActions
            row={approvalRow}
            refetch={backToList}
            variant="inline"
          />
        )}
      </div>

      {isError ? (
        <div className="flex flex-col items-center justify-center p-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <h2 className="text-xl font-semibold text-red-700 dark:text-red-400">
            {t("msg.error")}
          </h2>
        </div>
      ) : (
        <>
          <Box title={t("viewDetail.fileName", "File Name")}>
            <p className="text-sm text-gray-900 dark:text-gray-200 font-medium break-words">
              {fileName}
            </p>
          </Box>

          <Box title={t("requestForm.linkedForms", "Request Form Documents")}>
            {formAttachments.length > 0 ? (
              <FileList attachments={formAttachments} showDelete={false} />
            ) : (
              <p className="text-sm text-muted-foreground">
                {t(
                  "requestForm.noFormAttachments",
                  "No request form documents are linked to this record.",
                )}
              </p>
            )}
          </Box>

          {supportingAttachments.length > 0 && (
            <Box title={t("viewDetail.attachments", "Attachments")}>
              <FileList
                attachments={supportingAttachments}
                showDelete={false}
              />
            </Box>
          )}
        </>
      )}
    </div>
  );
};

export default FormProcessingRecordDetailPage;
