import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString, IsUUID, ValidateNested } from "class-validator";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { Type } from "class-transformer";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";

export class CreateHeritageAssetDto {
	@ApiProperty({ description: "Name" })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ description: "Origin" })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	origin: LocaleValidationDto;

	@ApiProperty({ description: "Material" })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	material: LocaleValidationDto;

	@ApiProperty({ description: "Preservation Status" })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	preservationStatus: LocaleValidationDto;

	@ApiProperty({ description: "Location" })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	location: LocaleValidationDto;

	@ApiProperty({ description: "Description(Public)" })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	descriptionPublic: LocaleValidationDto;

	@ApiProperty({ description: "Description(Researcher)" })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	descriptionResearcher: LocaleValidationDto;

	@ApiProperty({ format: "uuid", description: "Asset Classification" })
	@IsNotEmpty()
	@IsUUID()
	assetClassificationId: string;

	@ApiProperty({ type: MinioFileOptions })
	@IsNotEmpty()
	@Type(() => MinioFileOptions)
	fileInfo: MinioFileOptions;
}

export class UpdateHeritageAssetDto {
	@ApiProperty({ description: "Name" })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ description: "Origin" })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	origin: LocaleValidationDto;

	@ApiProperty({ description: "Material" })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	material: LocaleValidationDto;

	@ApiProperty({ description: "Preservation Status" })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	preservationStatus: LocaleValidationDto;

	@ApiProperty({ description: "Location" })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	location: LocaleValidationDto;

	@ApiProperty({ description: "Description(Public)" })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	descriptionPublic: LocaleValidationDto;

	@ApiProperty({ description: "Description(Researcher)" })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	descriptionResearcher: LocaleValidationDto;

	@ApiProperty({ format: "uuid", description: "Asset Classification" })
	@IsNotEmpty()
	@IsUUID()
	assetClassificationId: string;

	@ApiProperty({ type: MinioFileOptions })
	@IsNotEmpty()
	@Type(() => MinioFileOptions)
	fileInfo: MinioFileOptions;
}
