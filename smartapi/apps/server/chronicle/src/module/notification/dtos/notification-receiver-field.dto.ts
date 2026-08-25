import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";
import { SeedNotificationReceiverDto } from "./notification-receiver.dto";

export class SeedNotificationReceiverFieldDto {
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
	key: string;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ type: SeedNotificationReceiverDto, isArray: true })
	@ValidateNested()
	@Type(() => SeedNotificationReceiverDto)
	notificationReceivers?: SeedNotificationReceiverDto[];
}

export class CreateNotificationReceiverFieldDto {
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

export class UpdateNotificationReceiverFieldDto {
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
