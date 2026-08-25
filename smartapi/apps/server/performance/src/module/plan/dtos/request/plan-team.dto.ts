import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsUUID, IsOptional, ValidateNested } from "class-validator";

export class PlanTeamRequestDto {
	@ApiProperty()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;

	@ApiProperty()
	@IsUUID()
	teamLeaderId: string;

	@ApiProperty()
	@IsUUID()
	positionId: string;
}
