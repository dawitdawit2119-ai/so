import { MinioFileOptions } from "../../..//modules/minio/minio.type";
import type { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { ERecordSenderInformationScope } from "../../enums/iam/record-sender-information-scope.enum";
import { ERecordType } from "../../enums/statuses/record-type.enum";
import type { TemplateConfigSnapshotPayload } from "../../../entities/record/template/template_config_snapshot.entity";

export type TRecordSenderInformationTemplate = {
	scope: ERecordSenderInformationScope;
	name: string;
	suffix: string;
	signatureFileInfo?: MinioFileOptions;
	stampFileInfo?: MinioFileOptions;
};

export type TRecordSenderInformationBase64 = {
	scope: ERecordSenderInformationScope;
	name: string;
	suffix: string;
	signature?: string;
	stamp?: string;
	showName?: boolean;
	showSuffix?: boolean;
	showSignature?: boolean;
	showStamp?: boolean;
};

export type TRecordHistory = {
	response: ERecordWorkflowAction;
	employeePositionId: string;
	positionName: LocaleValidationDto;
	employeeName: LocaleValidationDto;
	employeeId: string;
};

export enum ERecordWorkflowAction {
	APPROVE = "approve",
	REJECT = "reject",
	SEND_BACK = "send_back",
	SEND_BACK_BY_RO = "send_back_by_ro",
	DISPATCHED = "dispatched",
	SEND_TO_RO = "send_to_ro",
	ESCALATED = "escalated",
	LEVEL_SKIPPED = "level_skipped",
}

export enum ERecordGenerationPoint {
	WITH_INITIATOR_SIGNATURE = "with_initiator_signature",
	WITH_TEAM_SIGNATURE = "with_team_signature",
	WITH_SIGNATURE_AND_STAMP = "with_signature_and_stamp",
	WITH_SEAL = "with_seal",
	REGENERATE = "regenerate",
}

export type TSignatureWithName = {
	fileInfo: MinioFileOptions;
	name: string;
};

export type TSignatureWithNameBase64 = {
	fileInfo: string;
	name: string;
};

export type TRecordTemplateType = {
	isWithTeamSignature: boolean;
	referenceNumber?: string;
	preferredLanguage: string;
	groupedReceivers?: { prefix?: string; suffix?: string; items: string[] }[];
	groupedCCReceivers?: { prefix?: string; suffix?: string; items: string[] }[];
	groupedForYourReferenceReceivers?: {
		prefix?: string;
		suffix?: string;
		items: string[];
	}[];
	canRecordHaveCollaboratorsName?: boolean;
	canRecordDateLabelHasLocalization?: boolean;
	signatureWithNames?: TSignatureWithName[];
	content: {
		date: string;
		subject: string;
		body: string;
		internalCC: string[];
		forYourReferenceCC?: string[];
		externalCC: string[];
		sincerelyText?: string;
		to: string[];
		from: string[];
		seal?: MinioFileOptions;
		attachmentSeal?: MinioFileOptions;
		suffix?: string;
		prefix?: string;
		prefixCC?: string;
		suffixCC?: string;
		signatures?: MinioFileOptions[];
		stamps?: MinioFileOptions[];
		isWithDelegateSignature?: boolean;
		delegatorName?: string;
		attachments?: { id: string; fileInfo: MinioFileOptions }[];
		recordTags: string[];
		// seal: string;
		// header: string;
		// footer: string;
		// signatures: string[];
		// stamps: string[];
	};
	collaborators: LocaleValidationDto[];
	collaboratorSignatures?: TSignatureWithName[];
	stamps?: MinioFileOptions[];
	header: MinioFileOptions;
	footer: MinioFileOptions;
	seal: MinioFileOptions;
	attachmentSeal?: MinioFileOptions;
	qrBase64?: string;
	recordType: ERecordType;
	isUrgent?: boolean;
	unitId: string;
	unit?: {
		id: string;
		attachSignatureOnAttachment: boolean;
	};
	senderInformation?: TRecordSenderInformationTemplate;
	layoutOverrides?: { [key: string]: unknown } | null;
	layoutSnapshot?: TemplateConfigSnapshotPayload | null;
};

export type TRecordTemplateWithBase64Content = {
	date: string;
	subject: string;
	body: string;
	prefix?: string;
	suffix?: string;
	internalCC: string[];
	externalCC: string[];
	sincerelyText?: string;
	to: string[];
	prefixCC?: string;
	suffixCC?: string;
	from: string[];
	recordTags: string[];
	forYourReferenceCC?: string[];
};

export type TRecordTemplateWithBase64 = {
	preferredLanguage: string;
	isWithTeamSignature: boolean;
	referenceNumber?: string;
	groupedReceivers?: { prefix?: string; suffix?: string; items: string[] }[];
	groupedCCReceivers?: { prefix?: string; suffix?: string; items: string[] }[];
	groupedForYourReferenceReceivers?: {
		prefix?: string;
		suffix?: string;
		items: string[];
	}[];
	canRecordHaveCollaboratorsName?: boolean;
	canRecordDateLabelHasLocalization?: boolean;
	signatureWithNames?: TSignatureWithNameBase64[];
	content: TRecordTemplateWithBase64Content;
	signatures?: string[];
	collaboratorSignatures?: string[];
	collaborators: LocaleValidationDto[];
	header: string;
	footer: string;
	seal?: string;
	stamps?: string[];
	isDelegate?: boolean;
	delegatorName?: string;
	qrBase64?: string;
	recordType: ERecordType;
	isUrgent: boolean;
	unitId: string;
	timesNewRomanFont: string;
	powerGeezFont: string;
	senderInformation?: TRecordSenderInformationBase64;
	unit: {
		id: string;
		attachSignatureOnAttachment: boolean;
	};
	isPreview?: boolean;
	templateCode?: string;
	layoutOverrides?: { [key: string]: unknown } | null;
	layoutSnapshot?: TemplateConfigSnapshotPayload | null;
};
