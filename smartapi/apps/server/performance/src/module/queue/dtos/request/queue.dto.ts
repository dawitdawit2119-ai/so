import { Queue } from "@/so/entities/performance/queue/queue.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { EQueueStatus } from "@/so/utils/enums/performance/queue.enum";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsUUID,
	IsNotEmpty,
	IsDateString,
	IsOptional,
	IsString,
	IsEnum,
} from "class-validator";

export class QueueRequestDto {
	@ApiProperty()
	@IsDateString()
	@IsNotEmpty()
	date: Date;

	@ApiProperty({
		description: "Service ID",
		type: String,
		format: "uuid",
	})
	@IsUUID()
	@IsNotEmpty()
	serviceId: string;

	@ApiProperty({
		description: "Queue Group ID",
		type: String,
		format: "uuid",
	})
	@IsUUID()
	@IsNotEmpty()
	queueGroupId: string;
}

export class QueuePramsDto extends QueryParamsDto<Queue> {
	@ApiPropertyOptional({ enum: EQueueStatus })
	@IsOptional()
	@IsEnum(EQueueStatus)
	status?: EQueueStatus;

	@ApiPropertyOptional({ format: "date" })
	@IsOptional()
	@IsDateString()
	date?: Date;
}
