import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsUUID,
	IsNotEmpty,
	IsString,
	IsDateString,
	ValidateNested,
} from "class-validator";

export class QueueGroupRequestDto {
	@ApiProperty()
	@IsDateString()
	@IsNotEmpty()
	date: Date;

	@ApiProperty({
		description: "Service Category ID",
		type: String,
		format: "uuid",
	})
	@IsUUID()
	@IsNotEmpty()
	serviceId: string;

	@ApiProperty({ type: LocaleValidationDto, description: "Localized name" })
	@IsNotEmpty()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	customerName: LocaleValidationDto;

	@ApiProperty()
	@IsNotEmpty()
	@IsString()
	customerPhone: string;

	@ApiProperty({
		description: "Unit ID",
		type: String,
		format: "uuid",
	})
	@IsNotEmpty()
	@IsString()
	unitId: string;
}
