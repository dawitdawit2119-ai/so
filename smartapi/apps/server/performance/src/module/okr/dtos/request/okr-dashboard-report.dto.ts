import { EPlanTimeframe } from "@/so/utils/enums/performance/plan.enum";
import { ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
	IsEnum,
	IsIn,
	IsInt,
	IsOptional,
	IsString,
	IsUUID,
	Max,
	Min,
} from "class-validator";
import { stripSurroundingQuotes } from "./okr-dashboard-plan-year-param.dto";

export enum EDashboardSortOrder {
	ASC = "asc",
	DESC = "desc",
}

export enum EDashboardSortBy {
	PROGRESS = "progress",
	EXPECTATION = "expectation",
	ACHIEVEMENT = "achievement",
	NAME = "name",
	CREATED_AT = "createdAt",
}

export enum EDashboardTaskStatus {
	NOT_STARTED = "notStarted",
	IN_PROGRESS = "inProgress",
	COMPLETED = "completed",
}

export class OkrDashboardReportQueryDto {
	@ApiPropertyOptional({
		description:
			"Root position to view dashboard hierarchy from. Must be the caller position or a descendant of it.",
	})
	@Transform(stripSurroundingQuotes)
	@IsUUID()
	@IsOptional()
	contextPositionId?: string;

	@ApiPropertyOptional({
		description:
			"Drill into one position's goals and major tasks. Omit for org summary (deputy: directors; director: team leads and employees).",
	})
	@Transform(stripSurroundingQuotes)
	@IsUUID()
	@IsOptional()
	positionId?: string;

	@ApiPropertyOptional({
		description: "Filter by a direct child team position (team lead).",
	})
	@Transform(stripSurroundingQuotes)
	@IsUUID()
	@IsOptional()
	teamPositionId?: string;

	@ApiPropertyOptional({
		description: "Filter by goal id.",
	})
	@Transform(stripSurroundingQuotes)
	@IsUUID()
	@IsOptional()
	goalId?: string;

	@ApiPropertyOptional({
		description: "Filter by major task id.",
	})
	@Transform(stripSurroundingQuotes)
	@IsUUID()
	@IsOptional()
	majorTaskId?: string;

	@ApiPropertyOptional({
		description: "Filter by detail task id.",
	})
	@Transform(stripSurroundingQuotes)
	@IsUUID()
	@IsOptional()
	detailTaskId?: string;

	@ApiPropertyOptional({
		description:
			"Drill into tasks for a specific employee-position assignment (alternative to employeeId).",
	})
	@Transform(stripSurroundingQuotes)
	@IsUUID()
	@IsOptional()
	employeePositionId?: string;

	@ApiPropertyOptional({
		description:
			"When set, returns task-level and monthly detail for that employee. Omit for team summary (averages, totals, per-employee comparison).",
	})
	@Transform(stripSurroundingQuotes)
	@IsUUID()
	@IsOptional()
	employeeId?: string;

	@ApiPropertyOptional({
		enum: EPlanTimeframe,
		description:
			"Filter metrics to expectations in this timeframe (e.g. monthly, weekly). Omit for full plan-year rollup.",
	})
	@IsEnum(EPlanTimeframe)
	@IsOptional()
	timeframe?: EPlanTimeframe;

	@ApiPropertyOptional({
		description: "Ethiopian calendar year for the timeframe filter.",
	})
	@Type(() => Number)
	@IsInt()
	@IsOptional()
	year?: number;

	@ApiPropertyOptional({
		description:
			"Plan-year month (1–12, Hamle=1 … Sene=12) when timeframe is monthly or weekly. Same numbering as expectation.month.",
	})
	@Type(() => Number)
	@IsInt()
	@IsOptional()
	@Min(1)
	@Max(13)
	month?: number;

	@ApiPropertyOptional({
		description: "Week number when timeframe is weekly.",
	})
	@Type(() => Number)
	@IsInt()
	@IsOptional()
	@Min(1)
	week?: number;

	@ApiPropertyOptional({
		description: "Quarter number (1-4) for quarterly view convenience.",
	})
	@Type(() => Number)
	@IsInt()
	@IsOptional()
	@Min(1)
	@Max(4)
	quarter?: number;

	@ApiPropertyOptional({
		description:
			"Ethiopian month range start (1-13). Use with monthTo for 6/9 month windows.",
	})
	@Type(() => Number)
	@IsInt()
	@IsOptional()
	@Min(1)
	@Max(13)
	monthFrom?: number;

	@ApiPropertyOptional({
		description:
			"Ethiopian month range end (1-13). Use with monthFrom for 6/9 month windows.",
	})
	@Type(() => Number)
	@IsInt()
	@IsOptional()
	@Min(1)
	@Max(13)
	monthTo?: number;

	@ApiPropertyOptional({
		description: "Page number for list-like card endpoints.",
		default: 1,
	})
	@Type(() => Number)
	@IsInt()
	@IsOptional()
	@Min(1)
	page?: number;

	@ApiPropertyOptional({
		description: "Items per page for list-like card endpoints.",
		default: 20,
	})
	@Type(() => Number)
	@IsInt()
	@IsOptional()
	@Min(1)
	@Max(200)
	limit?: number;

	@ApiPropertyOptional({
		enum: EDashboardSortBy,
		description: "Sort field for list-like card endpoints.",
	})
	@IsEnum(EDashboardSortBy)
	@IsOptional()
	sortBy?: EDashboardSortBy;

	@ApiPropertyOptional({
		enum: EDashboardSortOrder,
		description: "Sort direction for list-like card endpoints.",
	})
	@IsEnum(EDashboardSortOrder)
	@IsOptional()
	sortOrder?: EDashboardSortOrder;

	@ApiPropertyOptional({
		description: "Text search for list endpoints (name-based).",
	})
	@IsString()
	@IsOptional()
	search?: string;

	@ApiPropertyOptional({
		enum: EDashboardTaskStatus,
		description: "Filter detail-task status buckets.",
	})
	@IsEnum(EDashboardTaskStatus)
	@IsOptional()
	status?: EDashboardTaskStatus;

	@ApiPropertyOptional({
		description: "Limit top N performers.",
	})
	@Type(() => Number)
	@IsInt()
	@IsOptional()
	@Min(1)
	@Max(100)
	top?: number;

	@ApiPropertyOptional({
		description:
			"Comma-separated card keys for partial dashboard fetch (e.g. orgSummary,positionProgress).",
	})
	@IsString()
	@IsOptional()
	sections?: string;

	@ApiPropertyOptional({
		description:
			"Optional explicit dashboard role override. Restricted by scope validation.",
	})
	@IsOptional()
	@IsIn(["deputy", "director", "teamLead", "employee"])
	dashboardRoleOverride?: "deputy" | "director" | "teamLead" | "employee";
}
