import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsDateString, IsOptional, IsUUID } from "class-validator";

export type LocalizedText = string | { am?: string; en?: string };

export class RecordPeriodTotals {
	@ApiProperty({ example: 0 })
	today: number;

	@ApiProperty({ example: 2 })
	thisWeek: number;

	@ApiProperty({ example: 8 })
	thisMonth: number;

	@ApiProperty({ example: 34 })
	allTime: number;
}

export class RecordDirectionTotals {
	@ApiProperty({ type: RecordPeriodTotals })
	incoming: RecordPeriodTotals;

	@ApiProperty({ type: RecordPeriodTotals })
	outgoing: RecordPeriodTotals;
}

export class SectorRecordReport {
	@ApiProperty({ format: "uuid" })
	sectorId: string;

	@ApiProperty({
		oneOf: [{ type: "string" }, { type: "object" }],
		example: { en: "Mayor Office", am: "ከንቲባ ጽ/ቤት" },
	})
	sectorName: LocalizedText;

	@ApiPropertyOptional({ format: "uuid", nullable: true })
	groupId?: string | null;

	@ApiPropertyOptional({
		oneOf: [{ type: "string" }, { type: "object" }],
		nullable: true,
		example: { en: "Records Team", am: "መዝገብ ቡድን" },
	})
	groupName?: LocalizedText | null;

	@ApiProperty({ type: RecordPeriodTotals })
	incoming: RecordPeriodTotals;

	@ApiProperty({ type: RecordPeriodTotals })
	outgoing: RecordPeriodTotals;

	@ApiProperty({
		type: RecordDirectionTotals,
		description:
			"Rollup of all descendant positions (children, grandchildren, ...). Excludes this row's own counts.",
	})
	childrenTotal: RecordDirectionTotals;
}

export class SectorReportResponse {
	@ApiProperty({ type: [SectorRecordReport] })
	items: SectorRecordReport[];
}

export class SectorReportFilters {
	@ApiPropertyOptional({ format: "uuid" })
	@IsOptional()
	@IsUUID()
	sectorId?: string;

	@ApiPropertyOptional({ format: "uuid" })
	@IsOptional()
	@IsUUID()
	groupId?: string;

	@ApiPropertyOptional({
		type: String,
		format: "date",
		example: "2026-01-01",
	})
	@IsOptional()
	@IsDateString()
	from?: string;

	@ApiPropertyOptional({
		type: String,
		format: "date",
		example: "2026-12-31",
	})
	@IsOptional()
	@IsDateString()
	to?: string;
}

export class UnitSectorReportFilters {
	@ApiPropertyOptional({ format: "uuid" })
	@IsOptional()
	@IsUUID()
	groupId?: string;

	@ApiPropertyOptional({
		type: String,
		format: "date",
		example: "2026-01-01",
	})
	@IsOptional()
	@IsDateString()
	from?: string;

	@ApiPropertyOptional({
		type: String,
		format: "date",
		example: "2026-12-31",
	})
	@IsOptional()
	@IsDateString()
	to?: string;
}

export class PositionSectorReportFilters {
	@ApiProperty({ format: "uuid" })
	@IsUUID()
	positionId: string;

	@ApiPropertyOptional({
		type: String,
		format: "date",
		example: "2026-01-01",
	})
	@IsOptional()
	@IsDateString()
	from?: string;

	@ApiPropertyOptional({
		type: String,
		format: "date",
		example: "2026-12-31",
	})
	@IsOptional()
	@IsDateString()
	to?: string;
}

export class UnitPositionSectorReportFilters {
	@ApiPropertyOptional({
		type: String,
		format: "date",
		example: "2026-01-01",
	})
	@IsOptional()
	@IsDateString()
	from?: string;

	@ApiPropertyOptional({
		type: String,
		format: "date",
		example: "2026-12-31",
	})
	@IsOptional()
	@IsDateString()
	to?: string;
}
