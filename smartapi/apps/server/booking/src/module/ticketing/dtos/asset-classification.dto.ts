import { ApiProperty } from "@nestjs/swagger";
import { IsString, ValidateNested } from "class-validator";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { Type } from "class-transformer";

export class CreateAssetClassificationDto {
	@ApiProperty({ description: "Name" })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;
}

export class UpdateAssetClassificationDto {
	@ApiProperty({ description: "Name" })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;
}
