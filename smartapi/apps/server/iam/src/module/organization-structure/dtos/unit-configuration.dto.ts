import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { EEscalationNotificationType } from "@/so/utils/enums/iam/escalation-notification-type.enum";
import { PositionScopeToFetch } from "@/so/utils/enums/iam/position-scope-to-fetch.enum";
import { ERecordSenderInformationScope } from "@/so/utils/enums/iam/record-sender-information-scope.enum";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	ArrayNotEmpty,
	IsArray,
	IsBoolean,
	IsEnum,
	IsNotEmpty,
	IsNumber,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";
import { ERecordSequenceType } from "@/so/utils/enums/statuses/record-type.enum";

export class UnitConfigurationDto {
	@ApiProperty({
		description: "Is multiple delegation allowed",
		required: false,
	})
	@IsOptional()
	isMultipleDelegationAllowed?: boolean;

	@ApiProperty({
		description: "Internal suffix",
		type: LocaleValidationDto,
		required: false,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	internalSuffix?: LocaleValidationDto;

	@ApiProperty({
		description: "Internal prefix",
		type: LocaleValidationDto,
		required: false,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	internalPrefix?: LocaleValidationDto;

	@ApiProperty({
		description: "Internal suffix CC",
		type: LocaleValidationDto,
		required: false,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	internalSuffixCC?: LocaleValidationDto;

	@ApiProperty({
		description: "Internal prefix CC",
		type: LocaleValidationDto,
		required: false,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	internalPrefixCC?: LocaleValidationDto;

	@ApiProperty({
		description: "Reference number prefix",
		type: LocaleValidationDto,
		required: false,
	})
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	referenceNumberPrefix?: LocaleValidationDto;

	@ApiProperty({
		description: "Reference number for external prefix",
		required: false,
	})
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	externalReferenceNumberPrefix?: LocaleValidationDto;

	@ApiProperty({
		description:
			"When true, reference number format is PREFIX/COUNT/YEAR; when false, PREFIX/YEAR/COUNT",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	referenceNumberCountFirst?: boolean;

	@ApiProperty({ description: "Escalation hour", required: false })
	@IsOptional()
	@Type(() => Number)
	@IsNumber()
	escalationHour?: number;

	@ApiProperty({
		description: "Urgent letter escalation hour",
		required: false,
	})
	@IsOptional()
	@Type(() => Number)
	@IsNumber()
	urgentLetterEscalationHour?: number;

	@ApiProperty({
		description: "On-review letter escalation hour",
		required: false,
	})
	@IsOptional()
	@Type(() => Number)
	@IsNumber()
	onReviewLetterEscalationHour?: number;

	@ApiProperty({
		description: "Urgent on-review letter escalation hour",
		required: false,
	})
	@IsOptional()
	@Type(() => Number)
	@IsNumber()
	urgentOnReviewLetterEscalationHour?: number;

	@ApiProperty({
		enum: EEscalationNotificationType,
		description:
			"Escalation action when threshold is exceeded: jump to parent step, notify current approver, or notify parent approver",
		required: false,
	})
	@IsOptional()
	@IsEnum(EEscalationNotificationType)
	escalationNotificationType?: EEscalationNotificationType;

	@ApiProperty({
		enum: ENotificationChannel,
		description: "Notification channel used for escalation reminders",
		required: false,
	})
	@IsOptional()
	@IsEnum(ENotificationChannel)
	escalationNotificationChannel?: ENotificationChannel;

	@ApiProperty({
		description: "Reference number for internal memo prefix",
		required: false,
	})
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	internalMemoReferenceNumberPrefix?: LocaleValidationDto;

	@ApiProperty({
		description: "Can create direct record",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	canCreateDirectRecord?: boolean;

	@ApiProperty({
		description:
			"When true, sending is allowed unless a matching rule exists. When false, sending is denied unless a matching rule exists.",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	recordSendingRulesAllowByDefault?: boolean;

	@ApiProperty({ description: "Reference number prefix", required: false })
	@IsNotEmpty()
	@IsString()
	unitId?: string;

	@ApiProperty({
		enum: PositionScopeToFetch,
		description: "Position Scope To Fetch",
	})
	@IsNotEmpty()
	@IsOptional()
	@IsEnum(PositionScopeToFetch)
	positionScopeToFetch: PositionScopeToFetch;

	@ApiProperty({
		description: "Forward With Teeter Signature",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	forwardWithTeeterSignature: boolean;

	@ApiProperty({
		description: "Attach Signature On Attachment",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	attachSignatureOnAttachment: boolean;

	@ApiProperty({
		description: "Should Collaborator Always Sign",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	shouldCollaboratorAlwaysSign?: boolean;

	@ApiProperty({
		description: "Wait All Collaborator Before Action",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	waitAllCollaboratorsBeforeAction?: boolean;

	@ApiProperty({
		description: "Should Direct Record Have Header And Footer",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	shouldDirectRecordHaveHeaderAndFooter: boolean;

	@ApiProperty({
		description: "Internal Memo Has Reference Number",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	internalMemoHasReferenceNumber?: boolean;

	@ApiProperty({
		description: "Should Include For Your Reference In CC",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	shouldIncludeForYourReferenceInCC?: boolean;

	@ApiProperty({
		description: "Can RO Return",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	canROReturn?: boolean;

	@ApiProperty({
		description: "Can Record Be Edited By Collaborators",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	canRecordBeEditedByCollaborators?: boolean;

	@ApiProperty({
		description: "Can Record Have Collaborators Name",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	canRecordHaveCollaboratorsName?: boolean;

	@ApiProperty({
		description: "Can Record Be Edited On Workflow",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	canRecordBeEditedOnWorkflow?: boolean;

	@ApiProperty({
		description: "Can Record Be Edited On Workflow",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	canInternalMemoRequirePositionBasedReferenceNumber: boolean;

	@ApiProperty({
		description: "Can Collaboration Be Created For All",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	canCollaborationBeCreatedForAll?: boolean;

	@ApiProperty({
		description: "Has Position Based Records",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	canPositionBasedRecordsBeCreated?: boolean;

	@ApiProperty({
		description: "Can Position Based Reference Be Used For All Types",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	canPositionBasedReferenceBeUsedForAllTypes?: boolean;

	@ApiProperty({
		description: "Can Record Date Have Time",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	canRecordDateHaveTime?: boolean;

	@ApiProperty({
		description:
			"When true, incoming workflow assignments may be handled as separate items for this unit.",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	canIncomingAssignmentsBeSeparated?: boolean;

	@ApiProperty({
		description:
			"When true, record PDF date/ref labels use preferred language only. When false, Amharic and English labels stack (Amharic with value above, English label below).",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	canRecordDateLabelHasLocalization?: boolean;

	@ApiProperty({
		description: "Can Assign Custom Reference Number",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	canAssignCustomReferenceNumber?: boolean;

	@ApiProperty({
		description: "Can Internal Memos Have Sender Information",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	canInternalMemosHaveSenderInformation?: boolean;

	@ApiProperty({
		description: "Record Sender Information Scope",
		enum: ERecordSenderInformationScope,
		required: false,
	})
	@IsOptional()
	@IsEnum(ERecordSenderInformationScope)
	recordSenderInformationScope?: ERecordSenderInformationScope;

	@ApiProperty({
		description:
			"Allow skip-one-level for positions in this unit when org structure allows it",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	canUserSkipLevel?: boolean;

	@ApiProperty({
		description: "Can User Add External For Your Reference",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	canUserAddExternalForYourReference?: boolean;

	@ApiProperty({
		description: "Can Have Tag Based Reference Number",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	canHaveTagBasedReferenceNumber?: boolean;

	@ApiProperty({
		description: "Can Create Bank Related Records",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	canCreateBankRelatedRecords?: boolean;

	@ApiProperty({
		description: "Can Send To Branch",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	canSendToBranch?: boolean;

	@ApiProperty({ description: "Is HR approval required", required: false })
	@IsOptional()
	@IsBoolean()
	isHrApprovalRequired?: boolean;

	@ApiProperty({
		description: "Is approval required for position change",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	isApprovalRequiredForPositionChange?: boolean;

	@ApiProperty({ description: "Can receive complaint", required: false })
	@IsOptional()
	@IsBoolean()
	canReceiveComplaint?: boolean;
	@ApiProperty({
		description:
			"Enable request-form workflow (custom step definitions instead of parent-position hops)",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	canUseRequestFormWorkflow?: boolean;

	@ApiProperty({
		description: "Allow the receivers list to have multiple columns",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	canReceiversListHaveMultipleColumn?: boolean;

	@ApiProperty({
		description:
			"When true, incoming records are always sorted by updated date; when false, the orderBy query parameter is used.",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	sortIncomingRecordsWithUpdateOrder?: boolean;

	@ApiProperty({
		description: "Default language used when creating records for this unit",
		required: false,
	})
	@IsOptional()
	@IsString()
	defaultRecordLanguage?: string;
}

export class AddReferenceNumberDto {
	@ApiProperty({ description: "Reference number prefix" })
	@IsString()
	@IsNotEmpty()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	referenceNumberPrefix: LocaleValidationDto;
}

export class AddExternalReferenceNumberDto {
	@ApiProperty({
		description: "Reference number for external prefix",
		required: false,
	})
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	externalReferenceNumberPrefix?: LocaleValidationDto;
}

export class AddInternalMemoReferenceNumberDto {
	@ApiProperty({
		description: "Reference number for internal mmo prefix",
		required: false,
	})
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	internalMemoReferenceNumberPrefix?: LocaleValidationDto;
}

export class AddReferenceNumberPrefixDto {
	@ApiProperty({
		description: "Reference number prefix",
		required: false,
	})
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	referenceNumberPrefix?: LocaleValidationDto;

	@ApiProperty({
		description: "Reference number for external prefix",
		required: false,
	})
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	externalReferenceNumberPrefix?: LocaleValidationDto;

	@ApiProperty({
		description: "Reference number for internal mmo prefix",
		required: false,
	})
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	internalMemoReferenceNumberPrefix?: LocaleValidationDto;

	unitId?: string;
}

export class DeleteReferenceNumberDto {
	@ApiProperty({
		description: "Reference number sequence types to delete",
		enum: ERecordSequenceType,
		isArray: true,
	})
	@IsArray()
	@ArrayNotEmpty()
	@IsEnum(ERecordSequenceType, { each: true })
	recordSequenceTypes: ERecordSequenceType[];
}
