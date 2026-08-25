import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsOptional } from "class-validator";
import { TemplateSettingValueScope } from "./template_setting_value.dto";

export class TemplatePublishDto {
	@ApiProperty({
		enum: TemplateSettingValueScope,
		required: false,
		default: TemplateSettingValueScope.UNIT,
	})
	@IsEnum(TemplateSettingValueScope)
	@IsOptional()
	scope?: TemplateSettingValueScope;
}
