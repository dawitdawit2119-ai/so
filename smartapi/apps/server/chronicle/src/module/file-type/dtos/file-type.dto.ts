import { FileType } from "@/so/entities/shared/file-type.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsBoolean, IsOptional, IsString } from "class-validator";

export class CreateFileTypeDto {
	@ApiProperty()
	@IsString()
	key: string;

	@ApiProperty()
	@IsString()
	label: string;

	@ApiPropertyOptional()
	@IsBoolean()
	@IsOptional()
	isActive?: boolean;
}

export class UpdateFileTypeDto {
	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	key?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	label?: string;

	@ApiPropertyOptional()
	@IsBoolean()
	@IsOptional()
	isActive?: boolean;
}

export class FileTypeParamsDto extends QueryParamsDto<FileType> {
	@ApiPropertyOptional()
	@IsBoolean()
	@IsOptional()
	isActive?: boolean;
}
