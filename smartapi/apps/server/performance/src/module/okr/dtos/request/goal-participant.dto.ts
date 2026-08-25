import { ApiProperty } from "@nestjs/swagger";
import { IsUUID } from "class-validator";
import { UserAuditAuditRequestDto } from "@/so/modules/typeorm/audit-request.dto";

export class GoalParticipantRequestDto extends UserAuditAuditRequestDto {
	@ApiProperty()
	@IsUUID()
	goalId: string;

	@ApiProperty()
	@IsUUID()
	positionId: string;
}
