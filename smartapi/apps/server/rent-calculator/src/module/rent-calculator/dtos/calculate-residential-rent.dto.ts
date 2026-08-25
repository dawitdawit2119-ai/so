import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsArray, IsInt, IsNumber, ValidateNested } from "class-validator";
import { AreaRowDto } from "./area-row.dto";

export class CalculateResidentialRentDto {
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
		example: 1,
	})
	@IsInt()
	floorNumber: number;

	@ApiProperty({ type: [AreaRowDto] })
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => AreaRowDto)
	areaRows: AreaRowDto[];
}
