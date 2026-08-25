import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { EPlanTimeframe } from "@/so/utils/enums/performance/plan.enum";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class OkrDashboardProgressStatusResponseDto {
	@ApiProperty()
	status: string;

	@ApiProperty()
	total: string;
}

export class OkrDashboardSumResponseDto {
	@ApiProperty({ nullable: true })
	sum: string | null;
}

export class OkrDashboardCountResponseDto {
	@ApiProperty()
	count: string;
}

export class OkrDashboardGoalProgressItemResponseDto {
	@ApiProperty()
	createdAt: Date;

	@ApiProperty()
	updatedAt: Date;

	@ApiProperty()
	amharicCreatedAt: string;

	@ApiProperty()
	amharicUpdatedAt: string;

	@ApiProperty()
	createdById: string;

	@ApiProperty()
	updatedById: string;

	@ApiProperty()
	id: string;

	@ApiProperty({ type: LocaleValidationDto })
	name: LocaleValidationDto;

	@ApiPropertyOptional({ type: LocaleValidationDto, nullable: true })
	description: LocaleValidationDto | null;

	@ApiProperty()
	planYearId: string;

	@ApiProperty()
	positionId: string;

	@ApiProperty()
	weight: string;

	@ApiProperty()
	currentWeight: string;

	@ApiProperty({ nullable: true })
	Progress: number | null;
}

export class OkrDashboardMajorTaskProgressItemResponseDto {
	@ApiProperty()
	createdAt: Date;

	@ApiProperty()
	updatedAt: Date;

	@ApiProperty()
	amharicCreatedAt: string;

	@ApiProperty()
	amharicUpdatedAt: string;

	@ApiProperty()
	createdById: string;

	@ApiProperty()
	updatedById: string;

	@ApiProperty()
	id: string;

	@ApiProperty({ type: LocaleValidationDto })
	name: LocaleValidationDto;

	@ApiPropertyOptional({ type: LocaleValidationDto, nullable: true })
	description: LocaleValidationDto | null;

	@ApiProperty()
	goalId: string;

	@ApiProperty()
	weight: string;

	@ApiProperty()
	weightFromPlanYear: string;

	@ApiProperty()
	currentWeight: string;

	@ApiProperty()
	currentWeightFromPlanYear: string;

	@ApiProperty({ nullable: true })
	Progress: number | null;
}

export class OkrGoalPositionProgressItemResponseDto {
	@ApiProperty()
	positionId: string;

	@ApiProperty({ type: LocaleValidationDto })
	name: LocaleValidationDto;

	@ApiProperty()
	positionTypeKey: string;

	@ApiProperty()
	goalCount: string;

	@ApiProperty({ nullable: true })
	weightSum: string | null;

	@ApiProperty({ nullable: true })
	currentWeightSum: string | null;

	@ApiProperty({ nullable: true })
	Progress: number | null;
}

export class OkrGoalOrgSummaryResponseDto {
	@ApiProperty({
		nullable: true,
		description: "Weighted org progress % (sum achieved / sum planned).",
	})
	overallProgressPercent: number | null;

	@ApiProperty({
		nullable: true,
		description: "Simple average of per-position progress % (summary view).",
	})
	averagePositionProgressPercent: number | null;

	@ApiProperty()
	totalGoalCount: string;

	@ApiProperty()
	totalPositionCount: string;

	@ApiProperty({ nullable: true })
	totalAchievementSum: string | null;
}

export class OkrDashboardAppliedFilterResponseDto {
	@ApiProperty()
	planYearId: string;

	@ApiPropertyOptional()
	contextPositionId?: string;

	@ApiPropertyOptional()
	positionId?: string;

	@ApiPropertyOptional()
	parentPositionId?: string;

	@ApiPropertyOptional()
	employeePositionId?: string;

	@ApiPropertyOptional()
	employeeId?: string;

	@ApiPropertyOptional({ enum: EPlanTimeframe })
	timeframe?: EPlanTimeframe;

	@ApiPropertyOptional()
	year?: number;

	@ApiPropertyOptional()
	month?: number;

	@ApiPropertyOptional()
	week?: number;

	@ApiPropertyOptional()
	quarter?: number;

	@ApiPropertyOptional()
	monthFrom?: number;

	@ApiPropertyOptional()
	monthTo?: number;
}

export class OkrDeputyDashboardResponseDto {
	@ApiProperty({ enum: ["summary", "position"] })
	view: "summary" | "position";

	@ApiPropertyOptional({
		description: "Set when drilling into one position via positionId.",
	})
	selectedPositionId?: string;

	@ApiProperty({ type: OkrDashboardAppliedFilterResponseDto })
	appliedFilter: OkrDashboardAppliedFilterResponseDto;

	@ApiProperty({ type: OkrGoalOrgSummaryResponseDto })
	orgSummary: OkrGoalOrgSummaryResponseDto;

	@ApiProperty({ type: [OkrDashboardProgressStatusResponseDto] })
	overallGoalProgress: OkrDashboardProgressStatusResponseDto[];

	@ApiProperty({ type: [OkrDashboardSumResponseDto] })
	overallGoalAchievements: OkrDashboardSumResponseDto[];

	@ApiProperty({ type: [OkrDashboardCountResponseDto] })
	goalCount: OkrDashboardCountResponseDto[];

	@ApiProperty({ type: [OkrDashboardCountResponseDto] })
	majorTaskCount: OkrDashboardCountResponseDto[];

	@ApiProperty({ type: [OkrDashboardCountResponseDto] })
	detailTaskCount: OkrDashboardCountResponseDto[];

	@ApiProperty({ type: [OkrDashboardCountResponseDto] })
	positionCount: OkrDashboardCountResponseDto[];

	@ApiProperty({
		type: [OkrGoalPositionProgressItemResponseDto],
		description:
			"Per-position comparison. Populated when view is summary (no positionId).",
	})
	positionProgress: OkrGoalPositionProgressItemResponseDto[];

	@ApiProperty({
		type: [OkrDashboardGoalProgressItemResponseDto],
		description:
			"Populated when view is position (positionId query param set).",
	})
	goals: OkrDashboardGoalProgressItemResponseDto[];

	@ApiProperty({
		type: [OkrDashboardMajorTaskProgressItemResponseDto],
		description:
			"Populated when view is position (positionId query param set).",
	})
	majorTaskProgress: OkrDashboardMajorTaskProgressItemResponseDto[];
}

/** Director dashboard shares the same response shape as deputy. */
export class OkrDirectorDashboardResponseDto extends OkrDeputyDashboardResponseDto {}

export class OkrTeamLeadDetailTaskProgressItemResponseDto {
	@ApiProperty()
	createdAt: Date;

	@ApiProperty()
	updatedAt: Date;

	@ApiProperty()
	amharicCreatedAt: string;

	@ApiProperty()
	amharicUpdatedAt: string;

	@ApiProperty()
	createdById: string;

	@ApiProperty()
	updatedById: string;

	@ApiProperty()
	id: string;

	@ApiProperty({ type: LocaleValidationDto })
	name: LocaleValidationDto;

	@ApiPropertyOptional({ type: LocaleValidationDto, nullable: true })
	description: LocaleValidationDto | null;

	@ApiProperty()
	majorTaskId: string;

	@ApiPropertyOptional({ nullable: true })
	majorTaskName?: object | null;

	@ApiProperty()
	weight: string;

	@ApiProperty()
	weightFromPlanYear: string;

	@ApiProperty()
	measuredBy: string;

	@ApiProperty()
	currentWeight: string;

	@ApiProperty()
	currentWeightFromPlanYear: string;

	@ApiProperty()
	goalId: string;

	@ApiPropertyOptional({ nullable: true })
	goalName?: object | null;

	@ApiProperty()
	planYearId: string;

	@ApiProperty()
	positionId: string;

	@ApiPropertyOptional({
		nullable: true,
		description: "Nested major task object for richer dashboard clients.",
	})
	majorTask?: {
		id: string;
		name: object;
	} | null;

	@ApiPropertyOptional({
		nullable: true,
		description: "Nested goal object for richer dashboard clients.",
	})
	goal?: {
		id: string;
		name: object;
		planYearId: string;
		positionId: string;
	} | null;

	@ApiProperty({ nullable: true })
	Progress: number | null;
}

export class OkrTeamLeadEmployeeProgressItemResponseDto {
	@ApiProperty()
	employeeId: string;

	@ApiProperty({ type: LocaleValidationDto })
	name: LocaleValidationDto;

	@ApiProperty({ nullable: true })
	weightFromPlanYearSum: string | null;

	@ApiProperty({ nullable: true })
	currentWeightFromPlanYearSum: string | null;

	@ApiProperty({ nullable: true })
	Progress: number | null;
}

export class OkrTeamLeadTeamSummaryResponseDto {
	@ApiProperty({
		nullable: true,
		description: "Weighted team progress % (sum achieved / sum planned).",
	})
	overallProgressPercent: number | null;

	@ApiProperty({
		nullable: true,
		description: "Simple average of per-employee progress % (summary view).",
	})
	averageEmployeeProgressPercent: number | null;

	@ApiProperty()
	totalDetailTaskCount: string;

	@ApiProperty()
	totalEmployeeCount: string;
}

export class OkrTeamLeadProgressOnMonthItemResponseDto {
	@ApiProperty()
	createdAt: Date;

	@ApiProperty()
	updatedAt: Date;

	@ApiProperty()
	amharicCreatedAt: string;

	@ApiProperty()
	amharicUpdatedAt: string;

	@ApiProperty()
	createdById: string;

	@ApiProperty()
	updatedById: string;

	@ApiProperty()
	id: string;

	@ApiProperty()
	detailTaskId: string;

	@ApiProperty()
	timeframe: string;

	@ApiProperty()
	year: number;

	@ApiProperty()
	month: number;

	@ApiProperty({ nullable: true })
	week: number | null;

	@ApiProperty({ nullable: true })
	day: number | null;

	@ApiProperty({ nullable: true })
	numberOfWeek: number | null;

	@ApiProperty()
	startDate: Date;

	@ApiProperty()
	amharicStartDate: string;

	@ApiProperty()
	endDate: Date;

	@ApiProperty()
	amharicEndDate: string;

	@ApiProperty()
	expectedValue: string;

	@ApiProperty()
	currentValue: string;

	@ApiProperty({ nullable: true })
	parentId: string | null;

	@ApiProperty()
	detailTaskParticipantId: string;

	@ApiProperty()
	goalId: string;

	@ApiPropertyOptional({ nullable: true })
	detailTaskName?: object | null;

	@ApiPropertyOptional({ nullable: true })
	majorTaskId?: string | null;

	@ApiPropertyOptional({ nullable: true })
	majorTaskName?: object | null;

	@ApiPropertyOptional({ nullable: true })
	goalName?: object | null;

	@ApiProperty()
	planYearId: string;

	@ApiProperty()
	positionId: string;

	@ApiPropertyOptional({
		nullable: true,
		description: "Nested detail task object for richer dashboard clients.",
	})
	detailTask?: {
		id: string;
		name: object;
		majorTaskId: string;
	} | null;

	@ApiPropertyOptional({
		nullable: true,
		description: "Nested major task object for richer dashboard clients.",
	})
	majorTask?: {
		id: string;
		name: object;
		goalId: string;
	} | null;

	@ApiPropertyOptional({
		nullable: true,
		description: "Nested goal object for richer dashboard clients.",
	})
	goal?: {
		id: string;
		name: object;
		planYearId: string;
		positionId: string;
	} | null;
}

export class OkrTeamLeadDetailTaskOverallProgressResponseDto {
	@ApiProperty({ nullable: true })
	Progress: number | null;
}

export class OkrTeamLeadDashboardResponseDto {
	@ApiProperty({ enum: ["summary", "employee"] })
	view: "summary" | "employee";

	@ApiPropertyOptional()
	selectedEmployeeId?: string;

	@ApiProperty({ type: OkrDashboardAppliedFilterResponseDto })
	appliedFilter: OkrDashboardAppliedFilterResponseDto;

	@ApiProperty({ type: OkrTeamLeadTeamSummaryResponseDto })
	teamSummary: OkrTeamLeadTeamSummaryResponseDto;

	@ApiProperty({ type: [OkrDashboardProgressStatusResponseDto] })
	detailTaskStatusProgress: OkrDashboardProgressStatusResponseDto[];

	@ApiProperty({ type: [OkrTeamLeadDetailTaskOverallProgressResponseDto] })
	detailTaskOverallProgress: OkrTeamLeadDetailTaskOverallProgressResponseDto[];

	@ApiProperty({ type: [OkrDashboardCountResponseDto] })
	detailTaskCount: OkrDashboardCountResponseDto[];

	@ApiProperty({ type: [OkrDashboardCountResponseDto] })
	positionsCount: OkrDashboardCountResponseDto[];

	@ApiProperty({
		type: [OkrTeamLeadDetailTaskProgressItemResponseDto],
		description:
			"Populated when view is employee (employeeId query param set).",
	})
	detailTaskProgress: OkrTeamLeadDetailTaskProgressItemResponseDto[];

	@ApiProperty({
		type: [OkrTeamLeadEmployeeProgressItemResponseDto],
		description:
			"Per-employee comparison table. Populated when view is summary (no employeeId).",
	})
	employeeProgress: OkrTeamLeadEmployeeProgressItemResponseDto[];

	@ApiProperty({
		type: [OkrTeamLeadProgressOnMonthItemResponseDto],
		description:
			"Populated when view is employee (employeeId query param set).",
	})
	progressOnMonths: OkrTeamLeadProgressOnMonthItemResponseDto[];
}

export class OkrEmployeeDashboardSummaryResponseDto {
	@ApiProperty({ nullable: true })
	overallProgressPercent: number | null;

	@ApiProperty()
	totalDetailTaskCount: string;

	@ApiProperty()
	totalAchievementSum: string;
}

export class OkrEmployeeDashboardResponseDto {
	@ApiProperty({ type: OkrDashboardAppliedFilterResponseDto })
	appliedFilter: OkrDashboardAppliedFilterResponseDto;

	@ApiProperty({ type: OkrEmployeeDashboardSummaryResponseDto })
	employeeSummary: OkrEmployeeDashboardSummaryResponseDto;

	@ApiProperty({ type: [OkrDashboardProgressStatusResponseDto] })
	detailTaskStatusProgress: OkrDashboardProgressStatusResponseDto[];

	@ApiProperty({ type: [OkrDashboardCountResponseDto] })
	detailTaskCount: OkrDashboardCountResponseDto[];

	@ApiProperty({ type: [OkrTeamLeadDetailTaskProgressItemResponseDto] })
	detailTaskProgress: OkrTeamLeadDetailTaskProgressItemResponseDto[];

	@ApiProperty({ type: [OkrDashboardSumResponseDto] })
	achievementTotal: OkrDashboardSumResponseDto[];

	@ApiProperty({ type: [OkrTeamLeadProgressOnMonthItemResponseDto] })
	progressOnMonths: OkrTeamLeadProgressOnMonthItemResponseDto[];
}
