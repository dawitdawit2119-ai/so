import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsString } from "class-validator";
import { Day } from "@/so/utils/enums/ticketing/ticketing.enum";
import { IsTimeString } from "@/so/utils/decorators/is-time-string.decorator";
import { IsEndTimeAfterStartTime } from "@/so/utils/decorators/is-endtime-after-starttime.decorator";

export class CreateTicketAvailabilityDto {
	@ApiProperty({ enum: Day })
	@IsEnum(Day)
	day: Day;

	@ApiProperty({ example: "09:30" })
	@IsString()
	@IsTimeString()
	startTime: string;

	@ApiProperty({ example: "17:00" })
	@IsString()
	@IsTimeString()
	@IsEndTimeAfterStartTime("startTime", {
		message: "endTime must be after startTime",
	})
	endTime: string;
}

export class UpdateTicketAvailabilityDto {
	@ApiProperty({ enum: Day })
	@IsEnum(Day)
	day: Day;

	@ApiProperty({ example: "09:30" })
	@IsString()
	@IsTimeString()
	startTime: string;

	@ApiProperty({ example: "17:00" })
	@IsString()
	@IsTimeString()
	@IsEndTimeAfterStartTime("startTime", {
		message: "endTime must be after startTime",
	})
	endTime: string;
}
