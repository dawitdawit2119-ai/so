import { ApiProperty } from "@nestjs/swagger";
import { IsUUID } from "class-validator";
import { UserAuditAuditRequestDto } from "@/so/modules/typeorm/audit-request.dto";

export class DetailTaskParticipantRequestDto extends UserAuditAuditRequestDto {
	@ApiProperty()
	@IsUUID()
	detailTaskId: string;

	@ApiProperty()
	@IsUUID()
	employeePositionId: string;
}
