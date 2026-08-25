import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, IsUUID, ValidateNested } from "class-validator";
import { Type } from "class-transformer";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { Permission } from "@/so/entities/iam/user/permission.entity";

export class PermissionDto {
	@ApiProperty({ format: "uuid", description: "Unique ID of the entity" })
	@IsUUID()
	@IsOptional()
	id: string;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ example: "my-unique-key" })
	@IsString()
	key: string;
}

export class PermissionQueryDto extends QueryParamsDto<Permission> {
	@ApiPropertyOptional({ type: String })
	@IsOptional()
	@IsString()
	applicationId?: string;

	@ApiPropertyOptional({
		type: String,
		description: "Search by name (am or en)",
	})
	@IsOptional()
	@IsString()
	search?: string;
}
