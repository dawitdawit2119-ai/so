import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { CreateRecordDto } from "src/module/record/dtos/record.dto";
import {
	ERecordDmsLinkRole,
	ERequestFormBundleMode,
	ERequestFormCompletionMode,
	ERequestFormDocumentAccess,
	ERequestFormDocumentWorkflowStatus,
	ERequestFormSignAlignment,
	ERequestFormSignComponent,
	ERequestFormSignatureSlot,
	ERequestFormStepAction,
	ERequestFormSubmissionMode,
	ERequestFormType,
} from "@/so/utils/enums/statuses/request-form.enum";
import { ERecordWorkflowAction } from "@/so/utils/types/iam/record.type";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	ArrayMinSize,
	ArrayUnique,
	IsArray,
	IsBoolean,
	IsEnum,
	IsInt,
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
	Matches,
	Min,
	ValidateIf,
	ValidateNested,
} from "class-validator";

export class WorkflowSignConfigDto {
	@ApiPropertyOptional({
		example: "{{signedBy_finance_sign}}",
		description:
			"Unique mustache placeholder. Defaults to {{signedBy_<stepKey>}}.",
	})
	@IsOptional()
	@IsString()
	@Matches(/^\{\{[^{}]+\}\}$/)
	placeholder?: string;

	@ApiPropertyOptional({
		enum: ERequestFormSignComponent,
		isArray: true,
		default: [
			ERequestFormSignComponent.NAME,
			ERequestFormSignComponent.SIGNATURE,
		],
		description: "Array order is preserved as the render order.",
	})
	@IsOptional()
	@IsArray()
	@ArrayMinSize(1)
	@ArrayUnique()
	@IsEnum(ERequestFormSignComponent, { each: true })
	components?: ERequestFormSignComponent[];

	@ApiPropertyOptional({
		enum: ERequestFormSignAlignment,
		default: ERequestFormSignAlignment.VERTICAL,
	})
	@IsOptional()
	@IsEnum(ERequestFormSignAlignment)
	alignment?: ERequestFormSignAlignment;
}

export class WorkflowWriteConfigDto {
	@ApiPropertyOptional({ example: "{{FinanceRemark}}" })
	@IsOptional()
	@IsString()
	@Matches(/^\{\{[^{}]+\}\}$/)
	placeholder?: string;

	@ApiPropertyOptional({ type: LocaleValidationDto })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	label?: LocaleValidationDto;

	@ApiPropertyOptional({ default: true })
	@IsOptional()
	@IsBoolean()
	required?: boolean;
}

export class WorkflowStepDefinitionDto {
	@ApiProperty({ example: 1 })
	@IsInt()
	@Min(1)
	order: number;

	@ApiProperty({ example: "checked_by" })
	@IsString()
	@IsNotEmpty()
	key: string;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ description: "IAM position UUID in the same unit" })
	@IsUUID()
	positionId: string;

	@ApiProperty({ enum: ERequestFormStepAction })
	@IsEnum(ERequestFormStepAction)
	action: ERequestFormStepAction;

	@ApiPropertyOptional({
		enum: ERequestFormDocumentAccess,
		default: ERequestFormDocumentAccess.NONE,
		description:
			"Temporary DMS permission granted to this step's assignee while the step is active",
	})
	@IsOptional()
	@IsEnum(ERequestFormDocumentAccess)
	documentAccess?: ERequestFormDocumentAccess;

	@ApiPropertyOptional({
		type: [String],
		description:
			"DOCX content-control tags editable at this step. Requires documentAccess=edit; all other controls remain protected.",
	})
	@IsOptional()
	@IsArray()
	@ArrayUnique()
	@IsString({ each: true })
	@Matches(/^[A-Za-z][A-Za-z0-9_.-]*$/, { each: true })
	editableFields?: string[];

	@ApiPropertyOptional({
		description:
			"Cross-workflow convergence key. Defaults to key. Documents wait and regroup when their routes share this value.",
	})
	@IsOptional()
	@IsString()
	@IsNotEmpty()
	mergeKey?: string | null;

	@ApiPropertyOptional({ enum: ERequestFormSignatureSlot })
	@IsOptional()
	@IsEnum(ERequestFormSignatureSlot)
	signatureSlot?: ERequestFormSignatureSlot | null;

	@ApiPropertyOptional({
		type: WorkflowSignConfigDto,
		description: "Configuration used only when action is sign.",
	})
	@IsOptional()
	@ValidateNested()
	@Type(() => WorkflowSignConfigDto)
	signConfig?: WorkflowSignConfigDto | null;

	@ApiPropertyOptional({
		type: WorkflowWriteConfigDto,
		description: "Configuration used only when action is write.",
	})
	@IsOptional()
	@ValidateNested()
	@Type(() => WorkflowWriteConfigDto)
	writeConfig?: WorkflowWriteConfigDto | null;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	sendBackTargetStepKey?: string | null;

	@ApiPropertyOptional({
		enum: ERequestFormType,
		description:
			"Required for action handoff_to_summary: phase-2 request type (e.g. payment_summary). positionId on this step is the summary producer.",
	})
	@IsOptional()
	@IsEnum(ERequestFormType)
	summaryTargetRequestTypeKey?: ERequestFormType | null;
}

export class CreateWorkflowDefinitionDto {
	@ApiProperty({ enum: ERequestFormType })
	@IsEnum(ERequestFormType)
	requestTypeKey: ERequestFormType;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiPropertyOptional({ type: LocaleValidationDto })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;

	@ApiPropertyOptional({ default: true })
	@IsOptional()
	@IsBoolean()
	isActive?: boolean;

	@ApiPropertyOptional({
		enum: ERequestFormSubmissionMode,
		default: ERequestFormSubmissionMode.WITH_LETTER,
	})
	@IsOptional()
	@IsEnum(ERequestFormSubmissionMode)
	submissionMode?: ERequestFormSubmissionMode;

	@ApiPropertyOptional({
		enum: ERequestFormCompletionMode,
		default: ERequestFormCompletionMode.SEND_TO_RO,
	})
	@IsOptional()
	@IsEnum(ERequestFormCompletionMode)
	completionMode?: ERequestFormCompletionMode;

	@ApiPropertyOptional({
		enum: ERequestFormBundleMode,
		default: ERequestFormBundleMode.NONE,
		description:
			"letter_with_forms: letter carries attached request/summary forms; stamps all linked docs, budget fills summary",
	})
	@IsOptional()
	@IsEnum(ERequestFormBundleMode)
	bundleMode?: ERequestFormBundleMode;

	@ApiPropertyOptional({
		enum: ERequestFormType,
		description:
			"When completionMode is handoff_to_summary, the request type for the summary/cover-letter workflow",
	})
	@IsOptional()
	@IsEnum(ERequestFormType)
	summaryTargetRequestTypeKey?: ERequestFormType;

	@ApiPropertyOptional({
		description:
			"IAM position that receives DMS collaborator access when client workflows complete",
	})
	@IsOptional()
	@IsUUID()
	summaryProducerPositionId?: string;

	@ApiProperty({ type: [WorkflowStepDefinitionDto] })
	@IsArray()
	@ArrayMinSize(1)
	@ValidateNested({ each: true })
	@Type(() => WorkflowStepDefinitionDto)
	steps: WorkflowStepDefinitionDto[];
}

export class UpdateWorkflowDefinitionDto {
	@ApiPropertyOptional({ type: LocaleValidationDto })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name?: LocaleValidationDto;

	@ApiPropertyOptional({ type: LocaleValidationDto })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;

	@ApiPropertyOptional()
	@IsOptional()
	@IsBoolean()
	isActive?: boolean;

	@ApiPropertyOptional({ enum: ERequestFormSubmissionMode })
	@IsOptional()
	@IsEnum(ERequestFormSubmissionMode)
	submissionMode?: ERequestFormSubmissionMode;

	@ApiPropertyOptional({ enum: ERequestFormCompletionMode })
	@IsOptional()
	@IsEnum(ERequestFormCompletionMode)
	completionMode?: ERequestFormCompletionMode;

	@ApiPropertyOptional({ enum: ERequestFormBundleMode })
	@IsOptional()
	@IsEnum(ERequestFormBundleMode)
	bundleMode?: ERequestFormBundleMode;

	@ApiPropertyOptional({ enum: ERequestFormType })
	@IsOptional()
	@IsEnum(ERequestFormType)
	summaryTargetRequestTypeKey?: ERequestFormType;

	@ApiPropertyOptional()
	@IsOptional()
	@IsUUID()
	summaryProducerPositionId?: string;

	@ApiPropertyOptional({ type: [WorkflowStepDefinitionDto] })
	@IsOptional()
	@IsArray()
	@ArrayMinSize(1)
	@ValidateNested({ each: true })
	@Type(() => WorkflowStepDefinitionDto)
	steps?: WorkflowStepDefinitionDto[];
}

export class RequestFormWorkflowOverrideDto {
	@ApiPropertyOptional({ type: LocaleValidationDto })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name?: LocaleValidationDto;

	@ApiProperty({ type: [WorkflowStepDefinitionDto] })
	@IsArray()
	@ArrayMinSize(1)
	@ValidateNested({ each: true })
	@Type(() => WorkflowStepDefinitionDto)
	steps: WorkflowStepDefinitionDto[];
}

/** A route override for one linked DMS document in a request-form record. */
export class RequestFormDocumentWorkflowOverrideDto extends RequestFormWorkflowOverrideDto {
	@ApiProperty({
		description: "Linked DMS document UUID this route applies to",
	})
	@IsUUID()
	documentId: string;
}

export class CreateRequestRecordDmsLinkDto {
	@ApiProperty()
	@IsUUID()
	documentId: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsUUID()
	documentVersionId?: string;

	@ApiProperty({ enum: ERecordDmsLinkRole })
	@IsEnum(ERecordDmsLinkRole)
	role: ERecordDmsLinkRole;

	@ApiPropertyOptional({
		enum: ERequestFormType,
		description:
			"Workflow type of this specific bundled form. Required for a primary_form when the DMS document has no requestFormType metadata.",
	})
	@IsOptional()
	@IsEnum(ERequestFormType)
	requestFormType?: ERequestFormType;

	@ApiPropertyOptional({ default: false })
	@IsOptional()
	@IsBoolean()
	isPrimary?: boolean;
}

export class CreateRequestRecordDto {
	@ApiProperty({
		enum: ERequestFormType,
		description:
			"Workflow route key used to load step positions. FE typically sets this from the attached document's requestFormType (e.g. payment_summary). Letter-with-forms behavior is NOT driven by this key — it activates when recordId is an internal_memo letter.",
	})
	@IsEnum(ERequestFormType)
	requestTypeKey: ERequestFormType;

	@ApiPropertyOptional({
		enum: ERequestFormSubmissionMode,
		description:
			"Selects the unit workflow when this request-form type supports both submission modes. Defaults to with_letter when recordId is supplied, otherwise attachment_only.",
	})
	@IsOptional()
	@IsEnum(ERequestFormSubmissionMode)
	submissionMode?: ERequestFormSubmissionMode;

	@ApiPropertyOptional({
		description:
			"Draft cover-letter record id. Required when the definition is with_letter; optional for attachment_only (a shell record is created when omitted).",
	})
	@IsOptional()
	@IsUUID()
	recordId?: string;

	@ApiPropertyOptional({
		type: CreateRecordDto,
		description:
			"New with-letter submission only. When supplied instead of recordId, the cover-letter draft and request-form workflow are created atomically.",
	})
	@IsOptional()
	@ValidateNested()
	@Type(() => CreateRecordDto)
	recordDraft?: CreateRecordDto;

	@ApiPropertyOptional({
		description:
			"Display subject for attachment-only submit; defaults from the primary DMS document name",
	})
	@IsOptional()
	@IsString()
	subject?: string;

	@ApiProperty({ type: [CreateRequestRecordDmsLinkDto] })
	@IsArray()
	@ArrayMinSize(1)
	@ValidateNested({ each: true })
	@Type(() => CreateRequestRecordDmsLinkDto)
	dmsLinks: CreateRequestRecordDmsLinkDto[];

	@ApiPropertyOptional({
		description:
			"Deprecated — cover letter is not signed at request-form submit. Ignored if sent.",
	})
	@IsOptional()
	@IsUUID()
	signatureId?: string;

	@ApiPropertyOptional({
		description:
			"Deprecated — cover letter is not stamped at request-form submit. Ignored if sent.",
	})
	@IsOptional()
	@IsUUID()
	stampId?: string;

	@ApiPropertyOptional({
		description:
			"Optional per-record workflow override; omit to use the unit global default",
		type: RequestFormWorkflowOverrideDto,
	})
	@IsOptional()
	@ValidateNested()
	@Type(() => RequestFormWorkflowOverrideDto)
	workflowOverride?: RequestFormWorkflowOverrideDto;

	@ApiPropertyOptional({
		description:
			"Optional per-document routes. Documents not listed keep the global workflow selected for the record.",
		type: [RequestFormDocumentWorkflowOverrideDto],
	})
	@IsOptional()
	@IsArray()
	@ArrayUnique(
		(override: RequestFormDocumentWorkflowOverrideDto) => override.documentId,
	)
	@ValidateNested({ each: true })
	@Type(() => RequestFormDocumentWorkflowOverrideDto)
	documentWorkflowOverrides?: RequestFormDocumentWorkflowOverrideDto[];

	@ApiPropertyOptional({
		description:
			"Letter-with-forms route: position id of the chosen budget filler (overrides workflow default for fill_budget)",
	})
	@IsOptional()
	@IsUUID()
	budgetFillerPositionId?: string;

	@ApiPropertyOptional({
		description:
			"Optional override of attached-form preparer position ids to notify on checker send-back. " +
			"When omitted on letter-with-forms submit, backend resolves owners of linked DMS forms automatically.",
		type: [String],
	})
	@IsOptional()
	@IsArray()
	@IsUUID(undefined, { each: true })
	contributorPositionIds?: string[];

	@ApiPropertyOptional({
		description:
			"Letter-with-forms: position id of the letter preparer who owns resubmit. Defaults to current user position.",
	})
	@IsOptional()
	@IsUUID()
	memoPreparerPositionId?: string;
}

/**
 * Body for PUT/PATCH /request-form-workflows/submit/:id — edit an adjustment
 * request form and send it back into the workflow.
 */
export class UpdateRequestRecordDto {
	@ApiPropertyOptional({
		enum: ERequestFormType,
		description:
			"Defaults to the record's existing requestTypeKey when omitted",
	})
	@IsOptional()
	@IsEnum(ERequestFormType)
	requestTypeKey?: ERequestFormType;

	@ApiPropertyOptional({
		enum: ERequestFormSubmissionMode,
		description:
			"Optional mode change for a request form that supports both submission modes.",
	})
	@IsOptional()
	@IsEnum(ERequestFormSubmissionMode)
	submissionMode?: ERequestFormSubmissionMode;

	@ApiPropertyOptional({
		description: "Updated display subject for attachment-only shells",
	})
	@IsOptional()
	@IsString()
	subject?: string;

	@ApiProperty({ type: [CreateRequestRecordDmsLinkDto] })
	@IsArray()
	@ArrayMinSize(1)
	@ValidateNested({ each: true })
	@Type(() => CreateRequestRecordDmsLinkDto)
	dmsLinks: CreateRequestRecordDmsLinkDto[];

	@ApiPropertyOptional({
		description:
			"Optional per-record workflow override; omit to keep / reload the unit global default",
		type: RequestFormWorkflowOverrideDto,
	})
	@IsOptional()
	@ValidateNested()
	@Type(() => RequestFormWorkflowOverrideDto)
	workflowOverride?: RequestFormWorkflowOverrideDto;

	@ApiPropertyOptional({
		description:
			"Optional per-document routes. Documents not listed keep the global workflow selected for the record.",
		type: [RequestFormDocumentWorkflowOverrideDto],
	})
	@IsOptional()
	@IsArray()
	@ArrayUnique(
		(override: RequestFormDocumentWorkflowOverrideDto) => override.documentId,
	)
	@ValidateNested({ each: true })
	@Type(() => RequestFormDocumentWorkflowOverrideDto)
	documentWorkflowOverrides?: RequestFormDocumentWorkflowOverrideDto[];
}

export class UpdateBundleLinksDto {
	@ApiProperty({ type: [CreateRequestRecordDmsLinkDto] })
	@IsArray()
	@ArrayMinSize(1)
	@ValidateNested({ each: true })
	@Type(() => CreateRequestRecordDmsLinkDto)
	dmsLinks: CreateRequestRecordDmsLinkDto[];

	@ApiPropertyOptional({
		description: "Override the budget filler position on check advance",
	})
	@IsOptional()
	@IsUUID()
	budgetFillerPositionId?: string;

	@ApiPropertyOptional({
		description:
			"Optional override of contributor position ids. When omitted on letter-with-forms, " +
			"backend re-resolves from linked DMS form document owners.",
		type: [String],
	})
	@IsOptional()
	@IsArray()
	@IsUUID(undefined, { each: true })
	contributorPositionIds?: string[];
}

export class FillRequestFormBudgetDocumentDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	documentId: string;

	@ApiProperty({ description: "Budget code for this document" })
	@IsString()
	@IsNotEmpty()
	budgetCode: string;
}

export class FillRequestFormBudgetDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	instanceId: string;

	@ApiPropertyOptional({
		description:
			"Budget code on the payment/request form. Required for legacy single-document calls.",
	})
	@ValidateIf((dto: FillRequestFormBudgetDto) => !dto.documents?.length)
	@IsString()
	@IsNotEmpty()
	budgetCode?: string;

	@ApiPropertyOptional({
		type: [FillRequestFormBudgetDocumentDto],
		description:
			"Grouped document workflow: one budget value for every visible document in the current group.",
	})
	@IsOptional()
	@IsArray()
	@ArrayMinSize(1)
	@ValidateNested({ each: true })
	@Type(() => FillRequestFormBudgetDocumentDto)
	documents?: FillRequestFormBudgetDocumentDto[];

	@ApiPropertyOptional({
		description:
			"Deprecated: the backend always uses the authenticated budget filler's name and signature",
		deprecated: true,
	})
	@IsOptional()
	@IsString()
	budgetAvailabilityCheckedBy?: string;

	@ApiPropertyOptional({
		description: "Primary DMS document to update; defaults to primary link",
	})
	@IsOptional()
	@IsUUID()
	documentId?: string;

	@ApiPropertyOptional({
		description: "When true, also approve/advance the FILL_BUDGET step",
		default: true,
	})
	@IsOptional()
	@IsBoolean()
	advanceStep?: boolean;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	comment?: string;
}

export class SeedDefaultWorkflowDefinitionDto {
	@ApiPropertyOptional({
		enum: ERequestFormType,
		default: ERequestFormType.PAYMENT_SUMMARY,
	})
	@IsOptional()
	@IsEnum(ERequestFormType)
	requestTypeKey?: ERequestFormType;
}

export class ProduceSummaryDto {
	@ApiProperty({
		enum: ERequestFormType,
		description:
			"Deprecated alias field — same as CreateRequestRecordDto.requestTypeKey (e.g. payment_summary)",
	})
	@IsEnum(ERequestFormType)
	summaryRequestTypeKey: ERequestFormType;

	@ApiProperty({
		description:
			"Deprecated alias field — same as CreateRequestRecordDto.recordId (cover letter draft)",
	})
	@IsUUID()
	coverLetterRecordId: string;

	@ApiProperty({
		type: [CreateRequestRecordDmsLinkDto],
		description:
			"Summary form (primary/summary) plus any client forms picked from DMS shared collaborations",
	})
	@IsArray()
	@ArrayMinSize(1)
	@ValidateNested({ each: true })
	@Type(() => CreateRequestRecordDmsLinkDto)
	dmsLinks: CreateRequestRecordDmsLinkDto[];

	@ApiPropertyOptional({
		description:
			"Deprecated — cover letter is not signed at produce-summary / submit. Ignored if sent.",
	})
	@IsOptional()
	@IsUUID()
	signatureId?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsUUID()
	stampId?: string;
}

export class WorkflowStepPositionResponseDto {
	@ApiProperty()
	id: string;

	@ApiProperty({ type: LocaleValidationDto })
	name: LocaleValidationDto;

	@ApiProperty()
	key: string;

	@ApiPropertyOptional()
	positionTypeKey?: string;
}

export class WorkflowStepDefinitionResponseDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	order: number;

	@ApiProperty()
	key: string;

	@ApiProperty({ type: LocaleValidationDto })
	name: LocaleValidationDto;

	@ApiProperty()
	positionId: string;

	@ApiPropertyOptional({ type: WorkflowStepPositionResponseDto })
	position?: WorkflowStepPositionResponseDto;

	@ApiProperty({ enum: ERequestFormStepAction })
	action: ERequestFormStepAction;

	@ApiProperty({
		enum: ERequestFormDocumentAccess,
		default: ERequestFormDocumentAccess.NONE,
	})
	documentAccess: ERequestFormDocumentAccess;

	@ApiProperty({ type: [String], default: [] })
	editableFields: string[];

	@ApiPropertyOptional({ nullable: true })
	mergeKey?: string | null;

	@ApiPropertyOptional({ enum: ERequestFormSignatureSlot })
	signatureSlot?: ERequestFormSignatureSlot | null;

	@ApiPropertyOptional({ type: WorkflowSignConfigDto, nullable: true })
	signConfig?: WorkflowSignConfigDto | null;

	@ApiPropertyOptional({ type: WorkflowWriteConfigDto, nullable: true })
	writeConfig?: WorkflowWriteConfigDto | null;

	@ApiPropertyOptional()
	sendBackTargetStepKey?: string | null;

	@ApiPropertyOptional({
		enum: ERequestFormType,
		nullable: true,
		description:
			"On handoff_to_summary steps: phase-2 type; positionId is the summary producer",
	})
	summaryTargetRequestTypeKey?: ERequestFormType | null;
}

export class WorkflowDefinitionResponseDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	unitId: string;

	@ApiPropertyOptional({ nullable: true })
	recordId?: string | null;

	@ApiPropertyOptional({ nullable: true })
	sourceDefinitionId?: string | null;

	@ApiProperty({ enum: ERequestFormType })
	requestTypeKey: ERequestFormType;

	@ApiProperty({ type: LocaleValidationDto })
	name: LocaleValidationDto;

	@ApiPropertyOptional({ type: LocaleValidationDto })
	description?: LocaleValidationDto;

	@ApiProperty()
	isActive: boolean;

	@ApiProperty({ enum: ERequestFormSubmissionMode })
	submissionMode: ERequestFormSubmissionMode;

	@ApiProperty({ enum: ERequestFormCompletionMode })
	completionMode: ERequestFormCompletionMode;

	@ApiProperty({ enum: ERequestFormBundleMode })
	bundleMode: ERequestFormBundleMode;

	@ApiPropertyOptional({ enum: ERequestFormType, nullable: true })
	summaryTargetRequestTypeKey?: ERequestFormType | null;

	@ApiPropertyOptional({ nullable: true })
	summaryProducerPositionId?: string | null;

	@ApiProperty({ type: [WorkflowStepDefinitionResponseDto] })
	steps: WorkflowStepDefinitionResponseDto[];
}

export class EffectiveWorkflowResponseDto {
	@ApiProperty()
	recordId: string;

	@ApiProperty({ enum: ERequestFormType })
	requestTypeKey: ERequestFormType;

	@ApiProperty({
		description:
			"True when this record has a record-wide or document-specific route override",
	})
	isCustomized: boolean;

	@ApiProperty({
		enum: ["in_progress", "completed", "adjustment", "rejected"],
		description:
			"Aggregate state of the document workflows. completed means every required document route has completed.",
	})
	status: "in_progress" | "completed" | "adjustment" | "rejected";

	@ApiProperty({
		description:
			"True when every required document is complete, or the remaining active document routes are at their final actionable step. The final assignee can complete and dispatch in one action.",
	})
	isReadyForDispatch: boolean;

	@ApiProperty({ type: WorkflowDefinitionResponseDto })
	effectiveDefinition: WorkflowDefinitionResponseDto;

	@ApiPropertyOptional({
		type: WorkflowDefinitionResponseDto,
		nullable: true,
		description: "Unit global template this record was derived from",
	})
	baseDefinition?: WorkflowDefinitionResponseDto | null;

	@ApiPropertyOptional({
		type: "array",
		description:
			"Effective route for each document when the record has independent document workflows.",
	})
	documentWorkflows?: Array<{
		documentId: string;
		workflowDefinitionId: string;
		status: ERequestFormDocumentWorkflowStatus;
		isCustomized: boolean;
		source: "document_override" | "record_override" | "resolved";
		effectiveDefinition: WorkflowDefinitionResponseDto;
	}>;
}

export class FormProcessingAvailableActionDto {
	@ApiProperty({
		enum: [
			"approve",
			"reject",
			"send_back",
			"fill_budget",
			"sign",
			"write",
			"send_to_ro",
		],
	})
	key:
		| "approve"
		| "reject"
		| "send_back"
		| "fill_budget"
		| "sign"
		| "write"
		| "send_to_ro";

	@ApiPropertyOptional({ enum: ERecordWorkflowAction })
	historyAction?: ERecordWorkflowAction;

	@ApiProperty({ enum: ["go-to-next", "fill-budget", "send-to-ro"] })
	api: "go-to-next" | "fill-budget" | "send-to-ro";

	@ApiProperty({
		description: "True for reject / send_back (adjust) — comment required",
	})
	requiresComment: boolean;

	@ApiPropertyOptional({
		enum: ERequestFormStepAction,
		nullable: true,
		description:
			"For approve/fill_budget: the next interactive step action after this advance (e.g. fill_budget after stamp_checked)",
	})
	advancesToStepAction?: ERequestFormStepAction | null;

	@ApiPropertyOptional({ nullable: true })
	sendBackTargetStepKey?: string | null;

	@ApiPropertyOptional({ enum: ERequestFormStepAction, nullable: true })
	sendBackTargetStepAction?: ERequestFormStepAction | null;
}

export class FormProcessingWorkflowActionsDto {
	@ApiProperty({ enum: ERequestFormStepAction })
	currentStepAction: ERequestFormStepAction;

	@ApiProperty()
	currentStepKey: string;

	@ApiPropertyOptional({ enum: ERequestFormSignatureSlot, nullable: true })
	signatureSlot?: ERequestFormSignatureSlot | null;

	@ApiPropertyOptional({ type: WorkflowSignConfigDto, nullable: true })
	signConfig?: WorkflowSignConfigDto | null;

	@ApiPropertyOptional({ type: WorkflowWriteConfigDto, nullable: true })
	writeConfig?: WorkflowWriteConfigDto | null;

	@ApiPropertyOptional({
		enum: ERequestFormStepAction,
		nullable: true,
		description: "Next interactive step if the assignee approves/advances now",
	})
	nextStepAction?: ERequestFormStepAction | null;

	@ApiPropertyOptional({ nullable: true })
	nextStepKey?: string | null;

	@ApiPropertyOptional({
		enum: ERequestFormStepAction,
		isArray: true,
		description:
			"Distinct step actions across documents in a parallel memo group",
	})
	stepActions?: ERequestFormStepAction[];

	@ApiPropertyOptional({
		description:
			"True when grouped documents need different advance actions (e.g. sign vs approve)",
	})
	isMixedDocumentGroup?: boolean;

	@ApiProperty({
		type: [FormProcessingAvailableActionDto],
		description:
			"Buttons for this document at its current step (approve→next, reject, send_back/adjust with comment, etc.)",
	})
	availableActions: FormProcessingAvailableActionDto[];
}

export class FormProcessingDocumentWorkflowActionsDto {
	@ApiProperty()
	documentId: string;

	@ApiProperty()
	documentWorkflowId: string;

	@ApiPropertyOptional({ nullable: true })
	sourceRecordId?: string | null;

	@ApiProperty()
	role: string;

	@ApiProperty({ type: FormProcessingWorkflowActionsDto })
	workflowActions: FormProcessingWorkflowActionsDto;
}

export class FormProcessingListResponseDto {
	@ApiProperty()
	count: number;

	@ApiProperty({
		description:
			"Items shape depends on scope: records (sent/completed) or outgoing instances (to_approve). " +
			"For to_approve and sent, each item includes workflowActions and, for parallel memo groups, " +
			"documentWorkflowActions (per-document sign/approve/fill_budget) plus shared reject/send_back on workflowActions.",
		type: "array",
		items: { type: "object" },
	})
	items: unknown[];

	@ApiPropertyOptional({
		enum: ERequestFormStepAction,
		isArray: true,
		description:
			"All request-form step actions supported by the app (returned for sent/to_approve scopes).",
	})
	possibleStepActions?: ERequestFormStepAction[];

	@ApiPropertyOptional({
		enum: ERequestFormStepAction,
		isArray: true,
		description:
			"Step actions configured on this unit's active attachment-only workflow definitions (returned for sent/to_approve scopes).",
	})
	configuredStepActions?: ERequestFormStepAction[];

	@ApiPropertyOptional({
		enum: ERecordWorkflowAction,
		isArray: true,
		description:
			"Outgoing history actions (returned for scope=completed only).",
	})
	possibleHistoryActions?: ERecordWorkflowAction[];
}
