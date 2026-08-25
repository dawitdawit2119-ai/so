import { EthiopianDateAuditResponseDto } from "@/so/modules/typeorm/audit-response.entity";
import { ApiProperty } from "@nestjs/swagger";

export class PositionServiceResponseDto extends EthiopianDateAuditResponseDto {
	@ApiProperty({ description: "Position Service ID", type: String })
	id: string;

	@ApiProperty({ description: "Position ID" })
	positionId: string;

	@ApiProperty({ description: "Service ID" })
	serviceId: string;
}
