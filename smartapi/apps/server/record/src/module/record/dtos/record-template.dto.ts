import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import {
	IsString,
	IsUUID,
	IsArray,
	IsOptional,
	IsNotEmpty,
} from "class-validator";

export class RecordTemplateDto {
	@ApiProperty({ enum: ["am", "en"], default: "am" })
	@IsString()
	@IsOptional()
	locale?: string;

	@ApiProperty()
	@IsOptional()
	@IsString()
	sincerelyText?: string;

	@ApiProperty()
	@IsOptional()
	@IsString()
	body?: string;

	@ApiProperty()
	@IsOptional()
	@IsString()
	subject?: string;

	@ApiProperty()
	@IsString()
	key?: string;

	@ApiProperty()
	@IsNotEmpty()
	name?: LocaleValidationDto;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	unitId: string;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	@IsOptional()
	headerId?: string;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	@IsOptional()
	footerId?: string;
}

export class GlobalRecordTemplateDto {
	@ApiProperty({ enum: ["am", "en"], default: "am" })
	@IsString()
	@IsOptional()
	locale?: string;

	@ApiProperty()
	@IsOptional()
	@IsString()
	sincerelyText?: string;

	@ApiProperty()
	@IsOptional()
	@IsString()
	body?: string;

	@ApiProperty()
	@IsOptional()
	@IsString()
	subject?: string;

	@ApiProperty()
	@IsString()
	key?: string;

	@ApiProperty()
	@IsNotEmpty()
	name?: LocaleValidationDto;
}

export class AdoptGlobalTemplateToUnitDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	templateId: string;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	@IsOptional()
	headerId?: string;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	@IsOptional()
	footerId?: string;
}
