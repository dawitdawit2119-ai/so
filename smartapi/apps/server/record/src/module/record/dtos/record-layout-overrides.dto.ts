import { ApiProperty } from "@nestjs/swagger";
import { IsObject } from "class-validator";

export class PatchRecordLayoutOverridesDto {
	@ApiProperty({
		description:
			"Partial layout override delta keyed by template setting code (letter-layout-config, letter-page-margin). Use null to revert a key to unit default.",
		type: "object",
		additionalProperties: true,
	})
	@IsObject()
	layoutOverrides: Record<string, unknown>;
}
