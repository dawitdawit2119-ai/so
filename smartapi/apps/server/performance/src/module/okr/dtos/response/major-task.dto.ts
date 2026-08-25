import { UserAuditResponseDto } from "@/so/modules/typeorm/audit-response.entity";
import { ApiProperty } from "@nestjs/swagger";

export class MajorTaskResponseDto extends UserAuditResponseDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	goalId: string;

	@ApiProperty()
	name: string;

	@ApiProperty()
	description: string;

	@ApiProperty()
	weight: number;

	@ApiProperty()
	weightFromPlanYear: number;

	@ApiProperty()
	currentWeight: number;

	@ApiProperty()
	currentWeightFromPlanYear: number;

	@ApiProperty({
		description: "Major task performance ratio from weight (0–1, capped at 1)",
	})
	performance: number;
}
