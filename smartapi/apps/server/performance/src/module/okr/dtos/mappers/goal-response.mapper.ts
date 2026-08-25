import { Goal } from "@/so/entities/performance/okr/goal.entity";
import { getPerformanceMultiple } from "../../utils/achievement-validation.util";
import { GoalResponseDto } from "../response/goal.dto";

export function toGoalResponseDto(goal: Goal): GoalResponseDto {
	return {
		...goal,
		overallPerformance: getPerformanceMultiple(goal.currentWeight, goal.weight),
	} as unknown as GoalResponseDto;
}
