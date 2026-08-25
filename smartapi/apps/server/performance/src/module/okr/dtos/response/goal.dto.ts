import { UserAuditResponseDto } from "@/so/modules/typeorm/audit-response.entity";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";

class GoalPositionDto {
	@ApiProperty({ format: "uuid" })
	id: string;

	@ApiProperty({ type: LocaleValidationDto })
	name: LocaleValidationDto;

	@ApiProperty()
	key: string;
}

export class GoalResponseDto extends UserAuditResponseDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	name: string;

	@ApiProperty()
	description: string;

	@ApiProperty()
	planYearId: string;

	@ApiProperty()
	positionId: string;

	@ApiProperty({ type: GoalPositionDto, required: false })
	position?: GoalPositionDto;

	@ApiProperty()
	weight: number;

	@ApiProperty()
	currentWeight: number;

	@ApiProperty({
		description: "Goal performance ratio from weight (0–1, capped at 1)",
	})
	overallPerformance: number;
}
