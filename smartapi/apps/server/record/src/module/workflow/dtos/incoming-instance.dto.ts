import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";
import { EIncomingWorkflowStatus } from "@/so/utils/enums/statuses/workflow-status.enum";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
	IsUUID,
	IsNotEmpty,
	IsString,
	IsOptional,
	IsEnum,
	IsBoolean,
} from "class-validator";

export class GetIncomingParamDto {
	@ApiProperty()
	@IsOptional()
	@IsEnum(ERecordType, { each: true })
	@Transform(({ value }) => (typeof value === "string" ? [value] : value), {
		toClassOnly: true,
	})
	recordType: ERecordType[];

	@ApiProperty()
	@IsOptional()
	@IsEnum(EIncomingWorkflowStatus)
	status?: EIncomingWorkflowStatus;

	@ApiPropertyOptional()
	@IsOptional()
	@IsBoolean()
	hasSeen?: boolean;
}
