import { OutgoingInstance } from "@/so/entities/record/workflow/outgoing-instance.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ERecordInitiation } from "@/so/utils/enums/statuses/record-type.enum";
import { ERecordWorkflowAction } from "@/so/utils/types/iam/record.type";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Expose, Transform, Type } from "class-transformer";
import {
	IsBoolean,
	IsArray,
	IsEnum,
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
	ValidateIf,
	ValidateNested,
} from "class-validator";

export class RequestFormDocumentCommentDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	documentId: string;

	@ApiProperty({ description: "Per-document review comment or reason" })
	@IsString()
	comment: string;
}

export class RequestFormWriteValueDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	documentId: string;

	@ApiProperty({ description: "Plain-text value for the active write step" })
	@IsString()
	value: string;
}

export class OutgoingInstanceDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	id: string;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	recordId: string;
}

export class InstanceActionDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	instanceId: string;

	@ApiProperty({ enum: ERecordWorkflowAction })
	@IsEnum(ERecordWorkflowAction)
	@IsNotEmpty()
	action: ERecordWorkflowAction;

	@ApiProperty({ type: String, required: false })
	@IsString()
	@IsOptional()
	comment?: string;

	@ApiProperty({ type: String, required: false })
	@IsUUID()
	@IsOptional()
	goBackTo?: string;

	@ApiPropertyOptional({
		description:
			"Memo bundle: override budget filler position id when advancing from a check step",
	})
	@IsUUID()
	@IsOptional()
	budgetFillerPositionId?: string;

	@ApiPropertyOptional({ type: [RequestFormWriteValueDto] })
	@IsOptional()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => RequestFormWriteValueDto)
	writeValues?: RequestFormWriteValueDto[];

	@ApiPropertyOptional({ type: [RequestFormDocumentCommentDto] })
	@IsOptional()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => RequestFormDocumentCommentDto)
	documentComments?: RequestFormDocumentCommentDto[];
}

export class SendToRoDto {
	@ApiProperty({ type: String, format: "uuid", required: false })
	@IsUUID()
	@IsNotEmpty()
	signatureId?: string;

	@ApiProperty({ type: String, format: "uuid", required: false })
	@IsUUID()
	@IsOptional()
	recordPrefixId?: string;

	@ApiProperty({ type: String, format: "uuid", required: false })
	@IsUUID()
	@IsNotEmpty()
	stampId?: string;

	@ApiProperty({ default: false })
	@IsBoolean()
	@IsOptional()
	isWithTeamSignature?: boolean;

	@ApiProperty({ type: String, required: false })
	@IsString()
	@IsOptional()
	comment?: string;
}

export class SendBackActionDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	recordId: string;

	@ApiProperty({ type: String, required: false })
	@IsEnum(ERecordWorkflowAction)
	action?: ERecordWorkflowAction;

	@ApiProperty({ type: String, required: false })
	@IsString()
	@IsOptional()
	comment?: string;
}

export class DispatchRecordDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	recordId: string;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	sealId: string;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	@IsOptional()
	recordPrefixId?: string;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	@IsOptional()
	attachmentSealId?: string;
}

export class DirectDispatchRecordDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	recordId: string;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	signatureId: string;
}

export class ConfirmFinancialRecordDto extends InstanceActionDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	signatureId: string;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	stampId: string;
}
