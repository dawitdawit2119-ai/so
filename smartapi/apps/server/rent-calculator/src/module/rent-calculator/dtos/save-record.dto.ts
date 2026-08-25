import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsArray,
	IsEnum,
	IsInt,
	IsNumber,
	IsOptional,
	IsString,
	ValidateNested,
} from "class-validator";
import { PropertyType } from "@/so/entities/rent-calculator/property-record.entity";
import { AreaRowDto } from "./area-row.dto";

export class HousingScoreDto {
	@ApiProperty()
	@IsInt()
	categoryNumber: number;

	@ApiProperty()
	@IsString()
	categoryName: string;

	@ApiProperty()
	selectedMaterials: { name: string; coefficient: number }[];

	@ApiProperty()
	@IsNumber()
	givenPoints: number;

	@ApiProperty()
	@IsNumber()
	categoryWeight: number;
}

export class SaveRecordDto {
	@ApiProperty({ enum: PropertyType })
	@IsEnum(PropertyType)
	propertyType: PropertyType;

	@ApiProperty()
	@IsString()
	subCity: string;

	@ApiProperty()
	@IsString()
	wereda: string;

	@ApiProperty()
	@IsString()
	kebele: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	houseNumber?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	block?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	parcel?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	mapNumber?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	buildingName?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	localityName?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsNumber()
	compoundAreaTitle?: number;

	@ApiPropertyOptional()
	@IsOptional()
	@IsNumber()
	compoundAreaAerial?: number;

	@ApiPropertyOptional()
	@IsOptional()
	@IsNumber()
	coordinateX?: number;

	@ApiPropertyOptional()
	@IsOptional()
	@IsNumber()
	coordinateY?: number;

	@ApiPropertyOptional()
	@IsOptional()
	@IsInt()
	areaGrade?: number;

	@ApiPropertyOptional()
	@IsOptional()
	@IsNumber()
	areaC1?: number;

	@ApiPropertyOptional()
	@IsOptional()
	@IsInt()
	housingGrade?: number;

	@ApiPropertyOptional()
	@IsOptional()
	@IsNumber()
	housingC2?: number;

	@ApiProperty()
	@IsInt()
	floorNumber: number;

	@ApiPropertyOptional()
	@IsOptional()
	@IsNumber()
	floorFactor?: number;

	@ApiPropertyOptional()
	@IsOptional()
	@IsNumber()
	totalPhysicalArea?: number;

	@ApiPropertyOptional()
	@IsOptional()
	@IsNumber()
	totalRentalEstimationArea?: number;

	@ApiPropertyOptional()
	@IsOptional()
	@IsNumber()
	baseRate?: number;

	@ApiProperty()
	@IsNumber()
	monthlyRentUSD: number;

	@ApiProperty()
	@IsNumber()
	monthlyRentETB: number;

	@ApiPropertyOptional({ type: [AreaRowDto] })
	@IsOptional()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => AreaRowDto)
	areaRows?: AreaRowDto[];

	@ApiPropertyOptional({ type: [HousingScoreDto] })
	@IsOptional()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => HousingScoreDto)
	housingScores?: HousingScoreDto[];
}
