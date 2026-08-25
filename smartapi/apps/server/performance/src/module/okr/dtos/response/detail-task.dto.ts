import { UserAuditResponseDto } from "@/so/modules/typeorm/audit-response.entity";
import { ApiProperty } from "@nestjs/swagger";
import {
	SubtaskMonthGroupResponseDto,
	SubtaskResponseDto,
} from "./subtask.dto";

export class DetailTaskResponseDto extends UserAuditResponseDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	name: string;

	@ApiProperty()
	description: string;

	@ApiProperty()
	majorTaskId: string;

	@ApiProperty()
	weight: number;

	@ApiProperty()
	weightFromPlanYear: number;

	@ApiProperty()
	currentWeight: number;

	@ApiProperty()
	currentWeightFromPlanYear: number;

	@ApiProperty()
	measuredBy: string;

	@ApiProperty({
		description:
			"Team performance ratio from weight (0–1, capped at 1). currentWeight is the average across participants on this detail task.",
	})
	performance: number;

	@ApiProperty({
		type: () => SubtaskResponseDto,
		isArray: true,
	})
	subTasks: SubtaskResponseDto[];

	@ApiProperty({
		type: () => SubtaskMonthGroupResponseDto,
		isArray: true,
	})
	subTasksByMonth: SubtaskMonthGroupResponseDto[];
}
