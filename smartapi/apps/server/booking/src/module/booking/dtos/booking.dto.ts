import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { EBookingType } from "@/so/utils/enums/booking/booking.enum";
import { ApiProperty } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
	IsNotEmpty,
	IsOptional,
	IsUUID,
	IsString,
	IsEnum,
	IsDateString,
	IsDate,
	ValidateNested,
} from "class-validator";

export class BookingScheduleDto {
	@ApiProperty({ description: "Start datetime" })
	@IsNotEmpty()
	@Transform(({ value }) => new Date(value))
	@IsDate()
	startDateTime: Date;

	@ApiProperty({ description: "End datetime" })
	@IsNotEmpty()
	@Transform(({ value }) => new Date(value))
	@IsDate()
	endDateTime: Date;
}
export class BookingDto {
	@ApiProperty({ format: "uuid", description: "Resource ID" })
	@IsNotEmpty()
	@IsUUID()
	resourceId: string;

	@ApiProperty({ format: "uuid", description: "Booking Group Id" })
	@IsNotEmpty()
	@IsUUID()
	bookingGroupId: string;

	@ApiProperty({
		type: [BookingScheduleDto],
		description: "Array of booking schedules",
	})
	@IsNotEmpty()
	@ValidateNested({ each: true })
	@Type(() => BookingScheduleDto)
	schedules: BookingScheduleDto[];

	@ApiProperty({ description: "Price snapshot (JSON)" })
	@IsNotEmpty()
	priceSnapshot: any;

	customerId: string;
	localeStartDatetime: LocaleValidationDto;
	localeEndDatetime: LocaleValidationDto;
}
