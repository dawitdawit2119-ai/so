import { ApiProperty } from "@nestjs/swagger";
import {
	IsNotEmpty,
	IsOptional,
	IsUUID,
	IsNumber,
	IsEnum,
} from "class-validator";
import {
	EPriceConditionType,
	EModifierType,
} from "@/so/utils/enums/booking/booking.enum";

export class PriceConditionDto {
	@ApiProperty({ format: "uuid", description: "Price ID" })
	@IsNotEmpty()
	@IsUUID()
	priceId: string;

	@ApiProperty({ enum: EPriceConditionType, description: "Condition type" })
	@IsNotEmpty()
	@IsEnum(EPriceConditionType)
	conditionType: EPriceConditionType;

	@ApiProperty({ enum: EModifierType, description: "Modifier type" })
	@IsNotEmpty()
	@IsEnum(EModifierType)
	modifierType: EModifierType;

	@ApiProperty({ description: "Modifier value" })
	@IsNotEmpty()
	@IsNumber()
	modifierValue: number;
}
