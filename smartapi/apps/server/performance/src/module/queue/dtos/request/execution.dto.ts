import { Execution } from "@/so/entities/performance/queue/execution.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { EExecutionStatus } from "@/so/utils/enums/performance/execution.enum";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsUUID, IsDateString, IsOptional, IsEnum } from "class-validator";

export class ExecutionRequestDto {
	@ApiProperty({
		description: "Queue ID",
		type: "string",
		format: "uuid",
	})
	@IsUUID()
	queueId: string;

	@ApiProperty({
		description: "Parent Execution ID",
		type: "string",
		format: "uuid",
	})
	@IsOptional()
	@IsUUID()
	parentExecutionId: string;

	@ApiProperty({
		description: "Employee Plan ID",
		type: "string",
		format: "uuid",
	})
	@IsUUID()
	employeePlanId: string;

	@ApiProperty({ description: "Start date", type: Date, format: "date-time" })
	@IsDateString()
	startDate: Date;

	@ApiProperty({
		description: "End date",
		type: Date,
		format: "date-time",
		required: false,
	})
	@IsOptional()
	@IsDateString()
	endDate?: Date;
}

export class ExecutionParamsDto extends QueryParamsDto<Execution> {
	@ApiPropertyOptional({ enum: EExecutionStatus })
	@IsOptional()
	@IsEnum(EExecutionStatus)
	status?: EExecutionStatus;

	@ApiPropertyOptional({ format: "date" })
	@IsOptional()
	@IsDateString()
	date?: Date;
}
