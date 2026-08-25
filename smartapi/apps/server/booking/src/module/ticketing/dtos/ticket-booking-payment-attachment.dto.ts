import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString, IsUUID, ValidateNested } from "class-validator";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { Type } from "class-transformer";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";

export class CreateTicketBookingPaymentAttachmentDto {
	@ApiProperty({ description: "Name" })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ type: MinioFileOptions })
	@IsNotEmpty()
	@Type(() => MinioFileOptions)
	fileInfo: MinioFileOptions;

	@ApiProperty()
	@IsNotEmpty()
	@IsUUID()
	ticketBookingPaymentId: string;
}

export class UpdateTicketBookingPaymentAttachmentDto {
	@ApiProperty({ description: "Name" })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ type: MinioFileOptions })
	@IsNotEmpty()
	@Type(() => MinioFileOptions)
	fileInfo: MinioFileOptions;

	@ApiProperty()
	@IsNotEmpty()
	@IsUUID()
	ticketBookingPaymentId: string;
}
