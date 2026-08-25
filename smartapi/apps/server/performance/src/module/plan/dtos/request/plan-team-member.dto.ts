import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsUUID, IsOptional, ValidateNested } from "class-validator";

export class PlanTeamMemberRequestDto {
	@ApiProperty()
	@IsUUID()
	planTeamId: string;

	@ApiProperty()
	@IsUUID()
	employeePositionId: string;
}

export class PlanTeamMemberBulkCreateRequestDto {
	@ApiProperty()
	@IsUUID()
	planTeamId: string;

	@ApiProperty({ isArray: true, type: "string", format: "uuid" })
	@IsUUID("all", { each: true })
	employeePositionIds: string[];
}
