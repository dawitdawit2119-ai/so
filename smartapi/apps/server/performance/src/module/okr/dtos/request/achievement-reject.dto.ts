import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, MaxLength } from "class-validator";

export class AchievementRejectDto {
	@ApiPropertyOptional({
		description: "Reason the achievement was rejected",
		example: "Evidence incomplete; please resubmit with supporting remark.",
		maxLength: 2000,
	})
	@IsString()
	@IsOptional()
	@MaxLength(2000)
	rejectionRemark?: string;
}
