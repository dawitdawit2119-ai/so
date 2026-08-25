import { ApiProperty } from "@nestjs/swagger";
import { IsUUID, IsNotEmpty, IsString, IsEnum } from "class-validator";
import { IsTimeString } from "@/so/utils/decorators/is-time-string.decorator";
import { EWeekDay } from "@/so/utils/enums/performance/working-day.enum";

export class WorkingDayRequestDto {
	@ApiProperty({ enum: EWeekDay, description: "Weekday" })
	@IsNotEmpty()
	@IsEnum(EWeekDay)
	weekDay: EWeekDay;

	@ApiProperty({ format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	positionServiceId: string;

	@ApiProperty({ example: "09:30" })
	@IsString()
	@IsTimeString()
	startTime: string;

	@ApiProperty({ example: "17:00" })
	@IsString()
	@IsTimeString()
	endTime: string;
}
