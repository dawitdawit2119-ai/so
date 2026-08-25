"use client";
import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import RecordForm, { type RecordFormIntent } from "../common/recordForm";

const serializeReceiverGroup = (group: any) => ({
  prefix: group.prefix ?? "",
  suffix: group.suffix ?? "",
  receivers:
    group.receivers?.map((receiver: any) => ({
      ...receiver,
      name:
        receiver.type === "non_smart"
          ? typeof receiver.name === "string"
            ? receiver.name
            : receiver.name?.en || receiver.name?.am || ""
          : receiver.name,
    })) ?? [],
});
import { useUserRecords } from "@/record-management/components/hooks/useUserRecords";
import { recordFileService } from "@/record-management/services/api/recordFileService";
import {
  AttachmentInfo,
  RecordPayload,
} from "@/record-management/dto/userRecords/userRecordsDto";
import {
  CreateOrEditLetter,
  defaultCreateLetterValues,
} from "../common/formSchema";
import { useTranslation } from "react-i18next";
import useSettings from "../../hooks/useSettings";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
import {
  STORAGE_UPLOAD_ERROR_CODE,
  STORAGE_UPLOAD_TOO_LARGE,
  recordFileServiceV2,
  UploadKeyResponse,
  uploadMultiple,
  uploadSingle,
} from "@/record-management/services/api/newFileService";
import {
  createAndSubmitRecord,
  createSubmitAndSendToRoRecord,
  createAndSubmitDirectRecord,
} from "@/record-management/services/api/userRecordService";
import { useAuthUser } from "@/shared/hooks/useAuthUser";
import { useIsDelegator } from "@/shared/hooks/useDelegationAccess";
import ApproveRecordModal from "../approveRecord";
import DelegationView from "@/record-management/common/DelegationView";
import { useSignatureListWithPresigned } from "../../hooks/useSignatureAndTeeterWithPresigned";
import { useUnitConfiguration } from "@/shared/hooks/useUnitConfiguration";
import { persistRecordLayoutOverrides } from "@/record-management/services/api/recordLayoutOverrideService";
import {
  isBankRecordType,
  useBankForwardStampResolver,
} from "../common/bankForwardStamp";
import { useSubmitRequestFormRecord } from "../../hooks/useRequestFormWorkflows";
import { getRequestFormWorkflowByType } from "@/record-management/services/api/requestFormWorkflowService";
import {
  RequestFormWorkflow,
  RequestFormWorkflowOverrideDto,
} from "@/record-management/dto/outgoingConfiguration/requestFormWorkflowDto";
import {
  hasRequestFormAttachment,
  hasRequestFormTemplateAttachment,
  detectRequestFormType,
  buildRequestFormSubmitPayload,
  buildWorkflowOverridePayload,
  validateRequestFormSubmission,
  requestFormErrorMessage,
  mapDmsDocumentToAttachmentInfo,
} from "../common/requestFormUtils";

export const AddUserRecords = ({ id }: { id?: string }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  // Per-record layout offsets chosen in the preview dialog before the record exists.
  const layoutOverridesRef = useRef<Record<string, unknown> | null>(null);
  const { addRecord } = useUserRecords();

  const invalidateRecordLists = () => {
    queryClient.invalidateQueries({ queryKey: ["userRecords"] });
    queryClient.invalidateQueries({ queryKey: ["userRecords-parent"] });
    queryClient.invalidateQueries({ queryKey: ["approvalRecord"] });
  };
  const { t } = useTranslation();
  const [attachments, setAttachments] = useState<File[]>([]);
  const [dmsAttachments, setDmsAttachments] = useState<any[]>([]);
  const { handleError } = useErrorHandler(t);
  const { allModifiedOrgs, allDepartmentUnits, currentEmployeesResponse } =
    useSettings();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [approveTarget, setApproveTarget] = useState<{
    payload: RecordPayload;
    unitId: string;
    recordTypeKey: string;
  } | null>(null);
  const { userDetails, selectedPosition } = useAuthUser();
  const shouldValidateBankForward =
    selectedPosition?.key === "financeExecutive" ||
    selectedPosition?.positionType?.key === "financeExecutive";
  const unitId = userDetails?.employee?.[0]?.unitId || "";
  const { data: signatureData } = useSignatureListWithPresigned(
    userDetails?.id || "",
  );
  const { resolveBankForwardDispatchData } = useBankForwardStampResolver();
  const { data: unitConfigData } = useUnitConfiguration(unitId, {
    enabled: !!unitId,
  });
  const isDelegated = useIsDelegator();
  const { submitRecordAsync: submitRequestFormAsync } = useSubmitRequestFormRecord();

  const saveLayoutOverridesForRecord = async (recordId: string) => {
    try {
      await persistRecordLayoutOverrides(recordId, layoutOverridesRef.current);
    } catch {
      toast.error(
        t(
          "addRecord.layoutOverrideSaveFailed",
          "Record saved but layout overrides could not be applied.",
        ),
      );
    }
  };

  const handleFormSubmit = async (
    values: CreateOrEditLetter,
    intent: RecordFormIntent = "draft",
  ): Promise<void> => {
    setIsSubmitting(true);
    try {
      // =========================
      // 0. WORKFLOW TYPE VALIDATION (explicit selection vs attached DMS docs)
      // =========================
      const workflowType = values.workflowType ?? "standard";

      if (
        workflowType === "standard" &&
        hasRequestFormTemplateAttachment(dmsAttachments)
      ) {
        toast.error(
          t(
            "recordForm.requestFormDocOnStandardWorkflow",
            "This document was created from a Request Form Template. Please select 'Request Form Workflow' or attach a standard document.",
          ),
        );
        return;
      }

      let requestFormWorkflows: RequestFormWorkflow[] = [];
      let requestFormOverride: RequestFormWorkflowOverrideDto | undefined;
      if (workflowType === "request_form") {
        const canUseRequestFormWorkflow =
          unitConfigData?.data?.items?.[0]?.canUseRequestFormWorkflow ?? false;
        if (!canUseRequestFormWorkflow) {
          toast.error(
            t(
              "recordForm.requestFormWorkflowsDisabled",
              "Request Form Workflows are not enabled for this organizational unit.",
            ),
          );
          return;
        }
        const detectedRequestTypeKey = detectRequestFormType(dmsAttachments);
        if (!hasRequestFormAttachment(dmsAttachments) || !detectedRequestTypeKey) {
          toast.error(
            t(
              "recordForm.requestFormDocRequired",
              "Please attach a valid Request Form document created from a Request Form Template.",
            ),
          );
          return;
        }
        if (intent !== "draft") {
          toast.error(
            t(
              "recordForm.requestFormIntentNotSupported",
              "Request Form Workflow records are submitted through the Request Form Workflow. Please use the standard submit action.",
            ),
          );
          return;
        }

        // A global default must exist for the detected request type before
        // the draft record is created, so a failed submit never orphans a draft.
        try {
          const workflow = await queryClient.fetchQuery({
            queryKey: ["requestFormWorkflowByType", detectedRequestTypeKey],
            queryFn: () =>
              getRequestFormWorkflowByType(detectedRequestTypeKey),
            staleTime: 60 * 1000,
            retry: false,
          });
          requestFormWorkflows = workflow ? [workflow] : [];
        } catch {
          toast.error(
            t(
              "recordForm.noActiveRequestFormWorkflow",
              `No active workflow is configured for "${detectedRequestTypeKey}" requests. Please contact your administrator.`,
            ),
          );
          return;
        }

        // Validate the customized route (if any) BEFORE creating the draft,
        // so an incomplete override never orphans one. Omitted entirely when
        // the user kept the default route.
        const overrideDraft = values.workflowOverride;
        if (overrideDraft) {
          const built = buildWorkflowOverridePayload(
            overrideDraft.steps,
            overrideDraft.name,
          );
          if (!built) {
            toast.error(
              t(
                "requestForm.assignAllPositions",
                "Please complete every step of the customized route (name and position) before submitting.",
              ),
            );
            return;
          }
          requestFormOverride = built;
        }
      }

      const receiversList = values.ReceiversList ?? [];
      const ccList = values.ccList ?? [];
      const forYourReferenceList = values.forYourReferenceList ?? [];
      const receivingPositionIds = values.toPositions || [];
      const receivingEmployeeIds = values.toEmployees || [];
      const receivingUnitIds = values.receivingUnitIds?.map((u) => u.id) || [];

      // Walk values.internalCC in user-selection order rather than filtering
      // allDepartmentUnits (which would re-order by directory position), so
      // the cc[] payload preserves the order the user added departments in.
      const internalCCValues =
        (values.internalCC ?? [])
          .map((id) => allDepartmentUnits?.find((u) => u.id === id))
          .filter((u): u is NonNullable<typeof u> => u != null) ?? [];

      const externalCCValues = values.externalCC ?? [];

      // Same selection-order fix as internalCCValues: walk the form arrays so
      // cc employees and for-your-reference entries appear in the order the
      // user added them rather than the underlying directory's order.
      const ccEmployee =
        (values.ccEmployees ?? [])
          .map((employeePositionId) =>
            currentEmployeesResponse?.items?.find(
              (e) => e.employeePositions?.[0]?.id === employeePositionId,
            ),
          )
          .filter((e): e is NonNullable<typeof e> => e != null) ?? [];

      const forYourReferenceValues =
        (values.forYourReference ?? [])
          .map((id) => allDepartmentUnits?.find((u) => u.id === id))
          .filter((u): u is NonNullable<typeof u> => u != null) ?? [];

      // =========================
      // 1. UPLOAD FILES (non-mutation: handle errors locally)
      // =========================
      let fileInfos: UploadKeyResponse["fileInfo"][] = [];

      try {
        if (attachments?.length > 1) {
          fileInfos = await uploadMultiple(attachments);
        } else if (attachments?.length === 1) {
          const fileInfo = await uploadSingle(attachments[0]);
          fileInfos = [fileInfo];
        }
      } catch (uploadError) {
        if (
          uploadError instanceof Error &&
          uploadError.message === STORAGE_UPLOAD_TOO_LARGE
        ) {
          toast.error(t("userRecord.storageUploadFailed"), {
            description: t("msg.fileTooLarge"),
          });
        } else if (
          uploadError instanceof Error &&
          uploadError.message === STORAGE_UPLOAD_ERROR_CODE
        ) {
          await handleError(new Error(t("userRecord.storageUploadFailed")));
        } else {
          await handleError(uploadError);
        }
        return;
      }

      // convert fileInfo → AttachmentInfo (ONLY IF REQUIRED)
      const uploadedFiles: AttachmentInfo[] = fileInfos.map((f) => ({
        fileInfo: {
          bucket: f.bucket,
          fileName: f.fileName,
          contentType: f.contentType,
          originalname: f.originalname,
          size: f.size,
        },
        name: {
          am: f.originalname,
          en: f.originalname,
        },
      }));

      // convert DMS documents → AttachmentInfo
      const dmsUploadedFiles: AttachmentInfo[] = dmsAttachments.map(
        mapDmsDocumentToAttachmentInfo,
      );

      // =========================
      // 2. BUILD PAYLOAD
      // =========================
      const unitConfig = unitConfigData?.data?.items?.[0];

      // Reverse each CC bucket before serializing. The BE renders the PDF in
      // reverse of the order we send (last entry comes out first), so flipping
      // the array here lets the BE's reversal land back on selection order.
      // Applies to: internal departments, external CC units, CC employees,
      // For-Your-Reference, and the receivers inside each ccList group.
      const payload: RecordPayload = {
        body: values.body,
        referenceNumber: values.referenceNumber,
        cc: [
          ...internalCCValues
            .slice()
            // .reverse()
            .map((c) => ({
              unitId: c.unitId!,
              positionId: c.id!,
              type: "internal" as const,
            })),
          ...externalCCValues
            .slice()
            // .reverse()
            .map((c) => ({
              unitId: c.id,
              type: "external" as const,
            })),
          ...ccEmployee.slice().map((c) => ({
            positionId: c.employeePositions[0]?.position?.id,
            employeePositionId: c.employeePositions[0]?.id,
            type: "internal" as const,
          })),
          ...forYourReferenceValues.slice().map((c) => ({
            unitId: c.unitId!,
            positionId: c.id!,
            type: "internal" as const,
            isForYourReference: true,
          })),
        ],
        receiverList: receiversList.map(serializeReceiverGroup),
        ccList: ccList.map(serializeReceiverGroup).map((g) => ({
          ...g,
          receivers: g.receivers.slice(),
        })),
        forYourReferenceList: forYourReferenceList
          .map(serializeReceiverGroup)
          .map((g) => ({
            ...g,
            receivers: g.receivers.slice(),
          })),
        nonSmartOfficeReceiverCCs: values.nonSmartOfficeReceiverCCs ?? [],
        headerId:
          values.recordType === "direct" &&
          unitConfig?.shouldDirectRecordHaveHeaderAndFooter === false
            ? null
            : values.headerId,
        footerId:
          values.recordType === "direct" &&
          unitConfig?.shouldDirectRecordHaveHeaderAndFooter === false
            ? null
            : values.footerId,
        receivingUnitIds,
        nonSmartOfficeReceivers: values.nonSmartOfficeReceivers ?? [],
        recordType: values.recordType,
        subject: values.subject,
        collaborators: values.collaborators ?? [],
        toPositions: values.toPositions ?? [],
        toEmployees: values.toEmployees ?? [],
        preferredLanguage: values.preferredLanguage as "am" | "en",
        initiationType: values.initiationType,
        sincerelyText: values.sincerelyText,
        recordTemplateId: values.recordTemplateId || undefined,
        prefix: values.prefix ?? "",
        prefixCC: values.ccPrefix ?? "",
        suffix: values.suffix ?? "",
        suffixCC: values.ccSuffix ?? "",
        isWithTeamSignature: values.isWithTeamSignature,
        skipOneLevel: values.skipOneLevel ?? false,
        letterName: values.letterName,
        recordTagIds: values.recordTagIds,
        ccPositionTypeIds: values.ccPositionTypes ?? [],
        initiatedAs: values.initiatedAs || values.initiationType || "",
        inReplyToIncomingInstanceId: id,

        attachments: [...uploadedFiles, ...dmsUploadedFiles],
      };

      // =========================
      // 3. SEND PAYLOAD ACCORDING TO INTENT (mutation: errors already toasted by addMutation.onError)
      // =========================
      if (intent === "forward") {
        const shouldUseBankDispatchData =
          isBankRecordType(values.recordType) && shouldValidateBankForward;
        const bankDispatchData = shouldUseBankDispatchData
          ? resolveBankForwardDispatchData(
              values.recordType,
              values.preferredLanguage,
            )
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

        const forwarded = await createAndSubmitRecord(payload, bankDispatchData);
        if (forwarded?.id) await saveLayoutOverridesForRecord(forwarded.id);
        invalidateRecordLists();
        toast.success(t("userRecord.recordCreatedAndForwarded"));
        navigate("/record-management/userRecords");
      } else if (intent === "direct") {
        const signatureId = signatureData?.signatureId;
        if (!signatureId) {
          toast.error(t("userRecord.noSignatureForDirectSend"));
          return;
        }
        const sent = await createAndSubmitDirectRecord({ payload, signatureId });
        if (sent?.id) await saveLayoutOverridesForRecord(sent.id);
        invalidateRecordLists();
        toast.success(t("userRecord.recordCreatedAndSent"));
        navigate("/record-management/userRecords");
      } else if (intent === "approve") {
        // Defer the create call — the approval modal will collect stamp/
        // signature/etc. and then dispatch the combined endpoint.
        setApproveTarget({
          payload,
          unitId: userDetails?.employee?.[0]?.unitId ?? "",
          recordTypeKey: values.recordType,
        });
      } else {
        let created;
        try {
          created = await addRecord(payload);
        } catch {
          return;
        }
        if (!created?.id) {
          await handleError(new Error(t("msg.genericError")));
          return;
        }
        await saveLayoutOverridesForRecord(created.id);

        // Request Form Workflow: submit via request-form-workflows endpoint.
        // Request Type is derived from the attached DMS document, never chosen
        // by the user.
        if (workflowType === "request_form") {
          const requestTypeKey = detectRequestFormType(dmsAttachments);
          const signatureId = signatureData?.signatureId;

          const validation = validateRequestFormSubmission(
            created.id,
            requestTypeKey,
            signatureId || "",
            dmsAttachments,
            requestFormWorkflows,
          );

          if (!validation.valid) {
            validation.errors.forEach((error) => {
              toast.error(error);
            });
            return;
          }

          try {
            const submitPayload = buildRequestFormSubmitPayload(
              created.id,
              requestTypeKey!,
              signatureId!,
              dmsAttachments,
              undefined,
              requestFormOverride,
            );
            await submitRequestFormAsync(submitPayload);
            toast.success(
              t(
                "userRecord.requestFormSubmitted",
                "Request Form submitted successfully",
              ),
            );
          } catch (submitError) {
            const friendly = requestFormErrorMessage(submitError, t);
            if (friendly) {
              toast.error(friendly);
            } else {
              await handleError(submitError);
            }
            return;
          }
        }

        invalidateRecordLists();
        toast.success(
          attachments.length > 0 || dmsAttachments.length > 0
            ? t("msg.submittedWithAttachments")
            : t("msg.submittedSuccess"),
        );
        navigate("/record-management/userRecords");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return isDelegated ? (
    <DelegationView />
  ) : (
    <div className="w-full max-w-5xl mx-auto">
      <div className="pb-2 text-xl font-bold">{t("userRecord.Add Record")}</div>
      <RecordForm
        key={location.key}
        onSubmit={handleFormSubmit}
        defaultValues={defaultCreateLetterValues}
        isEditMode={false}
        isLoading={isSubmitting}
        setFiles={setAttachments}
        files={attachments}
        dmsAttachments={dmsAttachments}
        setDmsAttachments={setDmsAttachments}
        treeOrganizationsOptions={allModifiedOrgs ?? []}
        ccTreeOrganizationsOptions={allModifiedOrgs ?? []}
        fyrTreeOrganizationsOptions={allModifiedOrgs ?? []}
        layoutOverridesRef={layoutOverridesRef}
      />
      {approveTarget && (
        <ApproveRecordModal
          open={!!approveTarget}
          onClose={() => setApproveTarget(null)}
          recordData={{
            unitId: approveTarget.unitId,
            recordTypeKey: approveTarget.recordTypeKey,
            referenceNumber: approveTarget.payload.referenceNumber,
          }}
          onCustomSubmit={async (approvalData) => {
            const created = await createSubmitAndSendToRoRecord(
              approveTarget.payload,
              approvalData,
            );
            if (created?.id) await saveLayoutOverridesForRecord(created.id);
            invalidateRecordLists();
          }}
          onSuccess={() => {
            setApproveTarget(null);
            toast.success(t("userRecord.recordCreatedAndForwarded"));
            navigate("/record-management/userRecords");
          }}
          preferredLanguage={
            approveTarget.payload.preferredLanguage === "en" ? "en" : "am"
          }
        />
      )}
    </div>
  );
};
