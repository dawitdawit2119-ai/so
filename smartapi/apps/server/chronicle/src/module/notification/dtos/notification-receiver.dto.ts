import { ENotificationReceiverType } from "@/so/entities/notification/notification-receiver.entity";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsBoolean,
	IsEnum,
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";
import { SeedNotificationTemplateDto } from "./notification-template.dto";
import { NotificationReceiverField } from "@/so/entities/notification/notification-receiver-field.entity";
import { SeedNotificationReceiverFieldDto } from "./notification-receiver-field.dto";

export class SeedNotificationReceiverDto {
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
	notificationReceiverFieldId?: string;

	@ApiProperty({ format: "uuid" })
	@IsOptional()
	@IsUUID()
	positionTypeId?: string;

	@ApiProperty()
	@IsOptional()
	@IsBoolean()
	sendEmail: boolean;

	@ApiProperty()
	@IsOptional()
	@IsBoolean()
	sendSms: boolean;

	@ApiProperty()
	@IsOptional()
	@IsBoolean()
	sendInApp: boolean;

	@ApiProperty()
	@IsOptional()
	@IsString()
	unitIdKey?: string;

	@ApiProperty({ enum: ENotificationReceiverType })
	@IsEnum(ENotificationReceiverType)
	type: ENotificationReceiverType;

	@ApiProperty({ type: SeedNotificationTemplateDto })
	@ValidateNested()
	@IsOptional()
	@Type(() => SeedNotificationTemplateDto)
	notificationTemplates?: SeedNotificationTemplateDto[];

	@ApiProperty({ type: SeedNotificationReceiverFieldDto })
	@ValidateNested()
	@IsOptional()
	@Type(() => SeedNotificationReceiverFieldDto)
	notificationReceiverField?: SeedNotificationReceiverFieldDto;
}

export class CreateNotificationReceiverDto {
	@ApiProperty({ format: "uuid" })
	@IsNotEmpty()
	@IsUUID()
	unitId: string;

	@ApiProperty({ format: "uuid" })
	@IsNotEmpty()
	@IsUUID()
	notificationEventId: string;

	@ApiProperty({ format: "uuid" })
	@IsOptional()
	@IsUUID()
	positionId: string;

	@ApiProperty({ format: "uuid" })
	@IsOptional()
	@IsUUID()
	positionTypeId: string;

	@ApiProperty({ format: "uuid" })
	@IsOptional()
	@IsUUID()
	notificationReceiverFieldId: string;

	@ApiProperty()
	@IsOptional()
	@IsBoolean()
	sendEmail: boolean;

	@ApiProperty()
	@IsOptional()
	@IsBoolean()
	sendSms: boolean;

	@ApiProperty()
	@IsOptional()
	@IsBoolean()
	sendInApp: boolean;
}

export class UpdateNotificationReceiverDto {
	@ApiProperty({ format: "uuid" })
	@IsNotEmpty()
	@IsUUID()
	unitId: string;

	@ApiProperty({ format: "uuid" })
	@IsNotEmpty()
	@IsUUID()
	notificationEventId: string;

	@ApiProperty({ format: "uuid" })
	@IsOptional()
	@IsUUID()
	positionId: string;

	@ApiProperty({ format: "uuid" })
	@IsOptional()
	@IsUUID()
	positionTypeId: string;

	@ApiProperty({ format: "uuid" })
	@IsOptional()
	@IsUUID()
	notificationReceiverFieldId: string;

	@ApiProperty()
	@IsOptional()
	@IsBoolean()
	sendEmail: boolean;

	@ApiProperty()
	@IsOptional()
	@IsBoolean()
	sendSms: boolean;

	@ApiProperty()
	@IsOptional()
	@IsBoolean()
	sendInApp: boolean;
}
