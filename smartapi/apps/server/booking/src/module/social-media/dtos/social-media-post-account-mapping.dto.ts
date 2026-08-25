import {
	IsString,
	IsEnum,
	IsOptional,
	ValidateNested,
	IsNotEmpty,
	IsDateString,
	IsUUID,
} from "class-validator";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { ESocialMediaPostStatus } from "@/so/utils/enums/social-media/social-media.enum";

export class CreateSocialMediaPostAccountMappingDto {
	@ApiProperty({ format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	socialMediaPostId: string;

	@ApiProperty({ format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	socialMediaAccountId: string;

	@ApiProperty({ enum: ESocialMediaPostStatus })
	@IsEnum(ESocialMediaPostStatus)
	@IsOptional()
	status: ESocialMediaPostStatus;

	@ApiProperty()
	@IsString()
	@IsOptional()
	platformPostId: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsDateString()
	publishedAt?: Date;
}

export class UpdateSocialMediaPostAccountMappingDto {
	@ApiProperty({ format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	socialMediaPostId: string;

	@ApiProperty({ format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	socialMediaAccountId: string;

	@ApiProperty({ enum: ESocialMediaPostStatus })
	@IsEnum(ESocialMediaPostStatus)
	@IsOptional()
	status: ESocialMediaPostStatus;

	@ApiProperty()
	@IsString()
	@IsOptional()
	platformPostId: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsDateString()
	publishedAt?: Date;
}

export class SocialMediaPostAccountMappingDto {
	@ApiProperty({ format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	socialMediaAccountId: string;

	@ApiProperty({ enum: ESocialMediaPostStatus })
	@IsEnum(ESocialMediaPostStatus)
	@IsOptional()
	status: ESocialMediaPostStatus;

	@ApiProperty()
	@IsString()
	@IsOptional()
	platformPostId: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsDateString()
	publishedAt?: Date;
}
