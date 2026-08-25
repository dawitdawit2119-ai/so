import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsString,
	IsOptional,
	IsUUID,
	IsNotEmpty,
	IsArray,
	IsEnum,
	ValidateIf,
	IsNotEmptyObject,
	IsBoolean,
	ValidateNested,
	IsDateString,
} from "class-validator";
import { Transform, Type } from "class-transformer";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { SendToRoDto } from "src/module/workflow/dtos/outgoing-instance.dto";
import { AssignRecordDto } from "src/module/workflow/dtos/recordbox.dto";
import {
	EPReferredLanguage,
	ERecordCC,
	ERecordInitiation,
	ERecordInitiatorRole,
	ERecordReceiverType,
	ERecordType,
} from "@/so/utils/enums/statuses/record-type.enum";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { Record } from "@/so/entities/record/record/record.entity";
import { CreateRecordAttachmentDto } from "./record-attachement.dtp";
import { ERecordWorkflowKind } from "@/so/utils/enums/statuses/request-form.enum";

export class RecordCCDto {
	@ApiProperty({ type: String, format: "uuid", required: false })
	@IsOptional()
	@IsUUID("4")
	positionId?: string;

	@ApiProperty({ type: String, format: "uuid", required: false })
	@IsUUID("4")
	@IsOptional()
	employeePositionId?: string;

	@ApiProperty({ type: String, format: "uuid", required: false })
	@IsNotEmpty()
	@IsUUID("4")
	unitId: string;

	@ApiProperty({ enum: ERecordCC })
	@IsEnum(ERecordCC)
	type: ERecordCC;

	@ApiProperty({ type: "boolean" })
	@IsBoolean()
	@IsOptional()
	isForYourReference?: boolean;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	prefix?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	suffix?: string;
}

export class RecordDto {
	@ApiProperty({ type: MinioFileOptions })
	@IsOptional()
	@Type(() => MinioFileOptions)
	fileInfo: MinioFileOptions;

	@ApiProperty()
	@IsString()
	referenceNumber: string;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	initiatorId: string;

	@ApiProperty()
	@IsString()
	recordType: ERecordType;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	@IsOptional()
	statusId?: string;
}

export class RecordReceiverDto {
	@ApiProperty()
	@IsUUID("4")
	@IsOptional()
	@ValidateIf((o) => o.type === ERecordReceiverType.UNIT)
	unitId?: string;

	@ApiProperty()
	@IsString()
	@IsOptional()
	@ValidateIf((o) => o.type === ERecordReceiverType.NON_SMART)
	name?: string;

	@ApiProperty()
	@IsEnum(ERecordReceiverType)
	type: ERecordReceiverType;
}

export class RecordReceiversDto {
	@ApiProperty()
	@IsString()
	@IsOptional()
	prefix: string;

	@ApiProperty()
	@IsString()
	@IsOptional()
	suffix: string;

	@ApiProperty({ type: [RecordReceiverDto] })
	@IsArray()
	@IsOptional()
	@Type(() => RecordReceiverDto)
	receivers: RecordReceiverDto[];
}

export class CreateRecordDto {
	@ApiPropertyOptional({
		enum: ERecordWorkflowKind,
		description:
			"Workflow family for this draft. Use request_form only when the draft will be submitted through /request-form-workflows/submit.",
	})
	@IsOptional()
	@IsEnum(ERecordWorkflowKind)
	workflowKind?: ERecordWorkflowKind;

	@ApiProperty()
	@IsEnum(ERecordType)
	recordType: ERecordType;

	@ApiProperty()
	@IsEnum(ERecordInitiation)
	initiationType: ERecordInitiation;

	@ApiProperty({ type: Boolean, required: false, default: false })
	@IsBoolean()
	@IsOptional()
	skipOneLevel?: boolean;

	@ApiProperty({ type: Boolean, required: false, default: false })
	@IsBoolean()
	@IsOptional()
	isForAll?: boolean;

	@ApiProperty()
	@IsString()
	subject: string;

	@ApiProperty()
	@IsString()
	@IsOptional()
	referenceNumber?: string;

	@ApiProperty({ enum: EPReferredLanguage })
	@IsEnum(EPReferredLanguage)
	preferredLanguage: EPReferredLanguage;

	@ApiProperty()
	@IsString()
	body: string;

	@ApiProperty({ type: [RecordCCDto] })
	@IsArray()
	@IsOptional()
	@Type(() => RecordCCDto)
	cc: RecordCCDto[];

	@ApiProperty({
		type: [String],
		required: false,
		description:
			"IAM position type ids or keys — all current approved employees with these types are added to CC",
	})
	@IsArray()
	@IsOptional()
	@IsString({ each: true })
	@IsNotEmpty({ each: true })
	ccPositionTypeIds?: string[];

	@ApiProperty()
	@ValidateIf(
		(o) =>
			o.recordType === ERecordType.EXTERNAL ||
			o.recordType === ERecordType.BRANCH,
	)
	@IsArray()
	@IsUUID("4", { each: true })
	@IsNotEmpty({ each: true })
	@ValidateIf(
		(o) =>
			o.recordType === ERecordType.INTERNAL ||
			o.recordType === ERecordType.INTERNAL_MEMO,
	)
	receivingUnitIds: string[];

	@ApiProperty()
	@IsOptional()
	@IsArray()
	@IsUUID("4", { each: true })
	recordTagIds: string[];

	@ApiProperty()
	@ValidateIf(
		(o) =>
			o.recordType === ERecordType.INTERNAL ||
			o.recordType === ERecordType.INTERNAL_MEMO,
	)
	@IsArray()
	@IsNotEmpty({ each: true })
	@IsUUID("4", { each: true })
	toPositions: string[];

	@ApiProperty()
	@ValidateIf(
		(o) =>
			o.recordType === ERecordType.INTERNAL ||
			o.recordType === ERecordType.INTERNAL_MEMO,
	)
	@IsArray()
	@IsNotEmpty({ each: true })
	@IsUUID("4", { each: true })
	toEmployees: string[];

	@ApiProperty()
	@ValidateIf((o) => o.initiationType === ERecordInitiation.TEAM)
	@IsNotEmpty()
	@IsArray()
	@IsUUID("4", { each: true })
	collaborators: string[];

	@ApiProperty({ type: [RecordReceiversDto] })
	@IsArray()
	@IsOptional()
	@Type(() => RecordReceiversDto)
	receiverList: RecordReceiversDto[];

	@ApiProperty({ type: [RecordReceiversDto] })
	@IsArray()
	@IsOptional()
	@Type(() => RecordReceiversDto)
	ccList: RecordReceiversDto[];

	@ApiProperty({ type: [RecordReceiversDto] })
	@IsArray()
	@IsOptional()
	@Type(() => RecordReceiversDto)
	forYourReferenceList?: RecordReceiversDto[];

	@ApiProperty({ default: false })
	@ValidateIf((o) => o.initiationType === ERecordInitiation.TEAM)
	@IsOptional()
	@Transform(({ value }) =>
		value === undefined || value === null || value === ""
			? false
			: Boolean(value),
	)
	isWithTeamSignature: boolean;

	@ApiProperty()
	@IsOptional()
	@IsUUID("4")
	inReplyToId: string;

	@ApiProperty()
	@IsOptional()
	@IsUUID("4")
	inReplyToIncomingInstanceId: string;

	@ApiProperty()
	@IsOptional()
	@IsUUID("4")
	headerId: string;

	@ApiProperty()
	@IsOptional()
	@IsUUID("4")
	footerId: string;

	@ApiProperty()
	@IsString()
	sincerelyText: string;

	@ApiProperty()
	@IsString()
	@IsOptional()
	suffix: string;

	@ApiProperty()
	@IsString()
	@IsOptional()
	prefix: string;

	@ApiProperty()
	@IsString()
	@IsOptional()
	suffixCC: string;

	@ApiProperty()
	@IsString()
	@IsOptional()
	prefixCC: string;

	@ApiProperty()
	@IsOptional()
	@IsUUID("4")
	recordTemplateId?: string;

	userId: string;
	isDelegation: boolean;
	unitId: string;

	@ApiProperty({ description: "Letter Name" })
	@IsOptional()
	@IsString()
	letterName?: string;

	@ApiProperty({ enum: ERecordInitiatorRole })
	@IsEnum(ERecordInitiatorRole)
	initiatedAs?: ERecordInitiatorRole;

	@ApiProperty({ type: [CreateRecordAttachmentDto] })
	@IsArray()
	@IsOptional()
	@Type(() => CreateRecordAttachmentDto)
	attachments?: CreateRecordAttachmentDto[];
}

export class UploadNonSmartOfficeRecordDto {
	id: string;
	createdAt: Date;
	amharicCreatedAt: string;

	@ApiProperty({ type: MinioFileOptions })
	@Type(() => MinioFileOptions)
	@IsNotEmptyObject()
	@IsOptional()
	fileInfo?: MinioFileOptions;

	@ApiProperty()
	@IsString()
	subject: string;

	@ApiProperty({ type: [String], description: "Receiver positions (UUIDs)" })
	@IsArray()
	@IsUUID("4", { each: true })
	receiverPositions: string[];

	@ApiProperty({
		type: [String],
		description: "Receiver employee positions (UUIDs)",
	})
	@IsArray()
	@IsUUID("4", { each: true })
	receiverEmployeePositions: string[];

	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	letterNumber: string;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	organizationName: LocaleValidationDto;

	@ApiProperty()
	@IsString()
	deliveredBy: string;

	@ApiProperty({ enum: EPReferredLanguage })
	@IsEnum(EPReferredLanguage)
	preferredLanguage: EPReferredLanguage;

	@ApiProperty({ description: "Letter Name" })
	@IsOptional()
	@IsString()
	letterName?: string;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	@IsOptional()
	recordPrefixId?: string;

	@ApiProperty({ type: [CreateRecordAttachmentDto] })
	@IsArray()
	@IsOptional()
	@Type(() => CreateRecordAttachmentDto)
	attachments?: CreateRecordAttachmentDto[];
}

export class UploadSelfNonSmartOfficeRecordDto {
	id: string;
	createdAt: Date;
	amharicCreatedAt: string;

	@ApiProperty({ type: MinioFileOptions })
	@Type(() => MinioFileOptions)
	@IsNotEmptyObject()
	fileInfo: MinioFileOptions;

	@ApiProperty()
	@IsString()
	subject: string;

	@ApiProperty()
	@IsArray()
	@IsUUID("4", { each: true })
	@IsNotEmpty()
	unitIds: string[];

	@ApiProperty()
	@IsString()
	letterNumber: string;

	@ApiProperty({ enum: EPReferredLanguage })
	@IsEnum(EPReferredLanguage)
	preferredLanguage: EPReferredLanguage;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	@IsOptional()
	recordPrefixId?: string;

	@ApiProperty({ description: "Letter Name" })
	@IsOptional()
	@IsString()
	letterName?: string;
}

export class UploadRRecordStatusDto {
	@ApiProperty({
		description: "A valid UUID",
	})
	@IsUUID()
	@IsNotEmpty()
	recordId: string;

	@ApiProperty({
		description: "Indicates if the file was uploaded successfully",
	})
	@IsNotEmpty()
	@IsBoolean()
	uploadedSuccessfully: boolean;
}

export class SubmitTeamRecordDto {
	@ApiProperty({ type: String, format: "uuid", required: false })
	@IsUUID()
	@IsOptional()
	signatureId?: string;

	@ApiProperty({ type: String, format: "uuid", required: false })
	@IsUUID()
	@IsOptional()
	stampId?: string;

	@ApiProperty({ type: String, format: "uuid", required: false })
	@IsUUID()
	@IsOptional()
	forwardToPositionId?: string;
}

export class SecureRecordDto {
	@ApiProperty()
	@IsNotEmpty()
	@IsBoolean()
	isSecured?: boolean;
}
export class UrgentRecordDto {
	@ApiProperty()
	@IsNotEmpty()
	@IsBoolean()
	isUrgent?: boolean;
}

export class LockedRecordDto {
	@ApiProperty()
	@IsNotEmpty()
	@IsBoolean()
	isLocked?: boolean;
}

export class BulkRegeneratePdfDto {
	@ApiProperty({ type: [String], description: "Array of record IDs" })
	@IsString({ each: true })
	@IsUUID("4", { each: true })
	@IsNotEmpty({ each: true })
	ids!: string[];
}

export class CreateAndSubmitRecordDto {
	@ApiProperty({ type: CreateRecordDto })
	@ValidateNested()
	@Type(() => CreateRecordDto)
	@IsNotEmptyObject()
	createDto: CreateRecordDto;

	@ApiProperty({ type: SubmitTeamRecordDto })
	@ValidateNested()
	@Type(() => SubmitTeamRecordDto)
	@IsOptional()
	submitDto: SubmitTeamRecordDto;
}

export class CreateAndSendToRoRecordDto {
	@ApiProperty({ type: CreateRecordDto })
	@ValidateNested()
	@Type(() => CreateRecordDto)
	@IsNotEmptyObject()
	createDto: CreateRecordDto;

	@ApiProperty({ type: SendToRoDto })
	@ValidateNested()
	@Type(() => SendToRoDto)
	@IsNotEmptyObject()
	submitDto: SendToRoDto;
}

export class UpdateAndSubmitRecordDto {
	@ApiProperty({ type: CreateRecordDto })
	@ValidateNested()
	@Type(() => CreateRecordDto)
	@IsNotEmptyObject()
	updateDto: CreateRecordDto;

	@ApiProperty({ type: SubmitTeamRecordDto })
	@ValidateNested()
	@Type(() => SubmitTeamRecordDto)
	@IsOptional()
	submitDto: SubmitTeamRecordDto;
}

export class UpdateAndSendToRoRecordDto {
	@ApiProperty({ type: CreateRecordDto })
	@ValidateNested()
	@Type(() => CreateRecordDto)
	@IsNotEmptyObject()
	updateDto: CreateRecordDto;

	@ApiProperty({ type: SendToRoDto })
	@ValidateNested()
	@Type(() => SendToRoDto)
	@IsNotEmptyObject()
	submitDto: SendToRoDto;
}

export class CreateAndDirectDispatchDto {
	@ApiProperty({ type: CreateRecordDto })
	@ValidateNested()
	@Type(() => CreateRecordDto)
	@IsNotEmptyObject()
	createDto: CreateRecordDto;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	signatureId: string;
}

export class UpdateAndDirectDispatchDto {
	@ApiProperty({ type: CreateRecordDto })
	@ValidateNested()
	@Type(() => CreateRecordDto)
	@IsNotEmptyObject()
	updateDto: CreateRecordDto;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	signatureId: string;
}

export class AddNonSmartAndAssignDto {
	@ApiProperty({ type: UploadNonSmartOfficeRecordDto })
	@ValidateNested()
	@Type(() => UploadNonSmartOfficeRecordDto)
	@IsNotEmptyObject()
	uploadDto: UploadNonSmartOfficeRecordDto;

	@ApiProperty({ type: AssignRecordDto })
	@ValidateNested()
	@Type(() => AssignRecordDto)
	@IsNotEmptyObject()
	assignDto: Omit<AssignRecordDto, "recordId">;
}

export class UpdateNonSmartAndAssignDto {
	@ApiProperty({ type: UploadNonSmartOfficeRecordDto })
	@ValidateNested()
	@Type(() => UploadNonSmartOfficeRecordDto)
	@IsNotEmptyObject()
	uploadDto: UploadNonSmartOfficeRecordDto;

	@ApiProperty({ type: AssignRecordDto })
	@ValidateNested()
	@Type(() => AssignRecordDto)
	@IsNotEmptyObject()
	assignDto: Omit<AssignRecordDto, "recordId">;
}
