import { ApiProperty } from "@nestjs/swagger";

export class ExecutionResponseDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	queueId: string;

	@ApiProperty()
	parentExecutionId: string;

	@ApiProperty()
	employeePlanId: string;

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
