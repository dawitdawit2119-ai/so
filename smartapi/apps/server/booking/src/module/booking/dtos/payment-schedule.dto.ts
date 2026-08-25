import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsUUID } from "class-validator";

export class GeneratePaymentScheduleDto {
	@ApiProperty({ format: "uuid", description: "Booking Group ID" })
	@IsNotEmpty()
	@IsUUID()
	bookingGroupId: string;

	@ApiProperty({ format: "uuid", description: "Payment Type ID" })
	@IsNotEmpty()
	@IsUUID()
	paymentTypeId: string;
}
