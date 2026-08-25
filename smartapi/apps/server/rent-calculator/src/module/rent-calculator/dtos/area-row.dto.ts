import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsEnum,
	IsInt,
	IsNumber,
	IsOptional,
	IsString,
	Min,
} from "class-validator";
import { AreaType } from "@/so/entities/rent-calculator/area-row.entity";

export class AreaRowDto {
	@ApiProperty({ enum: AreaType })
	@IsEnum(AreaType)
	areaType: AreaType;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	houseType?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	areaName?: string;

	@ApiProperty({ description: "Length in meters" })
	@IsNumber()
	@Min(0)
	lengthMeters: number;

	@ApiProperty({ description: "Width/side in meters" })
	@IsNumber()
	@Min(0)
	sideMeters: number;

	@ApiPropertyOptional({
		description:
			"Height in meters (required for MEZZANINE, BASEMENT_AREA, STORE)",
	})
	@IsOptional()
	@IsNumber()
	heightMeters?: number;

	@ApiPropertyOptional()
	@IsOptional()
	@IsInt()
	sortOrder?: number;
}
