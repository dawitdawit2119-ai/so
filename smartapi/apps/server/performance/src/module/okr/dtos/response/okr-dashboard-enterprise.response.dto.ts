import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class OkrDashboardEnterpriseMetaDto {
	@ApiProperty()
	planYearId: string;

	@ApiPropertyOptional()
	contextPositionId?: string;

	@ApiPropertyOptional()
	page?: number;

	@ApiPropertyOptional()
	limit?: number;

	@ApiPropertyOptional()
	total?: number;
}

export class OkrDashboardExecutiveOverviewDto {
	@ApiProperty()
	weightedProgressPercent: number;

	@ApiProperty()
	unweightedAverageProgressPercent: number;

	@ApiProperty()
	expectationSum: number;

	@ApiProperty()
	achievementSum: number;

	@ApiProperty()
	notStartedCount: number;

	@ApiProperty()
	inProgressCount: number;

	@ApiProperty()
	completedCount: number;
}

export class OkrDashboardTrendPointDto {
	@ApiProperty()
	year: number;

	@ApiPropertyOptional({ nullable: true })
	month: number | null;

	@ApiProperty()
	expectationSum: number;

	@ApiProperty()
	achievementSum: number;

	@ApiProperty()
	progressPercent: number;
}

export class OkrDashboardRankingRowDto {
	@ApiPropertyOptional()
	employeeId?: string;

	@ApiPropertyOptional()
	positionId?: string;

	@ApiPropertyOptional()
	employeePositionId?: string;

	@ApiProperty()
	id: string;

	@ApiProperty()
	name: object;

	@ApiPropertyOptional()
	positionName?: object;

	@ApiPropertyOptional()
	employeeName?: object;

	@ApiProperty()
	expectationSum: number;

	@ApiProperty()
	achievementSum: number;

	@ApiProperty()
	progressPercent: number;

	@ApiPropertyOptional()
	progress?: number;

	@ApiPropertyOptional()
	detailTaskCount?: number;
}

export class OkrDashboardAccountabilityOverviewDto {
	@ApiProperty()
	overdueCount: number;

	@ApiProperty()
	atRiskCount: number;

	@ApiProperty()
	unassignedCount: number;

	@ApiProperty()
	blockedCount: number;
}

export class OkrDashboardReviewCadenceDto {
	@ApiProperty()
	weeklyExpectationRows: number;

	@ApiProperty()
	monthlyExpectationRows: number;

	@ApiProperty()
	staleRows: number;

	@ApiProperty()
	staleRatioPercent: number;
}

export class OkrDashboardGoalHealthDto {
	@ApiProperty()
	goalsWithoutMajorTasks: number;

	@ApiProperty()
	goalsWithoutDetailTasks: number;

	@ApiProperty()
	goalsWithoutRecentUpdates: number;
}

export class OkrDashboardWorkloadBalanceRowDto {
	@ApiProperty()
	employeeId: string;

	@ApiProperty()
	employeeName: object;

	@ApiProperty()
	taskCount: number;

	@ApiProperty()
	expectationSum: number;

	@ApiProperty()
	achievementSum: number;
}

export class OkrDashboardWorkloadBalanceDto {
	@ApiProperty()
	employeeCount: number;

	@ApiProperty()
	avgTaskCount: number;

	@ApiProperty()
	taskCountVariance: number;

	@ApiProperty({ type: [OkrDashboardWorkloadBalanceRowDto] })
	rows: OkrDashboardWorkloadBalanceRowDto[];
}

export class OkrDashboardDrillThroughRowDto {
	@ApiProperty()
	expectationId: string;

	@ApiProperty()
	goal: object;

	@ApiProperty()
	majorTask: object;

	@ApiProperty()
	detailTask: object;

	@ApiPropertyOptional({ nullable: true })
	employee: object | null;

	@ApiProperty()
	timePeriod: object;

	@ApiProperty()
	expectationValue: number;

	@ApiProperty()
	achievementValue: number;

	@ApiProperty()
	delta: number;
}

export class OkrDashboardExportRowDto extends OkrDashboardDrillThroughRowDto {
	@ApiPropertyOptional({ nullable: true })
	position: object | null;
}

export class OkrDashboardValidationWeightViolationDto {
	@ApiProperty()
	parentType: string;

	@ApiProperty()
	parentId: string;

	@ApiProperty()
	parentName: object;

	@ApiProperty()
	actualWeightSum: number;

	@ApiProperty()
	expectedWeightSum: number;
}

export class OkrDashboardValidationReportDto {
	@ApiProperty()
	completenessScorePercent: number;

	@ApiProperty()
	goalsWithoutMajorTasks: number;

	@ApiProperty()
	majorTasksWithoutDetailTasks: number;

	@ApiProperty()
	detailTasksWithoutParticipants: number;

	@ApiProperty()
	detailTasksWithoutExpectations: number;

	@ApiProperty()
	weightViolationCount: number;

	@ApiProperty({ type: [OkrDashboardValidationWeightViolationDto] })
	weightViolations: OkrDashboardValidationWeightViolationDto[];
}

export class OkrDashboardScopeLabelDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	name: object;
}

export class OkrDashboardDrillScopeLabelsDto {
	@ApiPropertyOptional({ type: OkrDashboardScopeLabelDto, nullable: true })
	team?: OkrDashboardScopeLabelDto | null;

	@ApiPropertyOptional({ type: OkrDashboardScopeLabelDto, nullable: true })
	employee?: OkrDashboardScopeLabelDto | null;

	@ApiPropertyOptional({ type: OkrDashboardScopeLabelDto, nullable: true })
	goal?: OkrDashboardScopeLabelDto | null;

	@ApiPropertyOptional({ type: OkrDashboardScopeLabelDto, nullable: true })
	majorTask?: OkrDashboardScopeLabelDto | null;

	@ApiPropertyOptional({ type: OkrDashboardScopeLabelDto, nullable: true })
	detailTask?: OkrDashboardScopeLabelDto | null;
}
