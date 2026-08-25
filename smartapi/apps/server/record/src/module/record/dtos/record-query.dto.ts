import {
	IsString,
	IsOptional,
	IsEnum,
	IsBoolean,
	IsBooleanString,
	IsArray,
} from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { applyDecorators } from "@nestjs/common";
import { ApiQuery } from "@nestjs/swagger";
import { ERecordWorkflowAction } from "@/so/utils/types/iam/record.type";
import { Transform, Type } from "class-transformer";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { Record } from "@/so/entities/record/record/record.entity";
import { EMailBoxRecordStatus } from "@/so/utils/enums/statuses/workflow-status.enum";
import { ENonSmartOfficeRecordStatus } from "@/so/utils/enums/statuses/record-status.enum";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";
import { ERequestFormStepAction } from "@/so/utils/enums/statuses/request-form.enum";

function parseStepActions(
	value: unknown,
): ERequestFormStepAction[] | undefined {
	if (value == null || value === "") {
		return undefined;
	}
	const parts = Array.isArray(value)
		? value
		: String(value)
				.split(",")
				.map((s) => s.trim())
				.filter(Boolean);
	return parts.length ? (parts as ERequestFormStepAction[]) : undefined;
}

/** How attachment-only request forms appear in record list queries. */
export enum EAttachmentOnlyListMode {
	/** Default for letter tabs — hide attachment_only forms */
	EXCLUDE = "exclude",
	/** Form Processing tab — only attachment_only forms */
	ONLY = "only",
	/** No attachment-only constraint */
	ALL = "all",
}

export enum EFormProcessingScope {
	SENT = "sent",
	TO_APPROVE = "to_approve",
	COMPLETED = "completed",
}

export class RecordQueryParamsDto extends QueryParamsDto<Record> {
	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	letterNumber?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	referenceNumber?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	letterName?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	subject?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	status?: string;

	@ApiPropertyOptional({ enum: ERecordType })
	@IsEnum(ERecordType)
	@IsOptional()
	recordTypeKey?: ERecordType;

	@ApiPropertyOptional()
	@Type(() => Date)
	@IsOptional()
	fromCreatedAt?: Date;

	@ApiPropertyOptional()
	@Type(() => Date)
	@IsOptional()
	toCreatedAt?: Date;

	@ApiPropertyOptional()
	@Type(() => Date)
	@IsOptional()
	fromUpdatedAt?: Date;

	@ApiPropertyOptional()
	@Type(() => Date)
	@IsOptional()
	toUpdatedAt?: Date;

	@ApiPropertyOptional()
	@Type(() => Date)
	@IsOptional()
	fromSubmittedAt?: Date;

	@ApiPropertyOptional()
	@Type(() => Date)
	@IsOptional()
	toSubmittedAt?: Date;

	@ApiPropertyOptional()
	@Type(() => Date)
	@IsOptional()
	fromApprovedAt?: Date;

	@ApiPropertyOptional()
	@Type(() => Date)
	@IsOptional()
	toApprovedAt?: Date;

	@ApiPropertyOptional()
	@Type(() => Date)
	@IsOptional()
	fromDispatchedDate?: Date;

	@ApiPropertyOptional()
	@Type(() => Date)
	@IsOptional()
	toDispatchedDate?: Date;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	receiverPosition?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	receiverEmployee?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	sendingPosition?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	sendingEmployee?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	receiverUnit?: string;

	@ApiPropertyOptional({
		description:
			"Comma-separated substrings; matches if any term matches a receiving unit name (en/am) or non-smart receivers text (OR between terms).",
	})
	@IsString()
	@IsOptional()
	receiverUnits?: string;

	@ApiProperty()
	@IsBooleanString()
	@IsOptional()
	isUrgent?: boolean;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	dispatchedBy?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	receiver?: string;

	@ApiPropertyOptional({
		description:
			"Substring match on RecordNonSmartReceiver.name (non-smart office receivers on current content).",
	})
	@IsString()
	@IsOptional()
	nonSmartReceiverName?: string;

	@ApiPropertyOptional()
	@IsBooleanString()
	@IsOptional()
	isForYourReference?: boolean;

	@ApiPropertyOptional({
		enum: EAttachmentOnlyListMode,
		default: EAttachmentOnlyListMode.EXCLUDE,
		description:
			"Filter attachment-only request forms. Defaults to exclude so letter Outgoing/Incoming/Approval tabs hide them. Use only for Form Processing.",
	})
	@IsEnum(EAttachmentOnlyListMode)
	@IsOptional()
	attachmentOnlyMode?: EAttachmentOnlyListMode;

	@ApiPropertyOptional({
		enum: ERecordWorkflowAction,
		description: "Filter outgoing history by workflow action",
	})
	@IsOptional()
	@IsEnum(ERecordWorkflowAction)
	action?: ERecordWorkflowAction;
}

export class FormProcessingQueryDto extends RecordQueryParamsDto {
	@ApiProperty({
		enum: EFormProcessingScope,
		description:
			"Form Processing sub-tab: sent (initiated by me), to_approve (pending my position), completed (approval history).",
	})
	@IsEnum(EFormProcessingScope)
	scope: EFormProcessingScope;

	@ApiPropertyOptional({
		enum: ERequestFormStepAction,
		isArray: true,
		description:
			"Filter by current workflow step action(s). Use for Form Processing queues " +
			"(e.g. stamp_checked, fill_budget, stamp_approved, process_payment). " +
			"Accepts repeated query params or a comma-separated list. " +
			"Applies to scope=sent (current step of my forms) and scope=to_approve.",
	})
	@IsOptional()
	@Transform(({ value }) => parseStepActions(value))
	@IsArray()
	@IsEnum(ERequestFormStepAction, { each: true })
	stepActions?: ERequestFormStepAction[];

	@ApiPropertyOptional({
		enum: ERecordWorkflowAction,
		description:
			"For scope=completed only: filter approval history by outgoing history action (same as /outgoing-histories/my-record-approvals/v2).",
	})
	@IsOptional()
	@IsEnum(ERecordWorkflowAction)
	action?: ERecordWorkflowAction;
}

export class OutgoingHistoryActionDto {
	@ApiPropertyOptional({ enum: ERecordWorkflowAction })
	@IsOptional()
	@IsEnum(ERecordWorkflowAction)
	action?: ERecordWorkflowAction;
}

export class OutgoingInstanceQueryParamsDto extends RecordQueryParamsDto {
	@ApiPropertyOptional({ type: "boolean" })
	@IsOptional()
	@IsBooleanString()
	onReview?: boolean;

	@ApiPropertyOptional({
		enum: ERequestFormStepAction,
		isArray: true,
		description:
			"Filter pending approvals by current step action(s), e.g. stamp_checked, fill_budget.",
	})
	@IsOptional()
	@Transform(({ value }) => parseStepActions(value))
	@IsArray()
	@IsEnum(ERequestFormStepAction, { each: true })
	stepActions?: ERequestFormStepAction[];
}

export function RecordPaginationQuery() {
	return applyDecorators(
		ApiQuery({ name: "letterNumber", required: false }),
		ApiQuery({ name: "referenceNumber", required: false }),
		ApiQuery({ name: "subject", required: false }),
		ApiQuery({ name: "receiverPosition", required: false }),
		ApiQuery({ name: "receiverEmployee", required: false }),
		ApiQuery({ name: "receiverUnit", required: false }),
		ApiQuery({ name: "receiverUnits", required: false }),
		ApiQuery({ name: "receiver", required: false }),
		ApiQuery({ name: "nonSmartReceiverName", required: false }),
		// ApiQuery({ name: "initiator", required: false }),
	);
}

export class DraftNonSmartRecordQueryParamsDto extends RecordQueryParamsDto {
	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	sendingOrganization?: string;

	@ApiPropertyOptional()
	@IsEnum(ENonSmartOfficeRecordStatus)
	@IsOptional()
	nonSmartOfficeRecordStatus?: ENonSmartOfficeRecordStatus;
}

export class MyUnitBoxRecordQueryParamsDto extends RecordQueryParamsDto {
	@ApiProperty({
		enum: EMailBoxRecordStatus,
		description: "Discount type",
		required: false,
	})
	@IsEnum(EMailBoxRecordStatus)
	@IsOptional()
	recordBoxStatus?: EMailBoxRecordStatus;
}
