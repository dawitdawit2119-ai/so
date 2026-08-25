import { EWeekDay } from "@/so/utils/enums/performance/working-day.enum";
import { ApiProperty } from "@nestjs/swagger";

export class WorkingDayResponseDto {
	@ApiProperty({ description: "Working Date ID", type: String })
	id: string;

	@ApiProperty({ description: "Position Service ID" })
	positionServiceId: string;

	@ApiProperty({ enum: EWeekDay, description: "Weekday" })
	weekDay: EWeekDay;

	@ApiProperty({ example: "09:30" })
	startTime: string;

	@ApiProperty({ example: "17:00" })
	endTime: string;
}
