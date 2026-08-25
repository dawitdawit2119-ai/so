import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsInt,
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";
import { ENotificationEventKey } from "@/so/utils/enums/notification/notification.enum";
import { SeedNotificationPlaceholderDto } from "./notification-placeholder.dto";
import { SeedNotificationTemplateDto } from "./notification-template.dto";
import { SeedNotificationReceiverFieldDto } from "./notification-receiver-field.dto";
import { SeedNotificationReceiverDto } from "./notification-receiver.dto";

export class SeedNotificationEventDto {
	@ApiProperty({ format: "uuid" })
	@IsOptional()
	@IsUUID()
	id: string;

	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	key: ENotificationEventKey;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ type: SeedNotificationPlaceholderDto, isArray: true })
	@ValidateNested()
	@IsOptional()
	@Type(() => SeedNotificationPlaceholderDto)
	notificationPlaceholders?: SeedNotificationPlaceholderDto[];

	@ApiProperty({ type: SeedNotificationTemplateDto, isArray: true })
	@ValidateNested()
	@IsOptional()
	@Type(() => SeedNotificationTemplateDto)
	notificationTemplates?: SeedNotificationTemplateDto[];

	@ApiProperty({ type: SeedNotificationReceiverFieldDto, isArray: true })
	@ValidateNested()
	@IsOptional()
	@Type(() => SeedNotificationReceiverFieldDto)
	notificationReceiverFields?: SeedNotificationReceiverFieldDto[];

	@ApiProperty({ type: SeedNotificationReceiverDto, isArray: true })
	@ValidateNested()
	@IsOptional()
	@Type(() => SeedNotificationReceiverDto)
	notificationReceivers?: SeedNotificationReceiverDto[];
}

export class CreateNotificationEventDto {
	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	key: ENotificationEventKey;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;
}

export class UpdateNotificationEventDto {
	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	key: ENotificationEventKey;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;
}
