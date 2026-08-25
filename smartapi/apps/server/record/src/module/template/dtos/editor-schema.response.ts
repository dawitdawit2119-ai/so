import { ApiProperty } from "@nestjs/swagger";
import { TemplateSettingValueKind } from "../utils/template-setting-registry";

export class EditorSchemaFieldDto {
	@ApiProperty({ example: "font-size" })
	key: string;

	@ApiProperty({ example: "string" })
	type: "string" | "number" | "boolean" | "object" | "array";

	@ApiProperty({ required: false })
	description?: { en: string; am: string };
}

export class EditorSettingSchemaDto {
	@ApiProperty({ example: "letter-body-style" })
	code: string;

	@ApiProperty({
		enum: [
			"page-margin",
			"css-style",
			"letter-labels",
			"font-links",
			"resource",
			"layout-config",
		],
	})
	valueKind: TemplateSettingValueKind;

	@ApiProperty({ example: "body" })
	section: string;

	@ApiProperty()
	appliesTo: { en: string; am: string };

	@ApiProperty({ required: false })
	deprecated?: boolean;

	@ApiProperty({ required: false })
	hiddenWhenLetterLabelsPresent?: boolean;

	@ApiProperty({ required: false })
	canonical?: boolean;

	@ApiProperty({ type: [EditorSchemaFieldDto] })
	fields: EditorSchemaFieldDto[];

	@ApiProperty({ required: false })
	defaults?: Record<string, unknown>;

	@ApiProperty({
		required: false,
		description:
			"For list-style settings: properties that belong on the list container, not line text.",
	})
	listContainerProperties?: string[];

	@ApiProperty({
		required: false,
		description:
			"For receiver/cc line settings: list properties stripped and promoted to list container.",
	})
	lineStyleExcludedProperties?: string[];
}

export class EditorPlaceholderDto {
	@ApiProperty({ example: "referenceNumber" })
	key: string;

	@ApiProperty({ example: "record.referenceNumber" })
	source: string;

	@ApiProperty({ example: "string" })
	type: string;

	@ApiProperty({ required: false })
	description?: { en: string; am: string };
}

export class EditorSchemaResponseDto {
	@ApiProperty()
	templateId: string;

	@ApiProperty({ type: [EditorPlaceholderDto] })
	placeholders: EditorPlaceholderDto[];

	@ApiProperty({ type: [EditorSettingSchemaDto] })
	settings: EditorSettingSchemaDto[];

	@ApiProperty()
	sections: Record<string, { en: string; am: string }>;
}
