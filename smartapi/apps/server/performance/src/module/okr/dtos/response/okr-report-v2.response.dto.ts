import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	OkrDashboardCountResponseDto,
	OkrDashboardProgressStatusResponseDto,
	OkrDashboardSumResponseDto,
} from "../../utils/types/okr-dashboard-report.response.dto";

export class OkrV2GoalListItemResponseDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	name: object;

	@ApiProperty()
	planYearId: string;

	@ApiProperty()
	positionId: string;

	@ApiProperty()
	weight: string;

	@ApiProperty()
	currentWeight: string;

	@ApiPropertyOptional({ nullable: true })
	Progress: number | null;
}

export class OkrV2MajorTaskListItemResponseDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	name: object;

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

	@ApiPropertyOptional({ nullable: true })
	Progress: number | null;
}

export class OkrV2TeamProgressItemResponseDto {
	@ApiPropertyOptional({ nullable: true })
	parentPositionId: string | null;

	@ApiPropertyOptional({ nullable: true })
	parentPositionName: string | null;

	@ApiPropertyOptional({ nullable: true })
	weightFromPlanYearSum: string | null;

	@ApiPropertyOptional({ nullable: true })
	currentWeightFromPlanYearSum: string | null;
}

export class OkrV2EmployeeProgressItemResponseDto {
	@ApiPropertyOptional({ nullable: true })
	employeeId: string | null;

	@ApiPropertyOptional({ nullable: true })
	employeeName: string | null;

	@ApiPropertyOptional({ nullable: true })
	weightFromPlanYearSum: string | null;

	@ApiPropertyOptional({ nullable: true })
	currentWeightFromPlanYearSum: string | null;
}

export class OkrV2ProgressOnMonthDetailTaskDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	name: object;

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
}

export class OkrV2ProgressOnMonthMajorTaskDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	name: object;

	@ApiProperty()
	weight: string;

	@ApiProperty()
	weightFromPlanYear: string;

	@ApiProperty()
	currentWeight: string;

	@ApiProperty()
	currentWeightFromPlanYear: string;
}

export class OkrV2ProgressOnMonthGoalDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	name: object;

	@ApiProperty()
	planYearId: string;

	@ApiProperty()
	positionId: string;

	@ApiProperty()
	weight: string;

	@ApiProperty()
	currentWeight: string;
}

export class OkrV2ProgressOnMonthEmployeePositionDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	employeeId: string;

	@ApiProperty()
	positionId: string;
}

export class OkrV2ProgressOnMonthPositionDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	name: object;

	@ApiProperty()
	key: string;
}

export class OkrV2ProgressOnMonthItemResponseDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	detailTaskId: string;

	@ApiProperty()
	year: number;

	@ApiProperty()
	month: number;

	@ApiProperty()
	startDate: Date;

	@ApiProperty()
	endDate: Date;

	@ApiProperty()
	expectedValue: string;

	@ApiProperty()
	currentValue: string;

	@ApiPropertyOptional({ nullable: true })
	parentId: string | null;

	@ApiProperty()
	detailTaskParticipantId: string;

	@ApiProperty({ type: OkrV2ProgressOnMonthDetailTaskDto })
	detailTask: OkrV2ProgressOnMonthDetailTaskDto;

	@ApiProperty({ type: OkrV2ProgressOnMonthMajorTaskDto })
	majorTask: OkrV2ProgressOnMonthMajorTaskDto;

	@ApiProperty({ type: OkrV2ProgressOnMonthGoalDto })
	goal: OkrV2ProgressOnMonthGoalDto;

	@ApiProperty({ type: OkrV2ProgressOnMonthEmployeePositionDto })
	employeePosition: OkrV2ProgressOnMonthEmployeePositionDto;

	@ApiProperty({ type: OkrV2ProgressOnMonthPositionDto })
	position: OkrV2ProgressOnMonthPositionDto;
}

export class OkrV2EmployeeDetailTaskMajorTaskDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	name: object;

	@ApiProperty()
	weight: string;

	@ApiProperty()
	weightFromPlanYear: string;

	@ApiProperty()
	currentWeight: string;

	@ApiProperty()
	currentWeightFromPlanYear: string;
}

export class OkrV2EmployeeDetailTaskGoalDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	name: object;

	@ApiProperty()
	planYearId: string;

	@ApiProperty()
	positionId: string;

	@ApiProperty()
	weight: string;

	@ApiProperty()
	currentWeight: string;
}

export class OkrV2EmployeeDetailTaskEmployeePositionDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	employeeId: string;

	@ApiProperty()
	positionId: string;
}

export class OkrV2EmployeeDetailTaskEmployeeDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	name: object;
}

export class OkrV2EmployeeDetailTaskListItemResponseDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	name: object;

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

	@ApiPropertyOptional({ nullable: true })
	Progress: number | null;

	@ApiProperty({ type: OkrV2EmployeeDetailTaskMajorTaskDto })
	majorTask: OkrV2EmployeeDetailTaskMajorTaskDto;

	@ApiProperty({ type: OkrV2EmployeeDetailTaskGoalDto })
	goal: OkrV2EmployeeDetailTaskGoalDto;

	@ApiProperty({ type: OkrV2EmployeeDetailTaskEmployeePositionDto })
	employeePosition: OkrV2EmployeeDetailTaskEmployeePositionDto;

	@ApiProperty({ type: OkrV2EmployeeDetailTaskEmployeeDto })
	employee: OkrV2EmployeeDetailTaskEmployeeDto;
}

export class OkrV2EmployeeProgressOnMonthItemResponseDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	detailTaskId: string;

	@ApiProperty()
	year: number;

	@ApiProperty()
	month: number;

	@ApiProperty()
	startDate: Date;

	@ApiProperty()
	endDate: Date;

	@ApiProperty()
	expectedValue: string;

	@ApiProperty()
	currentValue: string;

	@ApiPropertyOptional({ nullable: true })
	parentId: string | null;

	@ApiProperty()
	detailTaskParticipantId: string;

	@ApiProperty({ type: OkrV2ProgressOnMonthDetailTaskDto })
	detailTask: OkrV2ProgressOnMonthDetailTaskDto;

	@ApiProperty({ type: OkrV2ProgressOnMonthMajorTaskDto })
	majorTask: OkrV2ProgressOnMonthMajorTaskDto;

	@ApiProperty({ type: OkrV2ProgressOnMonthGoalDto })
	goal: OkrV2ProgressOnMonthGoalDto;
}

export class OkrV2EmployeeDashboardResponseDto {
	@ApiProperty({ type: [OkrDashboardProgressStatusResponseDto] })
	detailTaskStatusProgress: OkrDashboardProgressStatusResponseDto[];

	@ApiProperty({ type: [OkrDashboardCountResponseDto] })
	detailTaskCount: OkrDashboardCountResponseDto[];

	@ApiProperty({ type: [OkrV2EmployeeDetailTaskListItemResponseDto] })
	detailTaskList: OkrV2EmployeeDetailTaskListItemResponseDto[];

	@ApiProperty({ type: [OkrDashboardSumResponseDto] })
	achievementTotal: OkrDashboardSumResponseDto[];

	@ApiProperty({ type: [OkrV2EmployeeProgressOnMonthItemResponseDto] })
	progressOnMonth: OkrV2EmployeeProgressOnMonthItemResponseDto[];
}

export class OkrDashboardProgressPercentageResponseDto {
	@ApiPropertyOptional({ nullable: true })
	Progress: number | null;
}

export class OkrV2TeamLeadDashboardResponseDto {
	@ApiProperty({ type: [OkrDashboardProgressStatusResponseDto] })
	detailTaskStatusProgress: OkrDashboardProgressStatusResponseDto[];

	@ApiProperty({ type: [OkrDashboardProgressPercentageResponseDto] })
	detailTaskProgress: OkrDashboardProgressPercentageResponseDto[];

	@ApiProperty({ type: [OkrDashboardCountResponseDto] })
	detailTaskCount: OkrDashboardCountResponseDto[];

	@ApiProperty({ type: [OkrV2EmployeeDetailTaskListItemResponseDto] })
	detailTaskList: OkrV2EmployeeDetailTaskListItemResponseDto[];

	@ApiProperty({ type: [OkrV2EmployeeProgressItemResponseDto] })
	employeeProgress: OkrV2EmployeeProgressItemResponseDto[];

	@ApiProperty({ type: [OkrV2ProgressOnMonthItemResponseDto] })
	progressOnMonth: OkrV2ProgressOnMonthItemResponseDto[];
}

export class OkrV2DirectorDashboardResponseDto {
	@ApiProperty({ type: [OkrDashboardSumResponseDto] })
	sumOfCurrentWeight: OkrDashboardSumResponseDto[];

	@ApiProperty({ type: [OkrDashboardCountResponseDto] })
	goalCount: OkrDashboardCountResponseDto[];

	@ApiProperty({ type: [OkrDashboardCountResponseDto] })
	majorTaskCount: OkrDashboardCountResponseDto[];

	@ApiProperty({ type: [OkrDashboardCountResponseDto] })
	detailTaskCount: OkrDashboardCountResponseDto[];

	@ApiProperty({ type: [OkrV2GoalListItemResponseDto] })
	goalList: OkrV2GoalListItemResponseDto[];

	@ApiProperty({ type: [OkrV2MajorTaskListItemResponseDto] })
	majorTaskList: OkrV2MajorTaskListItemResponseDto[];

	@ApiProperty({ type: [OkrV2TeamProgressItemResponseDto] })
	positionProgress: OkrV2TeamProgressItemResponseDto[];

	@ApiProperty({ type: [OkrV2ProgressOnMonthItemResponseDto] })
	progressOnMonth: OkrV2ProgressOnMonthItemResponseDto[];
}

export class OkrV2DeputyDashboardResponseDto {
	@ApiProperty({ type: [OkrDashboardProgressStatusResponseDto] })
	overallGoalProgress: OkrDashboardProgressStatusResponseDto[];

	@ApiProperty({ type: [OkrDashboardSumResponseDto] })
	overallGoalAchievement: OkrDashboardSumResponseDto[];

	@ApiProperty({ type: [OkrDashboardCountResponseDto] })
	goalCount: OkrDashboardCountResponseDto[];

	@ApiProperty({ type: [OkrDashboardCountResponseDto] })
	majorTaskCount: OkrDashboardCountResponseDto[];

	@ApiProperty({ type: [OkrDashboardCountResponseDto] })
	detailTaskCount: OkrDashboardCountResponseDto[];

	@ApiProperty({ type: [OkrV2GoalListItemResponseDto] })
	goals: OkrV2GoalListItemResponseDto[];

	@ApiProperty({ type: [OkrV2MajorTaskListItemResponseDto] })
	majorTaskProgress: OkrV2MajorTaskListItemResponseDto[];

	@ApiProperty({ type: [OkrV2TeamProgressItemResponseDto] })
	teamProgress: OkrV2TeamProgressItemResponseDto[];

	@ApiProperty({ type: [OkrV2EmployeeProgressItemResponseDto] })
	employeeProgress: OkrV2EmployeeProgressItemResponseDto[];

	@ApiProperty({ type: [OkrV2ProgressOnMonthItemResponseDto] })
	progressOnMonth: OkrV2ProgressOnMonthItemResponseDto[];
}

export class OkrV2RoleContextResponseDto {
	@ApiProperty({ enum: ["deputy", "director", "teamLead", "employee"] })
	dashboardRole: "deputy" | "director" | "teamLead" | "employee";

	@ApiProperty()
	contextPositionId: string;

	@ApiProperty()
	positionTypeKey: string;
}

export class OkrV2UnifiedDashboardResponseDto {
	@ApiProperty({ enum: ["deputy", "director", "teamLead", "employee"] })
	dashboardRole: "deputy" | "director" | "teamLead" | "employee";

	@ApiProperty({ type: OkrV2RoleContextResponseDto })
	context: OkrV2RoleContextResponseDto;

	@ApiProperty({
		description:
			"Role-specific dashboard payload. Shape depends on resolved dashboardRole.",
	})
	data: unknown;
}

export class OkrV2PerformanceCardItemResponseDto {
	@ApiProperty()
	expectationSum: string;

	@ApiProperty()
	achievementSum: string;

	@ApiProperty()
	progress: number;
}

export class OkrV2GoalRefResponseDto {
	@ApiPropertyOptional({ nullable: true })
	id: string | null;

	@ApiPropertyOptional({ nullable: true })
	name: object | null;
}

export class OkrV2MajorTaskRefResponseDto extends OkrV2GoalRefResponseDto {
	@ApiPropertyOptional({ nullable: true })
	goalId: string | null;

	@ApiPropertyOptional({ nullable: true })
	goalName: object | null;
}

export class OkrV2DetailTaskRefResponseDto extends OkrV2GoalRefResponseDto {
	@ApiPropertyOptional({ nullable: true })
	majorTaskId: string | null;

	@ApiPropertyOptional({ nullable: true })
	majorTaskName: object | null;

	@ApiPropertyOptional({ nullable: true })
	goalId: string | null;

	@ApiPropertyOptional({ nullable: true })
	goalName: object | null;
}

export class OkrV2EmployeeRefResponseDto {
	@ApiPropertyOptional({ nullable: true })
	id: string | null;

	@ApiPropertyOptional({ nullable: true })
	positionId: string | null;

	@ApiPropertyOptional({ nullable: true })
	name: object | null;
}

export class OkrV2PositionRefResponseDto {
	@ApiPropertyOptional({ nullable: true })
	id: string | null;

	@ApiPropertyOptional({ nullable: true })
	name: object | null;
}

export class OkrV2TimePeriodRefResponseDto {
	@ApiPropertyOptional({ nullable: true })
	timeframe?: string | null;

	@ApiPropertyOptional({ nullable: true })
	year: number | null;

	@ApiPropertyOptional({ nullable: true })
	month: number | null;

	@ApiPropertyOptional({ nullable: true })
	week?: number | null;
}

export class OkrV2DirectorTeamLeaderCardItemResponseDto extends OkrV2PerformanceCardItemResponseDto {
	@ApiProperty({ deprecated: true })
	positionId: string;

	@ApiProperty({ deprecated: true })
	positionName: object;

	@ApiPropertyOptional({ type: OkrV2PositionRefResponseDto, nullable: true })
	position?: OkrV2PositionRefResponseDto;
}

export class OkrV2ExpertCardItemResponseDto extends OkrV2PerformanceCardItemResponseDto {
	@ApiProperty({ deprecated: true })
	employeeId: string;

	@ApiProperty({ deprecated: true })
	employeeName: object;

	@ApiPropertyOptional({ type: OkrV2EmployeeRefResponseDto, nullable: true })
	employee?: OkrV2EmployeeRefResponseDto;
}

export class OkrV2TrendCardItemResponseDto extends OkrV2PerformanceCardItemResponseDto {
	@ApiProperty()
	year: number;

	@ApiProperty()
	month: number;

	@ApiPropertyOptional({ type: OkrV2TimePeriodRefResponseDto, nullable: true })
	timePeriod?: OkrV2TimePeriodRefResponseDto;
}

export class OkrV2EmployeeTaskCardItemResponseDto extends OkrV2PerformanceCardItemResponseDto {
	@ApiProperty({ deprecated: true })
	detailTaskId: string;

	@ApiProperty({ deprecated: true })
	detailTaskName: object;

	@ApiProperty({ deprecated: true })
	majorTaskId: string;

	@ApiProperty({ deprecated: true })
	majorTaskName: object;

	@ApiProperty({ deprecated: true })
	goalId: string;

	@ApiProperty({ deprecated: true })
	goalName: object;

	@ApiPropertyOptional({ type: OkrV2DetailTaskRefResponseDto, nullable: true })
	detailTask?: OkrV2DetailTaskRefResponseDto;

	@ApiPropertyOptional({ type: OkrV2MajorTaskRefResponseDto, nullable: true })
	majorTask?: OkrV2MajorTaskRefResponseDto;

	@ApiPropertyOptional({ type: OkrV2GoalRefResponseDto, nullable: true })
	goal?: OkrV2GoalRefResponseDto;
}

export class OkrV2DirectorGoalCardItemResponseDto extends OkrV2PerformanceCardItemResponseDto {
	@ApiProperty()
	goalId: string;

	@ApiProperty()
	goalName: object;

	@ApiProperty()
	positionId: string;

	@ApiPropertyOptional({ type: OkrV2GoalRefResponseDto, nullable: true })
	goal?: OkrV2GoalRefResponseDto;

	@ApiPropertyOptional({ type: OkrV2PositionRefResponseDto, nullable: true })
	position?: OkrV2PositionRefResponseDto;
}

export class OkrV2DirectorMajorTaskCardItemResponseDto extends OkrV2PerformanceCardItemResponseDto {
	@ApiProperty()
	majorTaskId: string;

	@ApiProperty()
	majorTaskName: object;

	@ApiProperty()
	goalId: string;

	@ApiProperty()
	goalName: object;

	@ApiPropertyOptional({ type: OkrV2MajorTaskRefResponseDto, nullable: true })
	majorTask?: OkrV2MajorTaskRefResponseDto;

	@ApiPropertyOptional({ type: OkrV2GoalRefResponseDto, nullable: true })
	goal?: OkrV2GoalRefResponseDto;
}

export class OkrV2DirectorDetailTaskCardItemResponseDto extends OkrV2EmployeeTaskCardItemResponseDto {
	@ApiPropertyOptional({ nullable: true })
	employeeId: string | null;

	@ApiPropertyOptional({ nullable: true })
	employeePositionId: string | null;

	@ApiPropertyOptional({ nullable: true })
	employeeName: object | null;

	@ApiPropertyOptional({ type: OkrV2EmployeeRefResponseDto, nullable: true })
	employee?: OkrV2EmployeeRefResponseDto;
}

export class OkrV2ExpectationAchievementRowResponseDto {
	@ApiProperty()
	expectationId: string;

	@ApiProperty()
	detailTaskId: string;

	@ApiProperty()
	detailTaskName: object;

	@ApiProperty()
	majorTaskId: string;

	@ApiProperty()
	majorTaskName: object;

	@ApiProperty()
	goalId: string;

	@ApiProperty()
	goalName: object;

	@ApiPropertyOptional({ nullable: true })
	detailTaskParticipantId: string | null;

	@ApiPropertyOptional({ nullable: true })
	employeePositionId: string | null;

	@ApiPropertyOptional({ nullable: true })
	employeeId: string | null;

	@ApiPropertyOptional({ nullable: true })
	employeeName: object | null;

	@ApiProperty()
	timeframe: string;

	@ApiProperty()
	year: number;

	@ApiPropertyOptional({ nullable: true })
	month: number | null;

	@ApiPropertyOptional({ nullable: true })
	week: number | null;

	@ApiProperty()
	expectedValue: string;

	@ApiProperty()
	currentValue: string;

	@ApiProperty()
	delta: number;

	@ApiProperty()
	progress: number;

	@ApiPropertyOptional({ type: OkrV2DetailTaskRefResponseDto, nullable: true })
	detailTask?: OkrV2DetailTaskRefResponseDto;

	@ApiPropertyOptional({ type: OkrV2MajorTaskRefResponseDto, nullable: true })
	majorTask?: OkrV2MajorTaskRefResponseDto;

	@ApiPropertyOptional({ type: OkrV2GoalRefResponseDto, nullable: true })
	goal?: OkrV2GoalRefResponseDto;

	@ApiPropertyOptional({ type: OkrV2EmployeeRefResponseDto, nullable: true })
	employee?: OkrV2EmployeeRefResponseDto;

	@ApiPropertyOptional({ type: OkrV2TimePeriodRefResponseDto, nullable: true })
	timePeriod?: OkrV2TimePeriodRefResponseDto;
}

export class OkrV2DirectorTeamReportResponseDto {
	@ApiProperty()
	teamPositionId: string;

	@ApiProperty({ type: [OkrV2DirectorTeamLeaderCardItemResponseDto] })
	teamSummary: OkrV2DirectorTeamLeaderCardItemResponseDto[];

	@ApiProperty({ type: [OkrV2ExpertCardItemResponseDto] })
	experts: OkrV2ExpertCardItemResponseDto[];

	@ApiProperty({ type: [OkrV2TrendCardItemResponseDto] })
	trends: OkrV2TrendCardItemResponseDto[];

	@ApiProperty({ type: [OkrV2DirectorDetailTaskCardItemResponseDto] })
	detailTasks: OkrV2DirectorDetailTaskCardItemResponseDto[];
}
