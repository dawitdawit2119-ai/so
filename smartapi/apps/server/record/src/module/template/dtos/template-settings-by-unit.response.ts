import { ApiProperty } from "@nestjs/swagger";
import { TemplateSettingTypeGroup } from "../utils/group-template-settings";
import { ResolvedTemplateSettingItem } from "../utils/group-template-settings";

export class TemplateSettingsByUnitResponseDto {
	@ApiProperty({
		description: "Total number of visible template settings for this unit",
		example: 12,
	})
	count: number;

	@ApiProperty({
		description:
			"Flat list of resolved template settings. Each item includes the effective value (unit override if present, otherwise template default) and whether the unit has overridden it.",
		isArray: true,
	})
	items: ResolvedTemplateSettingItem[];

	@ApiProperty({
		description:
			"Settings grouped by resource type and section for UI rendering. Each group contains ordered sections (page-margin, fonts, header, labels, etc.) with their settings sorted by rank.",
		isArray: true,
	})
	groups: TemplateSettingTypeGroup[];
}
