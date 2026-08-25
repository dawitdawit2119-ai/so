import { EthiopianDateAuditResponseDto } from "@/so/modules/typeorm/audit-response.entity";
import { ApiProperty } from "@nestjs/swagger";

export class PlanTeamMemberResponseDto extends EthiopianDateAuditResponseDto {
	@ApiProperty({ format: "uuid" })
	id: string;

	@ApiProperty({ format: "uuid" })
	planTeamId: string;

	@ApiProperty({ format: "uuid" })
	employeePositionId: string;
}
