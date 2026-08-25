import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsOptional, IsString, IsUUID, ValidateNested } from "class-validator";

export class CreateRecordReplyDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	recordId: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	comment?: string;

	@ApiPropertyOptional({ type: MinioFileOptions })
	@IsOptional()
	@ValidateNested()
	@Type(() => MinioFileOptions)
	attachment?: MinioFileOptions;
}

export class UpdateRecordReplyDto {
	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	comment?: string;

	@ApiPropertyOptional({ type: MinioFileOptions })
	@IsOptional()
	@ValidateNested()
	@Type(() => MinioFileOptions)
	attachment?: MinioFileOptions | null;
}
