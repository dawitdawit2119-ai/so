import { useCallback } from "react";
import { toast } from "sonner";
import EnhancedDynamicModal from "@/record-management/common/EnhancedDynamicModal";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import {
  fetchLetterById,
  fetchRecordById,
  getAttachmentsById,
  getSealedAttachmentsById,
} from "@/record-management/services/api/userRecordService";
import {
  getRequestFormFormAttachments,
  isRequestFormRecord,
  resolveDmsDocumentDisplayName,
} from "@/record-management/components/userRecords/common/requestFormUtils";

interface DownloadRecordProps {
  recordId: string;
  onSuccess: () => void;
  onClose: () => void;
}

const downloadBlobUrl = async (url: string, fileName: string) => {
  const response = await fetch(url);
  const blob = await response.blob();
  const objectUrl = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(objectUrl);
};

const resolveAttachmentPresigned = async (att: {
  id?: string;
  presigned?: string | null;
}) => {
  if (att.presigned) return att.presigned;
  if (!att.id) return null;
  try {
    const data = await getAttachmentsById(att.id);
    return data?.presigned ?? null;
  } catch {
    const data = await getSealedAttachmentsById(att.id);
    return data?.presigned ?? null;
  }
};

const DownloadRecord: React.FC<DownloadRecordProps> = ({
  recordId,
  onSuccess,
  onClose,
}) => {
  const { t, i18n } = useTranslation();

  const { data: record } = useQuery({
    queryKey: ["record", recordId, "download"],
    queryFn: () => fetchRecordById(recordId!),
    enabled: !!recordId,
    retry: false,
  });

  const isRequestForm = isRequestFormRecord(record);

  const {
    data,
  } = useQuery({
    queryKey: ["record-pdf", recordId],
    queryFn: () => fetchLetterById(recordId!),
    enabled: !!recordId && !!record && !isRequestForm,
    retry: false,
  });

  const handleDownload = useCallback(async () => {
    try {
      if (isRequestForm && record) {
        const forms = getRequestFormFormAttachments(
          record.content?.[0]?.recordAttachments ?? [],
        );
        if (forms.length === 0) {
          toast.error(
            t(
              "requestForm.noFormAttachments",
              "No request form documents are linked to this record.",
            ),
          );
          return;
        }

        for (const form of forms) {
          const url = await resolveAttachmentPresigned(form);
          if (!url) continue;
          const name =
            resolveDmsDocumentDisplayName(form, i18n.language) ||
            form.originalFileName ||
            form.fileInfo?.originalname ||
            form.fileInfo?.fileName ||
            "form.docx";
          await downloadBlobUrl(url, name);
        }
        toast.success(t("userRecord.Download successful!"));
        onSuccess();
        return;
      }

      if (!data?.presigned) {
        toast.error("PDF not available.");
        return;
      }

      await downloadBlobUrl(
        data.presigned,
        `${data?.fileInfo?.originalname || "record"}.pdf`,
      );

      toast.success(t("userRecord.Download successful!"));
      onSuccess();
    } catch (error) {
      console.error(error);
      toast.error(t("userRecor.Failed to download PDF."));
    }
  }, [data, i18n.language, isRequestForm, onSuccess, record, t]);

  return (
    <EnhancedDynamicModal
      title={
        isRequestForm
          ? t("requestForm.linkedForms", "Request Form Documents")
          : t("userRecord.Download Record PDF")
      }
      open={true}
      onClose={onClose}
      actionConfig={{
        type: "download",
        onAction: handleDownload,
        confirmText: t("userRecord.Downloaded"),
        confirmVariant: "default",
      }}
    ></EnhancedDynamicModal>
  );
};

export default DownloadRecord;
