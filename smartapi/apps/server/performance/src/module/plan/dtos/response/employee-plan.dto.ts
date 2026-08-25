import { EthiopianDateAuditResponseDto } from "@/so/modules/typeorm/audit-response.entity";
import { ApiProperty } from "@nestjs/swagger";

export class EmployeePlanResponseDto extends EthiopianDateAuditResponseDto {
	@ApiProperty({ description: "Employee Plan ID", type: String })
	id: string;

	@ApiProperty({ description: "Employee Position ID" })
	employeePositionId: string;

	@ApiProperty({ description: "Position Service ID" })
	positionServiceId: string;

	@ApiProperty({ description: "Plan ID" })
	planId: string;

	@ApiProperty({ description: "Start date", type: String, format: "date-time" })
	startDate: string;

	@ApiProperty({
		description: "End date",
		type: String,
		format: "date-time",
		required: false,
	})
	endDate?: string;
}
