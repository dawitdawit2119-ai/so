import { ESignStatus } from "@/so/utils/enums/statuses/sign-status.enum";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsString,
	IsUUID,
	IsEnum,
	IsDate,
	IsOptional,
	IsNotEmpty,
	ValidateIf,
	IsNotEmptyObject,
	ValidateNested,
} from "class-validator";
import { SendToRoDto } from "src/module/workflow/dtos/outgoing-instance.dto";
import { RecordQueryParamsDto } from "./record-query.dto";
import { CreateRecordDto } from "./record.dto";

export class RecordCollaboratorDto {
	@ApiProperty({ type: String, format: "uuid", required: false })
	@IsUUID()
	id?: string;

	@ApiProperty({ enum: ESignStatus })
	@IsEnum(ESignStatus)
	signStatus: ESignStatus;

	@ApiProperty({ type: String, format: "date-time", required: false })
	@IsDate()
	@IsOptional()
	signedAt?: Date;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	recordId: string;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	employeeId: string;
}

export class SignRecordDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	collabId: string;

	@ApiProperty({ enum: ESignStatus })
	@IsEnum(ESignStatus)
	@IsNotEmpty()
	signStatus: ESignStatus;

	@ApiProperty({ type: String, required: false })
	@IsString()
	@IsOptional()
	comment?: string;

	@ApiProperty({ type: String, format: "uuid", required: false })
	// @ValidateIf((o) => o.signStatus === ESignStatus.SIGNED)
	@IsUUID()
	@IsOptional()
	signatureId?: string;
}

export class UpdateAndSignCollaborationDto {
	@ApiProperty({ type: CreateRecordDto })
	@ValidateNested()
	@Type(() => CreateRecordDto)
	@IsNotEmptyObject()
	updateDto: CreateRecordDto;

	@ApiProperty({ type: String, format: "uuid", required: false })
	@IsUUID()
	@IsOptional()
	signatureId?: string;

	@ApiProperty({ type: String, required: false })
	@IsString()
	@IsOptional()
	comment?: string;
}

export class RecordCollaboratorQueryParamsDto extends RecordQueryParamsDto {
	@ApiProperty({ enum: ESignStatus, required: false })
	@IsEnum(ESignStatus)
	@IsOptional()
	signStatus: ESignStatus;
}

export class ForceDispatchDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	recordId: string;
}

export class ForceSendToRoDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	recordId: string;

	@ApiProperty({ type: SendToRoDto })
	@ValidateNested()
	@Type(() => SendToRoDto)
	@IsNotEmptyObject()
	submitDto: SendToRoDto;
}
