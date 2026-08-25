import { MajorTask } from "@/so/entities/performance/okr/major-task.entity";
import { getPerformanceMultiple } from "../../utils/achievement-validation.util";
import { MajorTaskResponseDto } from "../response/major-task.dto";

export function toMajorTaskResponseDto(
	majorTask: MajorTask,
): MajorTaskResponseDto {
	return {
		...majorTask,
		performance: getPerformanceMultiple(
			majorTask.currentWeight,
			majorTask.weight,
		),
	} as unknown as MajorTaskResponseDto;
}
