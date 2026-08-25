import React, { useCallback } from "react";
import { toast } from "sonner";
import EnhancedDynamicModal from "@/record-management/common/EnhancedDynamicModal";

import { useApprovalTasks } from "../hooks/useApprovalTasks";
import Loader from "@/record-management/components/Loader/loader";
import { useTranslation } from "react-i18next";
import {
  isBankRecordType,
  useBankForwardStampResolver,
} from "./common/bankForwardStamp";

interface ForwardRecordProps {
  recordId: string;
  recordTypeKey?: string;
  preferredLanguage?: string;
  delegateId?: string; // Optional delegate ID if needed
  shouldValidateBankForward?: boolean;
  onSuccess: () => void;
  onClose: () => void;
}

const ForwardRecord: React.FC<ForwardRecordProps> = ({
  recordId,
  recordTypeKey,
  preferredLanguage,
  delegateId,
  shouldValidateBankForward = false,
  onSuccess,
  onClose,
}) => {
  const { submitRecord, submitRecordLoading, refetch } = useApprovalTasks();
  const { t } = useTranslation();
  const { resolveBankForwardDispatchData } = useBankForwardStampResolver();

  const handleForward = useCallback(async () => {
    if (!recordId) return;
    try {
      const shouldUseBankDispatchData =
        isBankRecordType(recordTypeKey) && shouldValidateBankForward;
      const bankDispatchData = shouldUseBankDispatchData
        ? resolveBankForwardDispatchData(recordTypeKey, preferredLanguage)
        : undefined;

      if (shouldUseBankDispatchData) {
        if (!bankDispatchData?.signatureId) {
          toast.error(t("userRecord.noSignatureForDirectSend"));
          return;
        }
        if (!bankDispatchData.stampId) {
          toast.error(t("ApprovalPage.selectStamp"));
          return;
        }
      }

      await submitRecord({
        id: recordId,
        delegatorId: delegateId || undefined,
        stampId: shouldUseBankDispatchData
          ? bankDispatchData?.stampId
          : undefined,
        signatureId: shouldUseBankDispatchData
          ? bankDispatchData?.signatureId
          : undefined,
      });
      await refetch();
      toast.success(t("userRecord.Record forwarded successfully"));
      onSuccess();
    } catch {
      // Hook's onError already routes through handleError; swallow here
      // to keep the modal closed cleanly without a second toast.
    }
  }, [
    recordId,
    resolveBankForwardDispatchData,
    recordTypeKey,
    preferredLanguage,
    shouldValidateBankForward,
    submitRecord,
    delegateId,
    refetch,
    onSuccess,
    t,
  ]);

  return (
    <>
      <EnhancedDynamicModal
        open={true}
        onClose={onClose}
        title={t("userRecord.Forward Record")}
        actionConfig={{
          type: "forward",
          onAction: handleForward,
          confirmText: t("userRecord.Confirm Forward"),
          confirmVariant: "default",
          isLoading: submitRecordLoading,
        }}
      />
      {submitRecordLoading && (
        <Loader mode="inline" className="mt-2" showLabel={false} />
      )}
    </>
  );
};

export default ForwardRecord;
