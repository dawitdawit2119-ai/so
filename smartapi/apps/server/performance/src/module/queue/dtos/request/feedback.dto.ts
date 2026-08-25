import { ApiProperty } from "@nestjs/swagger";
import {
	IsString,
	IsNotEmpty,
	IsOptional,
	IsUUID,
	IsNumber,
	ValidateNested,
	Min,
	Max,
} from "class-validator";
import { Type } from "class-transformer";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";

export class FeedbackRequestDto {
	@ApiProperty({ description: "Execution ID", type: "string", format: "uuid" })
	@IsUUID()
	executionId: string;

	@ApiProperty({ type: LocaleValidationDto, description: "Localized name" })
	@IsNotEmpty()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty()
	@IsOptional()
	@IsString()
	comment?: string;

	@ApiProperty({ description: "Grade" })
	@IsNumber()
	@Type(() => Number)
	@Min(1)
	@Max(10)
	grade: number;
}
