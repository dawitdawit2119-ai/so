import { Subtask } from "@/so/entities/performance/okr/subtask.entity";
import { SubtaskResponseDto } from "../response/subtask.dto";

export function toSubtaskResponseDto(subTask: Subtask): SubtaskResponseDto {
	return {
		...subTask,
	} as unknown as SubtaskResponseDto;
}
