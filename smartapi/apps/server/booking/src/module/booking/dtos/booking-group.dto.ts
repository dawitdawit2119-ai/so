import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import {
	EBookingGroupStatus,
	EBookingType,
} from "@/so/utils/enums/booking/booking.enum";
import { ApiProperty } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
	IsEnum,
	IsNotEmpty,
	IsOptional,
	IsString,
	ValidateNested,
} from "class-validator";

export class BookingGroupDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	title: LocaleValidationDto;

	@ApiProperty({ enum: EBookingType, description: "Booking type" })
	@IsNotEmpty()
	@IsEnum(EBookingType)
	bookingType: EBookingType;

	customerId: number;
	tenantId: string;
}

export class BookingGroupFilterDto {
	@ApiProperty({ format: "uuid", description: "Booking ID" })
	@IsOptional()
	@IsString()
	title: string;

	@ApiProperty({ format: "uuid", description: "Booking ID" })
	@IsOptional()
	@IsEnum(EBookingGroupStatus, { each: true })
	@Transform(({ value }) => (typeof value === "string" ? [value] : value), {
		toClassOnly: true,
	})
	statuses: EBookingGroupStatus[];
}
