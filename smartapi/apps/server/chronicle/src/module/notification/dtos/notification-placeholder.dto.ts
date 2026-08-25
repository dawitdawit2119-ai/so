import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsInt,
	IsNotEmpty,
	IsObject,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";

export class SeedNotificationPlaceholderDto {
	@ApiProperty({ format: "uuid" })
	@IsOptional()
	@IsUUID()
	id: string;

	@ApiProperty({ format: "uuid" })
	@IsOptional()
	@IsUUID()
	notificationEventId?: string;

	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	key: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;
}

export class CreateNotificationPlaceholderDto {
	@ApiProperty()
	@IsUUID()
	@IsNotEmpty()
	notificationEventId: string;

	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	key: string;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;
}

export class UpdateNotificationPlaceholderDto {
	@ApiProperty()
	@IsUUID()
	@IsNotEmpty()
	notificationEventId: string;

	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	key: string;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;
}
