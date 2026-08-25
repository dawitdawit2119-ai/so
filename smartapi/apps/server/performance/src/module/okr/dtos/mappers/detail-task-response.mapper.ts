import { DetailTask } from "@/so/entities/performance/okr/detail-task.entity";
import { getPerformanceMultiple } from "../../utils/achievement-validation.util";
import { DetailTaskResponseDto } from "../response/detail-task.dto";
import {
	SubtaskMonthGroupResponseDto,
	SubtaskResponseDto,
} from "../response/subtask.dto";
import { toSubtaskResponseDto } from "./subtask-response.mapper";

const groupSubtasksByMonth = (
	subTasks: SubtaskResponseDto[],
): SubtaskMonthGroupResponseDto[] => {
	const groups = new Map<number | null, SubtaskResponseDto[]>();
	for (const subTask of subTasks) {
		const month = subTask.month ?? null;
		const group = groups.get(month) ?? [];
		group.push(subTask);
		groups.set(month, group);
	}

	return [...groups.entries()]
		.sort(([a], [b]) => {
			if (a === null && b === null) return 0;
			if (a === null) return 1;
			if (b === null) return -1;
			return a - b;
		})
		.map(([month, subTasks]) => ({ month, subTasks }));
};

export function toDetailTaskResponseDto(
	detailTask: DetailTask,
): DetailTaskResponseDto {
	const subTasks =
		detailTask.subTasks?.map((subTask) => toSubtaskResponseDto(subTask)) ?? [];
	return {
		...detailTask,
		performance: getPerformanceMultiple(
			detailTask.currentWeight,
			detailTask.weight,
		),
		subTasks,
		subTasksByMonth: groupSubtasksByMonth(subTasks),
	} as unknown as DetailTaskResponseDto;
}
