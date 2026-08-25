import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsOptional } from "class-validator";

export class SuperUnitConfigurationDto {
	@ApiProperty({
		description: "Is HR approval required",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	isHrApprovalRequired?: boolean;
}
