import { EDiscountType } from "@/so/utils/enums/booking/booking.enum";
import { ApiProperty } from "@nestjs/swagger";
import {
	IsNotEmpty,
	IsOptional,
	IsUUID,
	IsNumber,
	IsEnum,
} from "class-validator";

export class BookingDiscountDto {
	@ApiProperty({ format: "uuid", description: "Booking ID" })
	@IsNotEmpty()
	@IsUUID()
	bookingId: string;

	@ApiProperty({ format: "uuid", description: "Discount period ID" })
	@IsNotEmpty()
	@IsUUID()
	discountPeriodId: string;

	@ApiProperty({ enum: EDiscountType, description: "Discount type" })
	@IsNotEmpty()
	@IsEnum(EDiscountType)
	discountType: EDiscountType;

	@ApiProperty({ description: "Discount value" })
	@IsNotEmpty()
	@IsNumber()
	discountValue: number;
}

export class ChooseBookingGroupDiscountDto {
	@ApiProperty({ format: "uuid", description: "Booking ID" })
	@IsNotEmpty()
	@IsUUID()
	bookingGroupId: string;

	@ApiProperty({ format: "uuid", description: "Discount period ID" })
	@IsNotEmpty()
	@IsUUID()
	bookingGroupDiscountId: string;
}
