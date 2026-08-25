import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsInt,
	IsNumber,
	IsOptional,
	IsString,
	Max,
	Min,
} from "class-validator";

export class LocationGradeDto {
	@ApiProperty({ example: "Bole" })
	@IsString()
	subCity: string;

	@ApiPropertyOptional({ example: "03" })
	@IsOptional()
	@IsString()
	wereda?: string;

	@ApiPropertyOptional({ example: "01" })
	@IsOptional()
	@IsString()
	kebele?: string;

	@ApiProperty({ example: 1, minimum: 1, maximum: 4 })
	@IsInt()
	@Min(1)
	@Max(4)
	grade: number;

	@ApiProperty({
		example: 0.0,
		description:
			"Location deduction coefficient (0.0 = Grade 1, 0.1 = Grade 2, etc.)",
	})
	@IsNumber()
	@Min(0)
	@Max(0.3)
	c1: number;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	description?: string;
}
