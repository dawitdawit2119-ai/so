import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsInt, IsNumber, Min } from "class-validator";
import { PropertyType } from "@/so/entities/rent-calculator/property-record.entity";

export class CalculateCommercialRentDto {
	@ApiProperty({ description: "Total rental area in square meters" })
	@IsNumber()
	@Min(0)
	area: number;

	@ApiProperty({
		description: "Location grade deduction coefficient (0.0–0.3)",
		example: 0,
	})
	@IsNumber()
	c1: number;

	@ApiProperty({
		description: "Housing structure grade deduction coefficient (0.0–0.3)",
		example: 0.1,
	})
	@IsNumber()
	c2: number;

	@ApiProperty({
		description: "Floor number (negative = basement, 0 = ground floor)",
		example: 7,
	})
	@IsInt()
	floorNumber: number;
}
