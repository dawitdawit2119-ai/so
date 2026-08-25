import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { PositionScopeToFetch } from "@/so/utils/enums/iam/position-scope-to-fetch.enum";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsBoolean,
	IsEnum,
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";

export class PositionDto {
	@ApiProperty({ format: "uuid", description: "Unique identifier" })
	@IsUUID()
	@IsOptional()
	id: string;

	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized name of the organization",
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ description: "Unique organization key" })
	@IsString()
	key: string;

	@ApiProperty({
		description: "Foreign key to unit",
		required: false,
	})
	@IsNotEmpty()
	@IsString()
	unitId?: string;

	@ApiProperty({
		description: "Foreign key to organization",
		required: false,
	})
	@IsNotEmpty()
	@IsString()
	organizationId?: string;

	@ApiProperty({
		description: "Foreign key to position",
		required: false,
	})
	@IsOptional()
	@IsUUID()
	parentPositionId?: string;

	@ApiProperty({
		description: "Foreign key to  project",
		required: false,
	})
	@IsOptional()
	@IsUUID()
	projectId?: string;

	@ApiProperty({
		description: "Foreign key to position type",
		required: false,
	})
	@IsOptional()
	@IsUUID()
	positionTypeId?: string;

	rank: number;
}

export class ChangeParentPositionDto {
	@ApiProperty({ format: "uuid", description: "Unique identifier" })
	@IsUUID()
	@IsOptional()
	positionId: string;

	@ApiProperty({ format: "uuid", description: "New parent position ID" })
	@IsUUID()
	@IsOptional()
	newParentId: string | null;
}

export class PositionConfigurationDto {
	@ApiProperty({
		type: "boolean",
		default: false,
		description: "Send SMS notification when record is submitted",
	})
	@IsOptional()
	@IsBoolean()
	smsNotificationWhenRecordSubmitted?: boolean;

	@ApiProperty({
		type: "boolean",
		default: false,
		description: "Send email notification when record is submitted",
	})
	@IsOptional()
	@IsBoolean()
	emailNotificationWhenRecordSubmitted?: boolean;

	@ApiProperty({
		type: "boolean",
		default: true,
		description: "can create record",
	})
	@IsOptional()
	@IsBoolean()
	canReceiveRecord?: boolean;

	@ApiProperty({
		type: "boolean",
		default: false,
		description: "Send inbox notification when record is submitted",
	})
	@IsOptional()
	@IsBoolean()
	inboxNotificationWhenRecordSubmitted?: boolean;

	@ApiProperty({
		type: "boolean",
		default: false,
		description: "Skip workflow if not assigned (localized)",
	})
	@IsOptional()
	@IsBoolean()
	skipWorkflowIfNotAssigned?: boolean;

	@ApiProperty({ type: "string", description: "Position ID" })
	@IsUUID()
	@IsNotEmpty()
	positionId: string;

	@ApiProperty({
		enum: PositionScopeToFetch,
		description: "Position Scope To Fetch",
	})
	@IsNotEmpty()
	@IsOptional()
	@IsEnum(PositionScopeToFetch)
	positionScopeToFetch: PositionScopeToFetch;

	@ApiProperty({ description: "Can Receive Bank Records", required: false })
	@IsOptional()
	@IsBoolean()
	canReceiveBankRecords?: boolean;
}
