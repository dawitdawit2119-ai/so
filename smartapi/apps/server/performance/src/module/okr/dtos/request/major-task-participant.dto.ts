import { ApiProperty } from "@nestjs/swagger";
import { IsUUID } from "class-validator";
import { UserAuditAuditRequestDto } from "@/so/modules/typeorm/audit-request.dto";

export class MajorTaskParticipantRequestDto extends UserAuditAuditRequestDto {
	@ApiProperty()
	@IsUUID()
	majorTaskId: string;

	@ApiProperty()
	@IsUUID()
	positionId: string;
}
