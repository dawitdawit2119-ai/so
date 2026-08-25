import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsInt, IsOptional, IsString, Min } from "class-validator";
import { Type } from "class-transformer";
import { PropertyType } from "@/so/entities/rent-calculator/property-record.entity";

export class RentCalculatorQueryDto {
	@ApiPropertyOptional({ default: 0 })
	@IsOptional()
	@Type(() => Number)
	@IsInt()
	@Min(0)
	skip?: number;

	@ApiPropertyOptional({ default: 20 })
	@IsOptional()
	@Type(() => Number)
	@IsInt()
	@Min(1)
	take?: number;

	@ApiPropertyOptional({ enum: PropertyType })
	@IsOptional()
	@IsEnum(PropertyType)
	propertyType?: PropertyType;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	subCity?: string;
}
