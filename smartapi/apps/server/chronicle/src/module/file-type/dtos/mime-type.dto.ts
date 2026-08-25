import { MimeType } from "@/so/entities/shared/mime-type.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsBoolean, IsOptional, IsString, IsUUID } from "class-validator";

export class CreateMimeTypeDto {
	@ApiProperty()
	@IsString()
	value: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	extension?: string;

	@ApiProperty({ format: "uuid" })
	@IsUUID()
	fileTypeId: string;

	@ApiPropertyOptional()
	@IsBoolean()
	@IsOptional()
	isActive?: boolean;
}

export class UpdateMimeTypeDto {
	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	value?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	extension?: string;

	@ApiPropertyOptional({ format: "uuid" })
	@IsUUID()
	@IsOptional()
	fileTypeId?: string;

	@ApiPropertyOptional()
	@IsBoolean()
	@IsOptional()
	isActive?: boolean;
}

export class MimeTypeParamsDto extends QueryParamsDto<MimeType> {
	@ApiPropertyOptional()
	@IsBoolean()
	@IsOptional()
	isActive?: boolean;

	@ApiPropertyOptional({ format: "uuid" })
	@IsUUID()
	@IsOptional()
	fileTypeId?: string;
}
