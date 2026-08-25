import { ApiProperty } from "@nestjs/swagger";
import {
	IsBoolean,
	IsNotEmpty,
	IsOptional,
	IsUUID,
	ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import {
	LocaleValidationDto,
	LocaleArrayValidationDto,
	LocaleNameValueValidationDto,
} from "@/so/utils/dtos/locale-validation.dto";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";

export class CreateAboutUsDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	company_name: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	slogan: LocaleValidationDto;

	@ApiProperty({ type: LocaleArrayValidationDto })
	@ValidateNested()
	@Type(() => LocaleArrayValidationDto)
	ourStory: LocaleArrayValidationDto;

	@ApiProperty({ type: LocaleNameValueValidationDto })
	@ValidateNested()
	@Type(() => LocaleNameValueValidationDto)
	features: LocaleNameValueValidationDto;

	@ApiProperty({ type: LocaleNameValueValidationDto })
	@ValidateNested()
	@Type(() => LocaleNameValueValidationDto)
	experience: LocaleNameValueValidationDto;

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	fileInfo?: MinioFileOptions;

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	ourStoryFileInfo?: MinioFileOptions;
}

export class UpdateAboutUsDto {
	@ApiProperty({ type: LocaleValidationDto, required: false })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	companyName?: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto, required: false })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	slogan?: LocaleValidationDto;

	@ApiProperty({ type: LocaleArrayValidationDto, required: false })
	@ValidateNested()
	@Type(() => LocaleArrayValidationDto)
	@IsOptional()
	ourStory?: LocaleArrayValidationDto;

	@ApiProperty({ type: LocaleNameValueValidationDto, required: false })
	@ValidateNested()
	@Type(() => LocaleNameValueValidationDto)
	@IsOptional()
	features?: LocaleNameValueValidationDto;

	@ApiProperty({ type: LocaleNameValueValidationDto, required: false })
	@ValidateNested()
	@Type(() => LocaleNameValueValidationDto)
	@IsOptional()
	experience?: LocaleNameValueValidationDto;

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	fileInfo?: MinioFileOptions;

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	ourStoryFileInfo?: MinioFileOptions;
}

export class OurStoryUploadFileStatusDto {
	@ApiProperty({
		description: "Indicates if the file was uploaded successfully",
	})
	@IsNotEmpty()
	@IsBoolean()
	uploadedSuccessfully: boolean;
}
