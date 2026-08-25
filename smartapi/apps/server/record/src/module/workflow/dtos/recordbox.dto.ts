import {
	EIncomingWorkflowStatus,
	EReceiverROStatus,
} from "@/so/utils/enums/statuses/workflow-status.enum";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsArray,
	IsEnum,
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";

export class AssignRecordDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	@IsOptional()
	recordBoxId?: string;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	@IsOptional()
	recordId: string;

	@ApiProperty({ type: [String] })
	@IsArray()
	@IsOptional()
	employeePositionIds?: string[];

	@ApiProperty({ type: [String] })
	@IsArray()
	@IsOptional()
	positionIds?: string[];

	@ApiProperty({ type: String, required: false })
	@IsOptional()
	@IsString()
	comment?: string;
}

export class ReAssignPositionDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	positionId: string;

	@ApiProperty({ type: String, format: "uuid", required: false })
	@IsUUID()
	@IsOptional()
	employeePositionId?: string;
}

export class ReAssignRecordDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	incomingInstanceId?: string;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	recordId: string;

	@ApiProperty({ type: String, required: false })
	@IsOptional()
	@IsString()
	comment?: string;

	@ApiProperty({ type: [ReAssignPositionDto] })
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => ReAssignPositionDto)
	positions: ReAssignPositionDto[];

	@ApiProperty({ type: String, required: false })
	@IsOptional()
	@IsString()
	teeterId?: string;

	@ApiProperty({ type: String, required: false })
	@IsOptional()
	@IsString()
	signatureId?: string;
}

export class AssignCCRecordDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	recordCCId: string;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	recordId: string;

	@ApiProperty({ type: String, required: false })
	@IsOptional()
	@IsString()
	comment?: string;

	@ApiProperty({ type: [ReAssignPositionDto] })
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => ReAssignPositionDto)
	positions: ReAssignPositionDto[];
}

export class AssignBranchRecordDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	@IsOptional()
	recordBoxId?: string;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	recordId: string;

	@ApiProperty({ type: String, required: false })
	@IsOptional()
	@IsString()
	comment?: string;
}

export class AttachSealAndAssignDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	incomingInstanceId: string;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	recordId: string;

	@ApiProperty({ type: String })
	@IsString()
	sealId: string;
}

export class RespondTOIncomingInstanceDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	incomingInstanceId: string;

	@ApiProperty({ type: String })
	@IsEnum(EIncomingWorkflowStatus)
	@IsNotEmpty()
	status: EIncomingWorkflowStatus;

	@ApiProperty({ type: String, required: false })
	@IsOptional()
	@IsString()
	comment?: string;
}

export class RespondToRecordBoxDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	recordBoxId: string;

	@ApiProperty({ enum: EReceiverROStatus })
	@IsEnum(EReceiverROStatus)
	@IsNotEmpty()
	status: EReceiverROStatus;

	@ApiProperty({ type: String, required: false })
	@IsOptional()
	@IsString()
	remark?: string;
}
