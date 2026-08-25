import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsString, IsNotEmpty, ValidateNested, IsUUID } from "class-validator";

export class CreateResourceDto {
	@ApiProperty({
		description:
			"UUID of the resource type this resource belongs to (e.g. STAMP, LOGO, HEADER)",
		example: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
	})
	@IsUUID()
	resourceTypeId: string;

	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized name of the resource in Amharic and English",
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({
		type: LocaleValidationDto,
		description: "Optional localized description of this resource",
		required: false,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;

	@ApiProperty({
		type: MinioFileOptions,
		description:
			"File metadata returned from the MinIO presigned-upload flow. Must be completed before calling this endpoint.",
	})
	@IsNotEmpty()
	@Type(() => MinioFileOptions)
	fileInfo: MinioFileOptions;
}

export class UpdateResourceDto {
	@ApiProperty({
		description: "UUID of the resource type this resource belongs to",
		example: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
	})
	@IsUUID()
	resourceTypeId: string;

	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized name of the resource in Amharic and English",
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({
		type: LocaleValidationDto,
		description: "Optional localized description of this resource",
		required: false,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;

	@ApiProperty({
		type: MinioFileOptions,
		description: "Updated file metadata from the MinIO presigned-upload flow",
	})
	@IsNotEmpty()
	@Type(() => MinioFileOptions)
	fileInfo: MinioFileOptions;
}
