import { ApiProperty } from "@nestjs/swagger";
import {
	IsBoolean,
	IsEnum,
	IsObject,
	IsOptional,
	IsUUID,
} from "class-validator";

export enum TemplateSettingValueScope {
	UNIT = "unit",
	GLOBAL = "global",
}

export class CreateTemplateSettingValueDto {
	@ApiProperty({
		description: "UUID of the template setting this value is associated with",
		example: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
	})
	@IsUUID()
	templateSettingId: string;

	@ApiProperty({
		description:
			"UUID of the resource (image/file) linked to this setting value. Required only for resource-bound settings (e.g. list icon).",
		required: false,
		example: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
	})
	@IsUUID()
	@IsOptional()
	resourceId?: string | null;

	@ApiProperty({
		description:
			"The setting value as a JSON object. Shape is determined by the setting code.",
		example: { fontSize: "12px", fontFamily: "Times New Roman" },
	})
	@IsObject()
	@IsOptional()
	value?: Record<string, unknown> | null;

	@ApiProperty({
		enum: TemplateSettingValueScope,
		description:
			"`unit` (default) saves an override for the current user's unit. `global` saves the template-wide default (requires template-setting update permission).",
		required: false,
		default: TemplateSettingValueScope.UNIT,
	})
	@IsEnum(TemplateSettingValueScope)
	@IsOptional()
	scope?: TemplateSettingValueScope;

	@ApiProperty({
		description:
			"When true, removes the unit override so the global default applies again.",
		required: false,
		default: false,
	})
	@IsBoolean()
	@IsOptional()
	revertToDefault?: boolean;
}

export class UpdateTemplateSettingValueDto {
	@ApiProperty({
		description: "UUID of the template setting this value is associated with",
		example: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
	})
	@IsUUID()
	templateSettingId: string;

	@ApiProperty({
		description:
			"UUID of the resource linked to this setting value. Omit if not resource-bound.",
		required: false,
		example: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
	})
	@IsUUID()
	@IsOptional()
	resourceId?: string | null;

	@ApiProperty({
		description:
			"Updated setting value as a JSON object. Shape is determined by the setting code.",
		example: { fontSize: "14px", fontFamily: "Arial" },
	})
	@IsObject()
	@IsOptional()
	value?: Record<string, unknown> | null;

	@ApiProperty({
		enum: TemplateSettingValueScope,
		required: false,
	})
	@IsEnum(TemplateSettingValueScope)
	@IsOptional()
	scope?: TemplateSettingValueScope;
}
