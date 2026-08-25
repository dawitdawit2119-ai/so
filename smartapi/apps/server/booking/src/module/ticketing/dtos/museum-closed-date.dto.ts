import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsDateString, IsOptional, IsString, IsUUID } from "class-validator";
import { IsTimeString } from "@/so/utils/decorators/is-time-string.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { MuseumClosedDate } from "@/so/entities/ticketing/museum-closed-date.entity";

export class CreateMuseumClosedDateDto {
	@ApiProperty({ description: "Closed Date", format: "date" })
	@IsString()
	@IsDateString()
	date: string;

	@ApiProperty({ example: "09:30" })
	@IsString()
	@IsTimeString()
	startTime: string;

	@ApiProperty({ example: "17:00" })
	@IsString()
	@IsTimeString()
	endTime: string;
}

export class UpdateMuseumClosedDateDto {
	@ApiProperty({ description: "Closed Date", format: "date" })
	@IsString()
	@IsDateString()
	date: string;

	@ApiProperty({ example: "09:30" })
	@IsString()
	@IsTimeString()
	startTime: string;

	@ApiProperty({ example: "17:00" })
	@IsString()
	@IsTimeString()
	endTime: string;
}

export class MuseumClosedDateQueryDto extends QueryParamsDto<MuseumClosedDate> {
	@ApiPropertyOptional({
		example: "2025-08-01",
		description: "Filter closed dates from this date (inclusive)",
	})
	@IsOptional()
	@IsDateString()
	fromDate?: string;

	@ApiPropertyOptional({
		example: "2025-08-31",
		description: "Filter closed dates until this date (inclusive)",
	})
	@IsOptional()
	@IsDateString()
	toDate?: string;
}

export class MuseumClosedDateResponseDto {
	@ApiProperty()
	@IsDateString()
	date: Date;

	@ApiProperty({ example: "09:30" })
	startTime: string;

	@ApiProperty({ example: "17:00" })
	endTime: string;
}
