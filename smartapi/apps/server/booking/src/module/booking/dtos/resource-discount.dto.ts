import { EDiscountType } from "@/so/utils/enums/booking/booking.enum";
import { ApiProperty } from "@nestjs/swagger";
import {
	IsNotEmpty,
	IsOptional,
	IsUUID,
	IsNumber,
	IsEnum,
} from "class-validator";

export class ResourceDiscountDto {
	@ApiProperty({ format: "uuid", description: "Resource ID" })
	@IsNotEmpty()
	@IsUUID()
	resourceId: string;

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
