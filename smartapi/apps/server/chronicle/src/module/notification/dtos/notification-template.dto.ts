import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsEnum,
	IsInt,
	IsNotEmpty,
	IsOptional,
	IsUUID,
	ValidateNested,
} from "class-validator";

export class SeedNotificationTemplateDto {
	@ApiProperty({ format: "uuid" })
	@IsOptional()
	@IsUUID()
	id: string;

	@ApiProperty({ format: "uuid" })
	@IsOptional()
	@IsUUID()
	notificationEventId?: string;

	@ApiProperty({ format: "uuid" })
	@IsOptional()
	@IsUUID()
	notificationReceiverId?: string;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	subject: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	body: LocaleValidationDto;

	@ApiProperty({ enum: ENotificationChannel })
	@IsEnum(ENotificationChannel)
	channel: ENotificationChannel;
}

export class CreateNotificationTemplateDto {
	@ApiProperty({ format: "uuid" })
	@IsNotEmpty()
	@IsUUID()
	unitId: string;

	@ApiProperty({ format: "uuid" })
	@IsNotEmpty()
	@IsUUID()
	notificationEventId: string;

	@ApiProperty({ format: "uuid" })
	@IsNotEmpty()
	@IsUUID()
	notificationReceiverId: string;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	subject: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	body: LocaleValidationDto;

	@ApiProperty({ enum: ENotificationChannel })
	@Type(() => LocaleValidationDto)
	channel: LocaleValidationDto;
}

export class UpdateNotificationTemplateDto {
	@ApiProperty({ format: "uuid" })
	@IsNotEmpty()
	@IsUUID()
	unitId: string;

	@ApiProperty({ format: "uuid" })
	@IsNotEmpty()
	@IsUUID()
	notificationEventId: string;

	@ApiProperty({ format: "uuid" })
	@IsNotEmpty()
	@IsUUID()
	notificationReceiverId: string;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	subject: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	body: LocaleValidationDto;

	@ApiProperty({ enum: ENotificationChannel })
	@Type(() => LocaleValidationDto)
	channel: LocaleValidationDto;
}
