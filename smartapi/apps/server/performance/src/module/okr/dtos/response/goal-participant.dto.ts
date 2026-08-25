import { UserAuditResponseDto } from "@/so/modules/typeorm/audit-response.entity";
import { ApiProperty } from "@nestjs/swagger";

export class GoalParticipantResponseDto extends UserAuditResponseDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	goalId: string;

	@ApiProperty()
	positionId: string;
}
